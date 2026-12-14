import type { GradeResult, NumericAnswerSpec, Question } from '../types';
import { normalizeMathInput } from './mathNormalizer';
import { parseAndEvaluateMathDetailed } from './mathParser';

const EPS_ZERO = 1e-12;
const DEFAULT_MAX_OMR_VALUE = 9999.99;

function absBigInt(n: bigint): bigint {
  return n < 0n ? -n : n;
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/**
 * Formats a non-negative real value into TCAS A-Level 6-column OMR format (`0000.00`–`9999.99`).
 * Returns `null` for `NaN`, `±Infinity`, negative numbers, or values exceeding `9999.99`.
 */
export function formatOmrSixDigit(val: number): string | null {
  if (!Number.isFinite(val)) {
    return null;
  }

  const clean = Math.abs(val) < EPS_ZERO ? 0 : val;
  if (clean < 0 || clean > DEFAULT_MAX_OMR_VALUE + 1e-9) {
    return null;
  }

  // Half-up hundredths rounding avoiding IEEE-754 `1.005 * 100 = 100.49999999999999` truncation
  const cents = Math.round((clean + 1e-12) * 100);
  if (cents < 0 || cents > 999999) {
    return null;
  }

  const intPart = Math.floor(cents / 100);
  const fracPart = cents % 100;
  return `${String(intPart).padStart(4, '0')}.${String(fracPart).padStart(2, '0')}`;
}

function buildResult(
  base: Pick<GradeResult, 'status' | 'isCorrect' | 'normalizedInput' | 'feedbackTh'> & {
    numericValue?: number;
    omrFormatted?: string;
    errorCode?: GradeResult['errorCode'];
    previewLatex?: string;
  },
): GradeResult {
  const out: GradeResult = {
    status: base.status,
    isCorrect: base.isCorrect,
    normalizedInput: base.normalizedInput,
    feedbackTh: base.feedbackTh,
  };
  if (base.numericValue !== undefined) out.numericValue = base.numericValue;
  if (base.omrFormatted !== undefined) out.omrFormatted = base.omrFormatted;
  if (base.errorCode !== undefined) out.errorCode = base.errorCode;
  if (base.previewLatex !== undefined) out.previewLatex = base.previewLatex;
  return out;
}

/**
 * Grades a student's raw numeric or symbolic answer against a `NumericAnswerSpec`
 * across all 4 frozen grading modes (`omr_numeric`, `exact_rational`, `exact_radical_pi`, `numeric_tolerance`).
 */
export function gradeNumericAnswer(raw: string, spec: NumericAnswerSpec): GradeResult {
  // 1. Normalize input (EMPTY_INPUT / TOO_LONG)
  const norm = normalizeMathInput(raw);
  if (norm.errorCode) {
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: norm.normalized,
      errorCode: norm.errorCode,
      feedbackTh: norm.messageTh ?? 'รูปแบบคำตอบไม่ถูกต้อง',
    });
  }

  // 2. Parse & evaluate via safe zero-eval parser
  const parsed = parseAndEvaluateMathDetailed(raw, {
    allowUnsimplifiedArithmetic: spec.allowUnsimplifiedArithmetic ?? false,
  });
  if (!parsed.ok) {
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: norm.normalized,
      errorCode: parsed.errorCode,
      feedbackTh: parsed.messageTh,
      previewLatex: parsed.previewLatex,
    });
  }

  const val = parsed.value;
  const maxOmr = spec.maxOmrValue ?? DEFAULT_MAX_OMR_VALUE;

  // 2b. Reject irrational symbols (`sqrt`, `pi`) in rational/OMR modes unless unsimplified arithmetic is allowed
  if (
    (spec.gradingMode === 'omr_numeric' || spec.gradingMode === 'exact_rational') &&
    !spec.allowUnsimplifiedArithmetic &&
    parsed.hasIrrational
  ) {
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: norm.normalized,
      numericValue: val,
      errorCode: 'NOT_SIMPLIFIED',
      feedbackTh:
        spec.gradingMode === 'omr_numeric'
          ? 'ข้อสอบแบบระบายตัวเลข OMR ต้องตอบเป็นตัวเลขหรือเศษส่วนอย่างง่าย ไม่ติดราก (sqrt) หรือ π'
          : 'ข้อนี้ต้องการคำตอบเป็นจำนวนตรรกยะอย่างง่าย (ตัวเลขหรือเศษส่วน) ไม่ติดราก (sqrt) หรือ π',
      previewLatex: parsed.latex,
    });
  }

  // 3. Sign & OMR range guards (checked BEFORE correctness comparison)
  if (spec.nonNegativeOnly && val < -EPS_ZERO) {
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: norm.normalized,
      numericValue: val,
      errorCode: 'NEGATIVE_NOT_ALLOWED',
      feedbackTh: 'ข้อนี้ไม่รองรับคำตอบติดลบ กรุณาตรวจสอบเครื่องหมายอีกครั้ง',
      previewLatex: parsed.latex,
    });
  }

  if (spec.gradingMode === 'omr_numeric' && (val < -EPS_ZERO || val > maxOmr + 1e-9)) {
    const maxDisplay = formatOmrSixDigit(maxOmr) ?? '9999.99';
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: norm.normalized,
      numericValue: val,
      errorCode: 'OUT_OF_OMR_RANGE',
      feedbackTh: `คำตอบอยู่นอกช่วงกระดาษคำตอบ OMR A-Level (รองรับเฉพาะ 0000.00 ถึง ${maxDisplay})`,
      previewLatex: parsed.latex,
    });
  }

  const omrFormatted =
    spec.gradingMode === 'omr_numeric' || spec.omrPreview
      ? (formatOmrSixDigit(val) ?? undefined)
      : undefined;

  // 4. Mode-specific grading
  switch (spec.gradingMode) {
    case 'omr_numeric': {
      const tol = spec.tolerance ?? 0.005;
      if (Math.abs(val - spec.expectedValue) <= tol + 1e-12) {
        const displayOmr = omrFormatted ?? formatOmrSixDigit(spec.expectedValue) ?? '0000.00';
        const feedbackTh =
          raw.trim() === displayOmr
            ? `ถูกต้อง! รูปแบบคำตอบตรงกับกระดาษคำตอบ OMR (${displayOmr})`
            : `ถูกต้อง! บนกระดาษคำตอบจริง A-Level ต้องฝนครบ 6 หลักเป็น ${displayOmr}`;
        return buildResult({
          status: 'correct',
          isCorrect: true,
          normalizedInput: norm.normalized,
          numericValue: val,
          omrFormatted,
          feedbackTh,
          previewLatex: parsed.latex,
        });
      }
      return buildResult({
        status: 'wrong',
        isCorrect: false,
        normalizedInput: norm.normalized,
        numericValue: val,
        omrFormatted,
        feedbackTh: 'ยังไม่ถูกต้อง ลองตรวจสอบการคำนวณอีกครั้ง หรือกดดูคำใบ้',
        previewLatex: parsed.latex,
      });
    }

    case 'exact_rational': {
      const tol = spec.tolerance ?? 1e-9;
      const isMatch = Math.abs(val - spec.expectedValue) <= tol;

      if (isMatch && spec.requireReducedFraction && parsed.rationalFraction) {
        const { num, den, denNegative, hasDecimal } = parsed.rationalFraction;
        const absDen = absBigInt(den);
        const isNotReduced =
          hasDecimal ||
          denNegative ||
          absDen === 1n ||
          gcdBigInt(absBigInt(num), absDen) > 1n;

        if (isNotReduced) {
          return buildResult({
            status: 'error',
            isCorrect: false,
            normalizedInput: norm.normalized,
            numericValue: val,
            omrFormatted,
            errorCode: 'NOT_SIMPLIFIED',
            feedbackTh:
              'ค่าเท่ากัน แต่กรุณาทำเศษส่วนให้เป็นเศษส่วนอย่างต่ำก่อนส่งคำตอบ (เช่น 3/4 แทน 6/8)',
            previewLatex: parsed.latex,
          });
        }
      }

      if (isMatch) {
        return buildResult({
          status: 'correct',
          isCorrect: true,
          normalizedInput: norm.normalized,
          numericValue: val,
          omrFormatted,
          feedbackTh: 'ถูกต้อง!',
          previewLatex: parsed.latex,
        });
      }

      return buildResult({
        status: 'wrong',
        isCorrect: false,
        normalizedInput: norm.normalized,
        numericValue: val,
        omrFormatted,
        feedbackTh: 'ยังไม่ถูกต้อง ลองตรวจสอบเครื่องหมายและการคำนวณอีกครั้ง',
        previewLatex: parsed.latex,
      });
    }

    case 'exact_radical_pi': {
      const tol = spec.tolerance ?? 1e-9;
      const canonicalTrimmed = spec.canonicalLatex.trim();
      const expectsIrrational =
        canonicalTrimmed.length > 0
          ? /\\sqrt|\\pi|\bsqrt\b|\bpi\b/i.test(canonicalTrimmed)
          : !Number.isInteger(Number((spec.expectedValue * 10000).toFixed(4)));

      if (expectsIrrational && !parsed.hasIrrational) {
        const approxTol = Math.max(0.02, Math.abs(spec.expectedValue) * 0.01);
        if (Math.abs(val - spec.expectedValue) <= approxTol) {
          return buildResult({
            status: 'error',
            isCorrect: false,
            normalizedInput: norm.normalized,
            numericValue: val,
            omrFormatted,
            errorCode: 'APPROXIMATION_NOT_EXACT',
            feedbackTh:
              'คำตอบใกล้เคียง แต่ข้อนี้ต้องการคำตอบในรูปติดราก (sqrt) หรือ π อย่างแม่นยำ ไม่ใช่ค่าประมาณทศนิยม',
            previewLatex: parsed.latex,
          });
        }
        return buildResult({
          status: 'wrong',
          isCorrect: false,
          normalizedInput: norm.normalized,
          numericValue: val,
          omrFormatted,
          feedbackTh: 'ยังไม่ถูกต้อง ลองตรวจสอบค่ามุมหรือสูตรอีกครั้ง',
          previewLatex: parsed.latex,
        });
      }

      if (Math.abs(val - spec.expectedValue) <= tol) {
        if (spec.requireRationalized && parsed.hasRadicalDenominator) {
          return buildResult({
            status: 'error',
            isCorrect: false,
            normalizedInput: norm.normalized,
            numericValue: val,
            omrFormatted,
            errorCode: 'NOT_SIMPLIFIED',
            feedbackTh:
              'คำตอบมีค่าเท่ากัน แต่กรุณาจัดรูปให้ตัวส่วนไม่ติดราก (Rationalize) เช่น sqrt(2)/2 แทน 1/sqrt(2)',
            previewLatex: parsed.latex,
          });
        }
        return buildResult({
          status: 'correct',
          isCorrect: true,
          normalizedInput: norm.normalized,
          numericValue: val,
          omrFormatted,
          feedbackTh: 'ถูกต้อง! คำตอบอยู่ในรูปแม่นยำเรียบร้อยแล้ว',
          previewLatex: parsed.latex,
        });
      }

      return buildResult({
        status: 'wrong',
        isCorrect: false,
        normalizedInput: norm.normalized,
        numericValue: val,
        omrFormatted,
        feedbackTh: 'ยังไม่ถูกต้อง ลองตรวจสอบการคำนวณอีกครั้ง หรือกดดูคำใบ้',
        previewLatex: parsed.latex,
      });
    }

    case 'numeric_tolerance': {
      const tol = spec.tolerance ?? 0.01;
      if (Math.abs(val - spec.expectedValue) <= tol + 1e-12) {
        return buildResult({
          status: 'correct',
          isCorrect: true,
          normalizedInput: norm.normalized,
          numericValue: val,
          omrFormatted,
          feedbackTh: 'ถูกต้อง!',
          previewLatex: parsed.latex,
        });
      }
      return buildResult({
        status: 'wrong',
        isCorrect: false,
        normalizedInput: norm.normalized,
        numericValue: val,
        omrFormatted,
        feedbackTh: 'ยังไม่ถูกต้อง ลองตรวจสอบการคำนวณอีกครั้ง หรือกดดูคำใบ้',
        previewLatex: parsed.latex,
      });
    }
  }
}

/**
 * Grades a student's selected option ID on a 5-choice TCAS A-Level MCQ.
 * Surfaces `distractorNoteTh` inside `feedbackTh` when the chosen wrong option provides one.
 */
export function gradeMcqAnswer(selectedOptionId: string, question: Question): GradeResult {
  const normalized = typeof selectedOptionId === 'string' ? selectedOptionId.trim() : '';

  if (normalized === '') {
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: '',
      errorCode: 'EMPTY_INPUT',
      feedbackTh: 'กรุณาเลือกคำตอบก่อนตรวจ',
    });
  }

  if (question.type !== 'mcq5' || !question.correctOptionId || !question.options?.length) {
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: normalized,
      errorCode: 'INVALID_SYNTAX',
      feedbackTh: 'ข้อสอบนี้ไม่ใช่แบบปรนัย 5 ตัวเลือก',
    });
  }

  const chosen = question.options.find((opt) => opt.id === normalized);
  if (!chosen) {
    return buildResult({
      status: 'error',
      isCorrect: false,
      normalizedInput: normalized,
      errorCode: 'INVALID_SYNTAX',
      feedbackTh: 'ตัวเลือกไม่ถูกต้อง กรุณาเลือกตัวเลือก 1–5',
    });
  }

  if (normalized === question.correctOptionId) {
    return buildResult({
      status: 'correct',
      isCorrect: true,
      normalizedInput: normalized,
      feedbackTh: 'ถูกต้อง! คุณเลือกคำตอบที่ถูกต้องแล้ว',
    });
  }

  const feedbackTh = chosen.distractorNoteTh
    ? `ยังไม่ถูกต้อง — ${chosen.distractorNoteTh}`
    : 'ยังไม่ถูกต้อง ลองทบทวนแนวคิดหรือกดดูคำใบ้เพิ่มเติม';

  return buildResult({
    status: 'wrong',
    isCorrect: false,
    normalizedInput: normalized,
    feedbackTh,
  });
}

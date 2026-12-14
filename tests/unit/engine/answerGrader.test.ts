import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  formatOmrSixDigit,
  gradeMcqAnswer,
  gradeNumericAnswer,
} from '../../../src/engine';
import type { NumericAnswerSpec, Question } from '../../../src/types';

function makeSpec(overrides: Partial<NumericAnswerSpec>): NumericAnswerSpec {
  return {
    gradingMode: 'omr_numeric',
    expectedValue: 25,
    canonicalLatex: '25',
    canonicalDisplayTh: '25',
    ...overrides,
  };
}

describe('formatOmrSixDigit (F04)', () => {
  it('formats valid TCAS OMR values 0000.00 through 9999.99 with half-up hundredths rounding', () => {
    expect(formatOmrSixDigit(0)).toBe('0000.00');
    expect(formatOmrSixDigit(-0)).toBe('0000.00');
    expect(formatOmrSixDigit(0.75)).toBe('0000.75');
    expect(formatOmrSixDigit(25)).toBe('0025.00');
    expect(formatOmrSixDigit(42.5)).toBe('0042.50');
    expect(formatOmrSixDigit(2250)).toBe('2250.00');
    expect(formatOmrSixDigit(9999.99)).toBe('9999.99');
    expect(formatOmrSixDigit(1.005)).toBe('0001.01');
  });

  it('returns null for negative, out-of-range, NaN, and Infinity values', () => {
    expect(formatOmrSixDigit(-0.01)).toBeNull();
    expect(formatOmrSixDigit(-1)).toBeNull();
    expect(formatOmrSixDigit(9999.995)).toBeNull();
    expect(formatOmrSixDigit(10000)).toBeNull();
    expect(formatOmrSixDigit(Number.NaN)).toBeNull();
    expect(formatOmrSixDigit(Number.POSITIVE_INFINITY)).toBeNull();
    expect(formatOmrSixDigit(Number.NEGATIVE_INFINITY)).toBeNull();
  });
});

describe('gradeNumericAnswer — Survey 2 §6.2.5 Official Matrix (All 23 Sub-Cases)', () => {
  it('verifies all 23 Survey 2 §6.2.5 test vectors and strict KaTeX previewLatex validity', () => {
    const specOmr25 = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 25, nonNegativeOnly: true, omrPreview: true });
    const specOmr075 = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 0.75, canonicalLatex: '0.75', nonNegativeOnly: true, omrPreview: true });
    const specRatNeg = makeSpec({ gradingMode: 'exact_rational', expectedValue: -0.75, canonicalLatex: '-\\frac{3}{4}' });
    const specOmr2250 = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 2250, canonicalLatex: '2250', nonNegativeOnly: true, omrPreview: true });
    const specRadSqrt3Half = makeSpec({ gradingMode: 'exact_radical_pi', expectedValue: Math.sqrt(3) / 2, canonicalLatex: '\\frac{\\sqrt{3}}{2}' });
    const specRadGolden = makeSpec({ gradingMode: 'exact_radical_pi', expectedValue: (1 + Math.sqrt(5)) / 2, canonicalLatex: '\\frac{1+\\sqrt{5}}{2}' });

    const matrix: ReadonlyArray<{
      spec: NumericAnswerSpec;
      input: string;
      status: 'correct' | 'wrong' | 'error';
      isCorrect: boolean;
      errorCode?: string;
      omrFormatted?: string;
      previewLatex?: string;
    }> = [
      // Group 1: omr_numeric 25
      { spec: specOmr25, input: '25', status: 'correct', isCorrect: true, omrFormatted: '0025.00', previewLatex: '25' },
      { spec: specOmr25, input: '0025.00', status: 'correct', isCorrect: true, omrFormatted: '0025.00', previewLatex: '0025.00' },
      { spec: specOmr25, input: '๒๕', status: 'correct', isCorrect: true, omrFormatted: '0025.00', previewLatex: '25' },
      { spec: specOmr25, input: '25.0', status: 'correct', isCorrect: true, omrFormatted: '0025.00', previewLatex: '25.0' },
      { spec: specOmr25, input: '20+5', status: 'error', isCorrect: false, errorCode: 'NOT_SIMPLIFIED', previewLatex: '20+5' },
      { spec: specOmr25, input: '24', status: 'wrong', isCorrect: false, omrFormatted: '0024.00', previewLatex: '24' },
      // Group 2: omr_numeric 0.75
      { spec: specOmr075, input: '0.75', status: 'correct', isCorrect: true, omrFormatted: '0000.75', previewLatex: '0.75' },
      { spec: specOmr075, input: '.75', status: 'correct', isCorrect: true, omrFormatted: '0000.75', previewLatex: '.75' },
      { spec: specOmr075, input: '0000.75', status: 'correct', isCorrect: true, omrFormatted: '0000.75', previewLatex: '0000.75' },
      { spec: specOmr075, input: '3/4', status: 'correct', isCorrect: true, omrFormatted: '0000.75', previewLatex: '\\frac{3}{4}' },
      // Group 3: exact_rational -0.75
      { spec: specRatNeg, input: '-3/4', status: 'correct', isCorrect: true, previewLatex: '-\\frac{3}{4}' },
      { spec: specRatNeg, input: '−3/4', status: 'correct', isCorrect: true, previewLatex: '-\\frac{3}{4}' },
      { spec: specRatNeg, input: '-0.75', status: 'correct', isCorrect: true, previewLatex: '-0.75' },
      // Group 4: omr_numeric 2250
      { spec: specOmr2250, input: '2,250', status: 'correct', isCorrect: true, omrFormatted: '2250.00', previewLatex: '2250' },
      { spec: specOmr2250, input: '2250', status: 'correct', isCorrect: true, omrFormatted: '2250.00', previewLatex: '2250' },
      // Group 5: exact_radical_pi sqrt(3)/2
      { spec: specRadSqrt3Half, input: 'sqrt(3)/2', status: 'correct', isCorrect: true, previewLatex: '\\frac{\\sqrt{3}}{2}' },
      { spec: specRadSqrt3Half, input: '√3/2', status: 'correct', isCorrect: true, previewLatex: '\\frac{\\sqrt{3}}{2}' },
      { spec: specRadSqrt3Half, input: '0.866', status: 'error', isCorrect: false, errorCode: 'APPROXIMATION_NOT_EXACT', previewLatex: '0.866' },
      // Group 6: exact_radical_pi (1+sqrt(5))/2
      { spec: specRadGolden, input: '(1+sqrt(5))/2', status: 'correct', isCorrect: true, previewLatex: '\\frac{1+\\sqrt{5}}{2}' },
      { spec: specRadGolden, input: '(1+√5)/2', status: 'correct', isCorrect: true, previewLatex: '\\frac{1+\\sqrt{5}}{2}' },
      // Group 7: Runtime & security error guards
      { spec: specOmr25, input: '1/0', status: 'error', isCorrect: false, errorCode: 'DIV_BY_ZERO' },
      { spec: specOmr25, input: 'sqrt(-1)', status: 'error', isCorrect: false, errorCode: 'DOMAIN_ERROR' },
      { spec: specOmr25, input: 'window.alert(1)', status: 'error', isCorrect: false, errorCode: 'INVALID_SYNTAX' },
    ];

    for (const row of matrix) {
      const res = gradeNumericAnswer(row.input, row.spec);
      expect(res.status, `Input "${row.input}" status`).toBe(row.status);
      expect(res.isCorrect, `Input "${row.input}" isCorrect`).toBe(row.isCorrect);
      expect(res.errorCode, `Input "${row.input}" errorCode`).toBe(row.errorCode);
      expect(res.omrFormatted, `Input "${row.input}" omrFormatted`).toBe(row.omrFormatted);
      expect(res.previewLatex, `Input "${row.input}" previewLatex`).toBe(row.previewLatex);
      expect(res.feedbackTh.length).toBeGreaterThan(0);

      if (res.previewLatex) {
        expect(() =>
          katex.renderToString(res.previewLatex!, {
            throwOnError: true,
            strict: 'error',
            trust: false,
          }),
        ).not.toThrow();
      }
    }
  });
});

describe('gradeNumericAnswer — Mode-Specific Flags & Edge Guards', () => {
  it('distinguishes NEGATIVE_NOT_ALLOWED vs OUT_OF_OMR_RANGE and honors maxOmrValue', () => {
    const nonNegOmr = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 10, nonNegativeOnly: true });
    const negRes = gradeNumericAnswer('-5', nonNegOmr);
    expect(negRes.status).toBe('error');
    expect(negRes.errorCode).toBe('NEGATIVE_NOT_ALLOWED');

    const defaultOmr = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 10 });
    const negRangeRes = gradeNumericAnswer('-5', defaultOmr);
    expect(negRangeRes.status).toBe('error');
    expect(negRangeRes.errorCode).toBe('OUT_OF_OMR_RANGE');

    expect(gradeNumericAnswer('9999.995', defaultOmr).errorCode).toBe('OUT_OF_OMR_RANGE');
    expect(gradeNumericAnswer('10000', defaultOmr).errorCode).toBe('OUT_OF_OMR_RANGE');

    const cappedOmr = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 100, maxOmrValue: 500 });
    expect(gradeNumericAnswer('501', cappedOmr).errorCode).toBe('OUT_OF_OMR_RANGE');

    const zeroOmr = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 0, nonNegativeOnly: true });
    const negZero = gradeNumericAnswer('-0', zeroOmr);
    expect(negZero.status).toBe('correct');
    expect(negZero.omrFormatted).toBe('0000.00');
  });

  it('enforces requireReducedFraction in exact_rational mode only when value matches', () => {
    const spec = makeSpec({
      gradingMode: 'exact_rational',
      expectedValue: 0.75,
      canonicalLatex: '\\frac{3}{4}',
      requireReducedFraction: true,
    });

    const unreduced = gradeNumericAnswer('6/8', spec);
    expect(unreduced.status).toBe('error');
    expect(unreduced.errorCode).toBe('NOT_SIMPLIFIED');

    const reduced = gradeNumericAnswer('3/4', spec);
    expect(reduced.status).toBe('correct');

    const wrongVal = gradeNumericAnswer('4/6', spec);
    expect(wrongVal.status).toBe('wrong');
    expect(wrongVal.errorCode).toBeUndefined();

    const intSpec = makeSpec({
      gradingMode: 'exact_rational',
      expectedValue: 4,
      canonicalLatex: '4',
      requireReducedFraction: true,
    });
    expect(gradeNumericAnswer('4/1', intSpec).errorCode).toBe('NOT_SIMPLIFIED');
    expect(gradeNumericAnswer('4', intSpec).status).toBe('correct');

    const negSpec = makeSpec({
      gradingMode: 'exact_rational',
      expectedValue: -0.75,
      canonicalLatex: '-\\frac{3}{4}',
      requireReducedFraction: true,
    });
    expect(gradeNumericAnswer('3/-4', negSpec).errorCode).toBe('NOT_SIMPLIFIED');
    expect(gradeNumericAnswer('-3/4', negSpec).status).toBe('correct');
  });

  it('distinguishes APPROXIMATION_NOT_EXACT vs wrong and honors requireRationalized in exact_radical_pi mode', () => {
    const sqrt3Half = makeSpec({
      gradingMode: 'exact_radical_pi',
      expectedValue: Math.sqrt(3) / 2,
      canonicalLatex: '\\frac{\\sqrt{3}}{2}',
    });

    expect(gradeNumericAnswer('0.8660254037844386', sqrt3Half).errorCode).toBe('APPROXIMATION_NOT_EXACT');
    expect(gradeNumericAnswer('0.87', sqrt3Half).errorCode).toBe('APPROXIMATION_NOT_EXACT');

    const wrongDecimal = gradeNumericAnswer('0.5', sqrt3Half);
    expect(wrongDecimal.status).toBe('wrong');
    expect(wrongDecimal.errorCode).toBeUndefined();

    const sqrt2HalfRationalized = makeSpec({
      gradingMode: 'exact_radical_pi',
      expectedValue: Math.SQRT1_2,
      canonicalLatex: '\\frac{\\sqrt{2}}{2}',
      requireRationalized: true,
    });

    expect(gradeNumericAnswer('1/sqrt(2)', sqrt2HalfRationalized).errorCode).toBe('NOT_SIMPLIFIED');
    expect(gradeNumericAnswer('sqrt(2)/2', sqrt2HalfRationalized).status).toBe('correct');

    const sqrt2HalfUnrestricted = makeSpec({
      gradingMode: 'exact_radical_pi',
      expectedValue: Math.SQRT1_2,
      canonicalLatex: '\\frac{\\sqrt{2}}{2}',
    });
    expect(gradeNumericAnswer('1/sqrt(2)', sqrt2HalfUnrestricted).status).toBe('correct');
  });

  it('grades numeric_tolerance and omr_numeric symmetrically across IEEE-754 boundaries (C1-4)', () => {
    const spec = makeSpec({
      gradingMode: 'numeric_tolerance',
      expectedValue: 3.14,
      canonicalLatex: '3.14',
      tolerance: 0.01,
    });

    expect(gradeNumericAnswer('3.14', spec).status).toBe('correct');
    expect(gradeNumericAnswer('3.13', spec).status).toBe('correct');
    expect(gradeNumericAnswer('3.15', spec).status).toBe('correct');
    expect(gradeNumericAnswer('pi', spec).status).toBe('correct');
    expect(gradeNumericAnswer('3.129', spec).status).toBe('wrong');
    expect(gradeNumericAnswer('3.16', spec).status).toBe('wrong');

    const omrBoundary = makeSpec({
      gradingMode: 'omr_numeric',
      expectedValue: 1.14,
      canonicalLatex: '1.14',
      tolerance: 0.005,
    });
    expect(gradeNumericAnswer('1.135', omrBoundary).status).toBe('correct');
    expect(gradeNumericAnswer('1.145', omrBoundary).status).toBe('correct');
    expect(gradeNumericAnswer('1.134', omrBoundary).status).toBe('wrong');
    expect(gradeNumericAnswer('1.146', omrBoundary).status).toBe('wrong');
  });

  it('rejects irrational expressions in omr_numeric/exact_rational and closes requireRationalized bypasses (C1-1)', () => {
    const omr2 = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 2, canonicalLatex: '2' });
    for (const expr of [
      '40*pi/pi-27*pi/pi-21*pi/pi+10*pi/pi',
      '(40*pi-27*pi-21*pi+10*pi)/pi',
      'sqrt(2)',
      'pi',
    ]) {
      const res = gradeNumericAnswer(expr, omr2);
      expect(res.status).toBe('error');
      expect(res.isCorrect).toBe(false);
      expect(res.errorCode).toBe('NOT_SIMPLIFIED');
    }

    const omr0 = makeSpec({ gradingMode: 'omr_numeric', expectedValue: 0, canonicalLatex: '0' });
    const negTiny = gradeNumericAnswer('sqrt(-0.0000000000001)', omr0);
    expect(negTiny.status).toBe('error');
    expect(negTiny.errorCode).toBe('DOMAIN_ERROR');

    const ratHalf = makeSpec({
      gradingMode: 'exact_rational',
      expectedValue: 0.5,
      canonicalLatex: '\\frac{1}{2}',
      requireReducedFraction: true,
    });
    for (const expr of ['2*pi/(4*pi)', 'pi/2', 'sqrt(2)/2']) {
      const res = gradeNumericAnswer(expr, ratHalf);
      expect(res.status).toBe('error');
      expect(res.errorCode).toBe('NOT_SIMPLIFIED');
    }

    // requireRationalized MUST also reject negative powers of sqrt and division inside sqrt
    const sqrt2Half = makeSpec({
      gradingMode: 'exact_radical_pi',
      expectedValue: Math.SQRT1_2,
      canonicalLatex: '\\frac{\\sqrt{2}}{2}',
      requireRationalized: true,
    });
    expect(gradeNumericAnswer('sqrt(2)^(-1)', sqrt2Half).errorCode).toBe('NOT_SIMPLIFIED');
    expect(gradeNumericAnswer('sqrt(1/2)', sqrt2Half).errorCode).toBe('NOT_SIMPLIFIED');
    expect(gradeNumericAnswer('sqrt(2)/2', sqrt2Half).status).toBe('correct');

    const sqrt3Half = makeSpec({
      gradingMode: 'exact_radical_pi',
      expectedValue: Math.sqrt(3) / 2,
      canonicalLatex: '\\frac{\\sqrt{3}}{2}',
      requireRationalized: true,
    });
    expect(gradeNumericAnswer('sqrt(3/4)', sqrt3Half).errorCode).toBe('NOT_SIMPLIFIED');
    expect(gradeNumericAnswer('sqrt(3)/2', sqrt3Half).status).toBe('correct');

    const invTwoSqrt3 = makeSpec({
      gradingMode: 'exact_radical_pi',
      expectedValue: 1 / (2 * Math.sqrt(3)),
      canonicalLatex: '\\frac{\\sqrt{3}}{6}',
      requireRationalized: true,
    });
    expect(gradeNumericAnswer('(2*sqrt(3))^(-1)', invTwoSqrt3).errorCode).toBe('NOT_SIMPLIFIED');
    expect(gradeNumericAnswer('sqrt(3)/6', invTwoSqrt3).status).toBe('correct');
  });

  it('accepts exact rational answers on exact_radical_pi specs with rational canonicalLatex (C1-2)', () => {
    const rationalCases: ReadonlyArray<readonly [string, number, string]> = [
      ['1/3', 1 / 3, '\\frac{1}{3}'],
      ['1/6', 1 / 6, '\\frac{1}{6}'],
      ['1/7', 1 / 7, '\\frac{1}{7}'],
      ['1/32', 1 / 32, '\\frac{1}{32}'],
    ];

    for (const [input, expectedValue, canonicalLatex] of rationalCases) {
      const spec = makeSpec({
        gradingMode: 'exact_radical_pi',
        expectedValue,
        canonicalLatex,
        canonicalDisplayTh: input,
      });
      const res = gradeNumericAnswer(input, spec);
      expect(res.status, `exact_radical_pi rational "${input}"`).toBe('correct');
      expect(res.isCorrect).toBe(true);
      expect(res.errorCode).toBeUndefined();
    }

    // Approximation on irrational canonicalLatex MUST still trigger APPROXIMATION_NOT_EXACT
    const irrationalSpec = makeSpec({
      gradingMode: 'exact_radical_pi',
      expectedValue: Math.sqrt(3) / 2,
      canonicalLatex: '\\frac{\\sqrt{3}}{2}',
    });
    expect(gradeNumericAnswer('0.866', irrationalSpec).errorCode).toBe('APPROXIMATION_NOT_EXACT');
  });
});

describe('gradeMcqAnswer (F04)', () => {
  const sampleMcq: Question = {
    id: 'q-mcq-sample',
    topicId: 'sets',
    subtopicId: 'sets-operations',
    examTrack: 'both',
    difficulty: 'easy',
    type: 'mcq5',
    points: 3,
    stemTh: 'ทดสอบปรนัย',
    options: [
      { id: '1', content: '$10$' },
      { id: '2', content: '$12$', distractorNoteTh: 'ลืมลบส่วนที่ซ้ำออกหนึ่งครั้ง' },
      { id: '3', content: '$15$' },
      { id: '4', content: '$18$' },
      { id: '5', content: '$20$' },
    ],
    correctOptionId: '3',
    hintsTh: ['คำใบ้'],
    markScheme: [{ marks: 3, criterionTh: 'ตอบถูก' }],
    workedSolutionSummaryTh: 'สรุป',
  };

  it('validates empty/invalid selections, grades correct choice, and surfaces distractorNoteTh', () => {
    const emptyRes = gradeMcqAnswer('', sampleMcq);
    expect(emptyRes.status).toBe('error');
    expect(emptyRes.errorCode).toBe('EMPTY_INPUT');

    const invalidRes = gradeMcqAnswer('6', sampleMcq);
    expect(invalidRes.status).toBe('error');
    expect(invalidRes.errorCode).toBe('INVALID_SYNTAX');

    const correctRes = gradeMcqAnswer('3', sampleMcq);
    expect(correctRes.status).toBe('correct');
    expect(correctRes.isCorrect).toBe(true);

    const wrongWithNote = gradeMcqAnswer('2', sampleMcq);
    expect(wrongWithNote.status).toBe('wrong');
    expect(wrongWithNote.isCorrect).toBe(false);
    expect(wrongWithNote.feedbackTh).toContain('ลืมลบส่วนที่ซ้ำออกหนึ่งครั้ง');

    const wrongNoNote = gradeMcqAnswer('1', sampleMcq);
    expect(wrongNoNote.status).toBe('wrong');
    expect(wrongNoNote.feedbackTh.length).toBeGreaterThan(0);

    const numericQuestion: Question = {
      ...sampleMcq,
      type: 'numeric_fill',
      options: undefined,
      correctOptionId: undefined,
    };
    expect(gradeMcqAnswer('1', numericQuestion).errorCode).toBe('INVALID_SYNTAX');
  });
});

import type { Difficulty, ProceduralQuestion } from '../../types';
import { createSeededRng, normalizeSeed } from '../prng';
import {
  buildOmrNumericSpec,
  buildUniqueMcqOptions,
  deriveSeed,
  formatCleanNumber,
  formatFractionLatex,
  formatPolyTerms,
  formatSquaredShift,
  formatTrailingConst,
  simplifyFraction,
} from './helpers';

export function generateQuadraticQuestion(
  difficulty: Difficulty,
  seed: number,
): ProceduralQuestion {
  const normalizedSeed = normalizeSeed(seed);
  const rng = createSeededRng(deriveSeed('functions-quadratic', difficulty, normalizedSeed));
  const id = `proc-functions-quadratic-${difficulty}-${normalizedSeed}`;

  if (difficulty === 'easy') {
    const a = rng.pick([-3, -2, -1, 1, 2, 3]);
    const h = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    const k = rng.int(-9, 9);
    const b = -2 * a * h;
    const c = a * h * h + k;
    const poly = formatPolyTerms([
      { coeff: a, varLatex: 'x^2' },
      { coeff: b, varLatex: 'x' },
      { coeff: c, varLatex: '' },
    ]);
    const vertexA = a === 1 ? '' : a === -1 ? '-' : String(a);
    const vertexForm = `${vertexA}${formatSquaredShift('x', h)}${formatTrailingConst(k)}`;

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$(${h}, ${k})$` },
      [
        {
          content: `$(${-h}, ${k})$`,
          distractorNoteTh: 'เครื่องหมายของพิกัด $h$ สลับด้าน จำไว้ว่า $h = -\\frac{b}{2a}$',
        },
        {
          content: `$(${h}, ${-k})$`,
          distractorNoteTh: 'เครื่องหมายของพิกัด $k$ ผิดพลาดจากการจัดกำลังสองสมบูรณ์',
        },
        {
          content: `$(${-h}, ${-k})$`,
          distractorNoteTh: 'สลับเครื่องหมายทั้ง $h$ และ $k$',
        },
        {
          content: `$(${2 * h}, ${k})$`,
          distractorNoteTh: 'ลืมหารด้วย $2$ ในสูตร $h = -\\frac{b}{2a}$',
        },
        {
          content: `$(${h}, ${c})$`,
          distractorNoteTh: 'ใช้จุดตัดแกน $y$ คือ $c$ แทนค่า $k = f(h)$',
        },
      ],
      (idx) => ({ content: `$(${h}, ${k + idx + 2})$` }),
    );

    return {
      id,
      topicId: 'functions-quadratic',
      subtopicId: 'quadratic-vertex-form',
      examTrack: 'both',
      difficulty: 'easy',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดฟังก์ชันกำลังสอง $f(x) = ${poly}$ จงหาพิกัดจุดยอด $(h, k)$ ของกราฟพาราโบลา`,
      options,
      correctOptionId,
      hintsTh: [
        'หาพิกัดแกน $x$ ของจุดยอดจากสูตร $h = -\\frac{b}{2a}$ แล้วแทนกลับเพื่อหา $k = f(h)$',
        `ในข้อนี้ $a = ${a}$ และ $b = ${b}$ จึงได้ $h = -\\frac{${b}}{2(${a})} = ${h}$`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'หาพิกัด $h$ ของจุดยอดจากสูตร $h = -\\frac{b}{2a}$ ได้ถูกต้อง',
          mathLatex: `h = -\\frac{${b}}{2(${a})} = ${h}`,
        },
        {
          marks: 1,
          criterionTh: 'แทนค่า $x = h$ เพื่อหา $k = f(h)$ หรือจัดรูปกำลังสองสมบูรณ์ได้ถูกต้อง',
          mathLatex: `f(x) = ${vertexForm}`,
        },
        {
          marks: 1,
          criterionTh: 'สรุปพิกัดจุดยอด $(h, k)$ ได้ถูกต้อง',
          mathLatex: `(h, k) = (${h}, ${k})`,
        },
      ],
      workedSolutionSummaryTh: `จัดรูปเป็น $f(x) = ${vertexForm}$ หรือใช้ $h = -\\frac{${b}}{2(${a})} = ${h}$ และ $k = f(${h}) = ${k}$ ดังนั้นจุดยอดคือ $(${h}, ${k})$`,
      examinerTipTh: 'ในรูป $a(x - h)^2 + k$ เครื่องหมายของ $h$ จะตรงข้ามกับตัวเลขในวงเล็บ ส่วน $k$ ใช้เครื่องหมายเดิม',
      relatedLabId: 'lab-quadratic',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-quad-easy-vertex',
    };
  }

  if (difficulty === 'medium') {
    // Exact rational axis of symmetry h = -b / (2a), guaranteed reduced with den in {4, 8}
    const a = rng.pick([-4, -2, 2, 4]);
    const b = rng.pick([-7, -5, -3, -1, 1, 3, 5, 7]);
    const c = rng.int(-9, 9);
    const { num, den } = simplifyFraction(-b, 2 * a);
    const expectedValue = num / den;
    const poly = formatPolyTerms([
      { coeff: a, varLatex: 'x^2' },
      { coeff: b, varLatex: 'x' },
      { coeff: c, varLatex: '' },
    ]);
    const canonicalLatex = formatFractionLatex(num, den);
    const cleanDec = formatCleanNumber(expectedValue);

    return {
      id,
      topicId: 'functions-quadratic',
      subtopicId: 'quadratic-discriminant-roots',
      examTrack: 'both',
      difficulty: 'medium',
      type: 'numeric_fill',
      points: 5,
      stemTh: `กำหนดพาราโบลา $f(x) = ${poly}$ จงหาค่า $h$ ซึ่งเป็นสมการแกนสมมาตร $x = h$ ของกราฟนี้ (ตอบเป็นเศษส่วนอย่างต่ำหรือทศนิยมที่แม่นยำ)`,
      numericSpec: {
        gradingMode: 'exact_rational',
        expectedValue,
        canonicalLatex,
        canonicalDisplayTh: `${num}/${den} หรือ ${cleanDec}`,
        tolerance: 1e-9,
        nonNegativeOnly: false,
        requireReducedFraction: true,
      },
      hintsTh: [
        'แกนสมมาตรของพาราโบลา $f(x) = ax^2 + bx + c$ คือเส้นตรงแนวดิ่ง $x = -\\frac{b}{2a}$',
        `แทนค่า $a = ${a}$ และ $b = ${b}$ ลงในสูตร $h = -\\frac{b}{2a}$ พร้อมระวังเครื่องหมายลบ`,
      ],
      markScheme: [
        {
          marks: 2,
          criterionTh: 'ระบุค่าสัมประสิทธิ์ $a, b$ และเลือกใช้สูตรแกนสมมาตรได้ถูกต้อง',
          mathLatex: `a = ${a}, \\quad b = ${b}, \\quad h = -\\frac{b}{2a}`,
        },
        {
          marks: 2,
          criterionTh: 'แทนค่าและจัดการเครื่องหมายบวกลบได้อย่างถูกต้อง',
          mathLatex: `h = -\\frac{${b}}{2(${a})} = ${canonicalLatex}`,
        },
        {
          marks: 1,
          criterionTh: 'สรุปคำตอบในรูปเศษส่วนอย่างต่ำหรือทศนิยมที่แม่นยำ',
          mathLatex: `h = ${canonicalLatex} = ${cleanDec}`,
        },
      ],
      workedSolutionSummaryTh: `จาก $f(x) = ${poly}$ มี $a = ${a}, b = ${b}$ ดังนั้นแกนสมมาตรคือ $x = -\\frac{${b}}{2(${a})} = ${canonicalLatex}$ (หรือ $${cleanDec}$)`,
      examinerTipTh: 'สามารถกรอกคำตอบในรูปเศษส่วน เช่น -3/4 หรือทศนิยมแม่นยำ -0.75 ได้ทันทีโดยไม่ต้องประมาณค่า',
      relatedLabId: 'lab-quadratic',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-quad-medium-rational-vertex',
    };
  }

  // Hard: OMR numeric fill-in (5 pts)
  const variant = rng.int(0, 1);

  if (variant === 0) {
    const s = rng.int(5, 25);
    const L = 4 * s;
    const maxArea = 2 * s * s;

    return {
      id,
      topicId: 'functions-quadratic',
      subtopicId: 'quadratic-applications',
      examTrack: 'both',
      difficulty: 'hard',
      type: 'numeric_fill',
      points: 5,
      stemTh: `ชาวสวนมีลวดหนามยาวทั้งหมด $${L}$ เมตร ต้องการล้อมแปลงผักรูปสี่เหลี่ยมผืนผ้าติดริมคลองตรง โดยด้านที่ติดริมคลองไม่ต้องล้อมลวดหนาม (ล้อมเพียง $3$ ด้าน) จงหาพื้นที่มากที่สุดที่เป็นไปได้ของแปลงผักนี้ (ตารางเมตร)`,
      numericSpec: buildOmrNumericSpec(maxArea),
      hintsTh: [
        `ให้ด้านกว้างที่ตั้งฉากกับริมคลองยาวด้านละ $x$ เมตร ด้านยาวขนานริมคลองจะยาว $${L} - 2x$ เมตร`,
        `ตั้งฟังก์ชันพื้นที่ $A(x) = x(${L} - 2x) = -2x^2 + ${L}x$ แล้วหาค่าสูงสุดที่ $x = -\\frac{b}{2a}$`,
      ],
      markScheme: [
        {
          marks: 2,
          criterionTh: 'กำหนดตัวแปรและสร้างฟังก์ชันกำลังสองของพื้นที่ได้ถูกต้อง',
          mathLatex: `A(x) = x(${L} - 2x) = -2x^2 + ${L}x`,
        },
        {
          marks: 2,
          criterionTh: 'หาความกว้าง $x$ ที่ทำให้พื้นที่มากที่สุดจากจุดยอดพาราโบลาคว่ำ',
          mathLatex: `x = -\\frac{${L}}{2(-2)} = ${s}`,
        },
        {
          marks: 1,
          criterionTh: 'คำนวณพื้นที่สูงสุดได้ถูกต้อง',
          mathLatex: `A_{\\max} = ${s}(${L} - 2(${s})) = ${maxArea}`,
        },
      ],
      workedSolutionSummaryTh: `ให้ด้านกว้างยาว $x$ เมตร ด้านยาวเป็น $${L} - 2x$ เมตร ได้ $A(x) = -2x^2 + ${L}x$ เกิดค่าสูงสุดเมื่อ $x = ${s}$ เมตร ดังนั้นพื้นที่สูงสุดคือ $${s} \\times ${2 * s} = ${maxArea}$ ตารางเมตร`,
      examinerTipTh: 'โจทย์ล้อมรั้ว 3 ด้านที่มีความยาวรวม $L$ จะได้พื้นที่มากที่สุดเสมอเมื่อแบ่งครึ่งความยาวให้ด้านขนานคลองเป็น $L/2$ และด้านกว้างด้านละ $L/4$',
      relatedLabId: 'lab-quadratic',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-quad-hard-extrema-vieta-omr',
    };
  }

  // Variant 1: Vieta alpha^2 + beta^2
  const r1 = rng.int(-8, 8);
  let r2 = rng.int(-8, 8);
  while (r2 === r1 || (r1 === 0 && r2 === 0)) {
    r2 = rng.int(-8, 8);
  }
  const sumRoots = r1 + r2;
  const prodRoots = r1 * r2;
  const ans = r1 * r1 + r2 * r2;
  const eqPoly = formatPolyTerms([
    { coeff: 1, varLatex: 'x^2' },
    { coeff: -sumRoots, varLatex: 'x' },
    { coeff: prodRoots, varLatex: '' },
  ]);

  return {
    id,
    topicId: 'functions-quadratic',
    subtopicId: 'quadratic-applications',
    examTrack: 'both',
    difficulty: 'hard',
    type: 'numeric_fill',
    points: 5,
    stemTh: `กำหนดให้ $\\alpha$ และ $\\beta$ เป็นคำตอบที่เป็นจำนวนจริงของสมการกำลังสอง $${eqPoly} = 0$ จงหาค่าของ $\\alpha^2 + \\beta^2$`,
    numericSpec: buildOmrNumericSpec(ans),
    hintsTh: [
      'ใช้ความสัมพันธ์ของผลบวกและผลคูณราก (Vieta): $\\alpha + \\beta = -\\frac{b}{a}$ และ $\\alpha\\beta = \\frac{c}{a}$',
      'ใช้เอกลักษณ์พีชคณิต $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$',
    ],
    markScheme: [
      {
        marks: 2,
        criterionTh: 'หาผลบวกและผลคูณของรากจากสัมประสิทธิ์ของสมการได้ถูกต้อง',
        mathLatex: `\\alpha + \\beta = ${sumRoots}, \\quad \\alpha\\beta = ${prodRoots}`,
      },
      {
        marks: 2,
        criterionTh: 'จัดรูป $\\alpha^2 + \\beta^2$ ในเทอมของผลบวกและผลคูณรากได้ถูกต้อง',
        mathLatex: `\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta = (${sumRoots})^2 - 2(${prodRoots})`,
      },
      {
        marks: 1,
        criterionTh: 'คำนวณผลลัพธ์สุดท้ายได้ถูกต้อง',
        mathLatex: `\\alpha^2 + \\beta^2 = ${sumRoots * sumRoots} - (${2 * prodRoots}) = ${ans}`,
      },
    ],
    workedSolutionSummaryTh: `จากสมการ $${eqPoly} = 0$ จะได้ $\\alpha + \\beta = ${sumRoots}$ และ $\\alpha\\beta = ${prodRoots}$ ดังนั้น $\\alpha^2 + \\beta^2 = (${sumRoots})^2 - 2(${prodRoots}) = ${ans}$`,
    examinerTipTh: 'การใช้สูตรผลบวก-ผลคูณรากช่วยให้ไม่ต้องเสียเวลาแยกตัวประกอบหรือใช้สูตรราก และลดโอกาสผิดเครื่องหมาย',
    relatedLabId: 'lab-quadratic',
    isProcedural: true,
    seed: normalizedSeed,
    generatorId: 'gen-quad-hard-extrema-vieta-omr',
  };
}

import type { Difficulty, ProceduralQuestion } from '../../types';
import { createSeededRng, normalizeSeed } from '../prng';
import {
  buildOmrNumericSpec,
  buildUniqueMcqOptions,
  deriveSeed,
  formatLinearShift,
  formatPolyTerms,
} from './helpers';

export function generateCalculusQuestion(difficulty: Difficulty, seed: number): ProceduralQuestion {
  const normalizedSeed = normalizeSeed(seed);
  const rng = createSeededRng(deriveSeed('calculus', difficulty, normalizedSeed));
  const id = `proc-calculus-${difficulty}-${normalizedSeed}`;

  if (difficulty === 'easy') {
    const variant = rng.int(0, 1);

    if (variant === 0) {
      // Tangent slope f'(x0) of cubic polynomial
      const a = rng.pick([-2, -1, 1, 2, 3]);
      const b = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      const c = rng.int(-6, 6);
      const d = rng.int(-9, 9);
      const x0 = rng.pick([-2, -1, 1, 2, 3]);

      const fxLatex = formatPolyTerms([
        { coeff: a, varLatex: 'x^3' },
        { coeff: b, varLatex: 'x^2' },
        { coeff: c, varLatex: 'x' },
        { coeff: d, varLatex: '' },
      ]);
      const dfxLatex = formatPolyTerms([
        { coeff: 3 * a, varLatex: 'x^2' },
        { coeff: 2 * b, varLatex: 'x' },
        { coeff: c, varLatex: '' },
      ]);

      const slope = 3 * a * x0 * x0 + 2 * b * x0 + c;
      const fx0 = a * x0 * x0 * x0 + b * x0 * x0 + c * x0 + d;
      const forgotPowerRule = a * x0 * x0 + b * x0 + c;
      const secondDeriv = 6 * a * x0 + 2 * b;

      const { options, correctOptionId } = buildUniqueMcqOptions(
        rng,
        { content: `$${slope}$` },
        [
          {
            content: `$${fx0}$`,
            distractorNoteTh: 'ค่านี้คือ $f(x_0)$ (พิกัด $y$) ไม่ใช่ความชันเส้นสัมผัส $f\'(x_0)$',
          },
          {
            content: `$${forgotPowerRule}$`,
            distractorNoteTh: 'ลดเลขชี้กำลังแต่ลืมนำเลขชี้กำลังเดิมลงมาคูณด้านหน้า',
          },
          {
            content: `$${secondDeriv}$`,
            distractorNoteTh: 'หาอนุพันธ์อันดับสอง $f\'\'(x_0)$ แทนอนุพันธ์อันดับหนึ่ง $f\'(x_0)$',
          },
          {
            content: `$${-slope}$`,
            distractorNoteTh: 'เครื่องหมายผิดพลาดจากการแทนค่า $x_0$',
          },
          {
            content: `$${slope + 2}$`,
            distractorNoteTh: 'ตรวจสอบการบวกลบพจน์หลังแทน $x_0$ อีกครั้ง',
          },
        ],
        (idx) => ({ content: `$${slope + idx + 3}$` }),
      );

      return {
        id,
        topicId: 'calculus',
        subtopicId: 'derivatives-tangent',
        examTrack: 'math1',
        difficulty: 'easy',
        type: 'mcq5',
        points: 3,
        stemTh: `กำหนดฟังก์ชัน $f(x) = ${fxLatex}$ จงหาความชันของเส้นสัมผัสเส้นโค้ง $y = f(x)$ ณ จุดที่ $x = ${x0}$`,
        options,
        correctOptionId,
        hintsTh: [
          'ความชันของเส้นสัมผัสเส้นโค้งที่ $x = x_0$ คือค่าอนุพันธ์อันดับหนึ่ง $f\'(x_0)$',
          `หาอนุพันธ์ทีละพจน์ด้วยกฎเลขยกกำลังจะได้ $f'(x) = ${dfxLatex}$ แล้วแทน $x = ${x0}$`,
        ],
        markScheme: [
          {
            marks: 1,
            criterionTh: 'หาอนุพันธ์ของพหุนาม $f\'(x)$ ด้วยกฎเลขยกกำลังได้ถูกต้อง',
            mathLatex: `f'(x) = ${dfxLatex}`,
          },
          {
            marks: 1,
            criterionTh: `แทนค่า $x = ${x0}$ ลงใน $f'(x)$ ได้ถูกต้อง`,
            mathLatex: `f'(${x0}) = ${3 * a}(${x0})^2 + (${2 * b})(${x0}) + (${c})`,
          },
          {
            marks: 1,
            criterionTh: 'คำนวณความชันของเส้นสัมผัสได้ถูกต้อง',
            mathLatex: `f'(${x0}) = ${slope}`,
          },
        ],
        workedSolutionSummaryTh: `หาอนุพันธ์ได้ $f'(x) = ${dfxLatex}$ แทน $x = ${x0}$ จะได้ความชันเส้นสัมผัสเท่ากับ $f'(${x0}) = ${slope}$`,
        examinerTipTh: 'อนุพันธ์ของค่าคงที่เป็น $0$ เสมอ และความชันเส้นสัมผัสคือ $f\'(x_0)$ ส่วน $f(x_0)$ คือพิกัดจุดสัมผัส',
        relatedLabId: 'lab-calculus',
        isProcedural: true,
        seed: normalizedSeed,
        generatorId: 'gen-calc-easy-derivative-limit',
      };
    }

    // Variant 1: Factorable 0/0 limit
    const r = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    let s = rng.int(-6, 6);
    while (s === r) {
      s = rng.int(-6, 6);
    }
    const ans = r - s;
    const numPoly = formatPolyTerms([
      { coeff: 1, varLatex: 'x^2' },
      { coeff: -(r + s), varLatex: 'x' },
      { coeff: r * s, varLatex: '' },
    ]);
    const denPoly = formatPolyTerms([
      { coeff: 1, varLatex: 'x' },
      { coeff: -r, varLatex: '' },
    ]);
    const factorR = formatLinearShift('x', r);
    const factorS = formatLinearShift('x', s);

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$${ans}$` },
      [
        {
          content: `$${r + s}$`,
          distractorNoteTh: 'เครื่องหมายของตัวประกอบ $(x - s)$ ผิดพลาดหลังตัดทอน',
        },
        {
          content: `$${s - r}$`,
          distractorNoteTh: 'สลับลำดับการลบระหว่าง $r$ กับ $s$',
        },
        {
          content: `$${r * s}$`,
          distractorNoteTh: 'ใช้พจน์ค่าคงที่แทนที่จะแทน $x = r$ หลังตัดตัวประกอบร่วม',
        },
        {
          content: '$0$',
          distractorNoteTh: 'ลิมิตรูปแบบไม่กำหนด $\\frac{0}{0}$ ต้องแยกตัวประกอบตัดทอนก่อน ไม่ใช่ตอบ $0$ ทันที',
        },
      ],
      (idx) => ({ content: `$${ans + idx + 1}$` }),
    );

    return {
      id,
      topicId: 'calculus',
      subtopicId: 'derivatives-tangent',
      examTrack: 'math1',
      difficulty: 'easy',
      type: 'mcq5',
      points: 3,
      stemTh: `จงหาค่าของลิมิต $\\lim_{x \\to ${r}} \\frac{${numPoly}}{${denPoly}}$`,
      options,
      correctOptionId,
      hintsTh: [
        `เมื่อแทน $x = ${r}$ โดยตรงจะได้รูปแบบไม่กำหนด $\\frac{0}{0}$ จึงต้องแยกตัวประกอบตัวเศษก่อน`,
        `แยกตัวประกอบตัวเศษได้ $${factorR}${factorS}$ แล้วตัดตัวประกอบร่วม $${factorR}$ ออกก่อนแทนค่า`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'แยกตัวประกอบพหุนามตัวเศษเพื่อหาตัวประกอบร่วมได้ถูกต้อง',
          mathLatex: `${numPoly} = ${factorR}${factorS}`,
        },
        {
          marks: 1,
          criterionTh: `ตัดตัวประกอบร่วมที่ทำให้เกิดรูป $\\frac{0}{0}$ เมื่อ $x \\neq ${r}$`,
          mathLatex: `\\lim_{x \\to ${r}} ${factorS}`,
        },
        {
          marks: 1,
          criterionTh: `แทนค่า $x = ${r}$ เพื่อหาค่าลิมิตได้ถูกต้อง`,
          mathLatex: `${r} - (${s}) = ${ans}`,
        },
      ],
      workedSolutionSummaryTh: `แยกตัวประกอบได้ $\\lim_{x \\to ${r}} \\frac{${factorR}${factorS}}{${denPoly}} = \\lim_{x \\to ${r}} ${factorS} = ${ans}$`,
      examinerTipTh: 'เมื่อแทนค่าแล้วได้ $\\frac{0}{0}$ ห้ามตอบ $0$ หรือ "หาค่าไม่ได้" ทันที ต้องแยกตัวประกอบตัดพจน์ $(x - r)$ ออกก่อนเสมอ',
      relatedLabId: 'lab-calculus',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-calc-easy-derivative-limit',
    };
  }

  if (difficulty === 'medium') {
    // Integer-coefficient cubic with exact integer critical points r1 < r2 (local max at r1, local min at r2)
    const r1 = rng.int(-3, 2);
    const gap = rng.pick([2, 4] as const);
    const r2 = r1 + gap;
    const k = rng.pick([1, 2] as const);
    const c0 = rng.int(-5, 5);

    const coeff3 = k;
    const coeff2 = (-3 * k * (r1 + r2)) / 2; // Guaranteed integer because r1 + r2 = 2*r1 + even gap
    const coeff1 = 3 * k * r1 * r2;

    const fxLatex = formatPolyTerms([
      { coeff: coeff3, varLatex: 'x^3' },
      { coeff: coeff2, varLatex: 'x^2' },
      { coeff: coeff1, varLatex: 'x' },
      { coeff: c0, varLatex: '' },
    ]);
    const dfxLatex = formatPolyTerms([
      { coeff: 3 * coeff3, varLatex: 'x^2' },
      { coeff: 2 * coeff2, varLatex: 'x' },
      { coeff: coeff1, varLatex: '' },
    ]);
    const d2fxLatex = formatPolyTerms([
      { coeff: 6 * coeff3, varLatex: 'x' },
      { coeff: 2 * coeff2, varLatex: '' },
    ]);

    const askMin = rng.int(0, 1) === 0;
    const ans = askMin ? r2 : r1;
    const otherCrit = askMin ? r1 : r2;
    const inflection = (r1 + r2) / 2;
    const extremaLabelTh = askMin ? 'ค่าต่ำสุดสัมพัทธ์' : 'ค่าสูงสุดสัมพัทธ์';
    const d2AtAns = 6 * coeff3 * ans + 2 * coeff2;

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$x = ${ans}$` },
      [
        {
          content: `$x = ${otherCrit}$`,
          distractorNoteTh: askMin
            ? 'จุดนี้ให้ค่าสูงสุดสัมพัทธ์ ($f\'\'(x) < 0$) ไม่ใช่ค่าต่ำสุดสัมพัทธ์'
            : 'จุดนี้ให้ค่าต่ำสุดสัมพัทธ์ ($f\'\'(x) > 0$) ไม่ใช่ค่าสูงสุดสัมพัทธ์',
        },
        {
          content: `$x = ${inflection}$`,
          distractorNoteTh: 'จุดนี้คือจุดเปลี่ยนเว้า ($f\'\'(x) = 0$) ไม่ใช่จุดวิกฤต',
        },
        {
          content: `$x = ${-ans}$`,
          distractorNoteTh: 'เครื่องหมายของคำตอบจากการแยกตัวประกอบ $f\'(x) = 0$ สลับด้าน',
        },
        {
          content: `$x = ${-otherCrit}$`,
          distractorNoteTh: 'เครื่องหมายและชนิดของจุดสุดขีดสลับด้าน',
        },
      ],
      (idx) => ({ content: `$x = ${ans + idx + 1}$` }),
    );

    return {
      id,
      topicId: 'calculus',
      subtopicId: 'derivatives-applications',
      examTrack: 'math1',
      difficulty: 'medium',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดฟังก์ชัน $f(x) = ${fxLatex}$ จงหาค่า $x$ ที่ทำให้ฟังก์ชัน $f$ มี${extremaLabelTh}`,
      options,
      correctOptionId,
      hintsTh: [
        `หาจุดวิกฤตทั้งหมดโดยแก้สมการ $f'(x) = 0$ จาก $f'(x) = ${dfxLatex}$`,
        `ใช้การทดสอบอนุพันธ์อันดับสอง $f''(x) = ${d2fxLatex}$: ${askMin ? 'ค่าต่ำสุดสัมพัทธ์เกิดเมื่อ $f\'\'(x) > 0$' : 'ค่าสูงสุดสัมพัทธ์เกิดเมื่อ $f\'\'(x) < 0$'}`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'หาอนุพันธ์อันดับหนึ่งและแยกตัวประกอบเพื่อหาจุดวิกฤตได้ถูกต้อง',
          mathLatex: `f'(x) = ${dfxLatex} = ${3 * k}${formatLinearShift('x', r1)}${formatLinearShift('x', r2)} = 0`,
        },
        {
          marks: 1,
          criterionTh: 'ตรวจสอบชนิดของจุดวิกฤตด้วยอนุพันธ์อันดับสอง $f\'\'(x)$ ได้ถูกต้อง',
          mathLatex: `f''(x) = ${d2fxLatex}, \\quad f''(${ans}) = ${d2AtAns} ${askMin ? '> 0' : '< 0'}`,
        },
        {
          marks: 1,
          criterionTh: `สรุปค่า $x$ ที่ให้${extremaLabelTh}ได้ถูกต้อง`,
          mathLatex: `x = ${ans}`,
        },
      ],
      workedSolutionSummaryTh: `จาก $f'(x) = ${3 * k}${formatLinearShift('x', r1)}${formatLinearShift('x', r2)} = 0$ ได้จุดวิกฤต $x = ${r1}, ${r2}$ ตรวจสอบ $f''(${ans}) = ${d2AtAns} ${askMin ? '> 0' : '< 0'}$ จึงเกิด${extremaLabelTh}ที่ $x = ${ans}$`,
      examinerTipTh: 'จำให้แม่น: $f\'\'(c) > 0$ กราฟหงายขึ้นจึงเป็นจุดต่ำสุดสัมพัทธ์ ส่วน $f\'\'(c) < 0$ กราฟคว่ำลงจึงเป็นจุดสูงสุดสัมพัทธ์',
      relatedLabId: 'lab-calculus',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-calc-medium-critical-extrema',
    };
  }

  // Hard: Definite integral / area under positive curve (OMR numeric fill-in, 5 pts)
  const p = rng.int(1, 3);
  const q = rng.int(0, 4);
  const r = rng.int(1, 8);
  const a = rng.int(0, 2);
  const b = a + rng.int(2, 4);

  const integrandLatex = formatPolyTerms([
    { coeff: 3 * p, varLatex: 'x^2' },
    { coeff: 2 * q, varLatex: 'x' },
    { coeff: r, varLatex: '' },
  ]);
  const antiderivLatex = formatPolyTerms([
    { coeff: p, varLatex: 'x^3' },
    { coeff: q, varLatex: 'x^2' },
    { coeff: r, varLatex: 'x' },
  ]);

  const evalF = (x: number): number => p * x * x * x + q * x * x + r * x;
  const Fb = evalF(b);
  const Fa = evalF(a);
  const ans = Fb - Fa;
  const variant = rng.int(0, 1);

  const stemTh =
    variant === 0
      ? `จงหาค่าของปริพันธ์จำกัดเขต $\\int_{${a}}^{${b}} (${integrandLatex})\\,dx$`
      : `จงหาพื้นที่ปิดล้อมด้วยเส้นโค้ง $y = ${integrandLatex}$ กับแกน $x$ ตั้งแต่ $x = ${a}$ ถึง $x = ${b}$`;

  return {
    id,
    topicId: 'calculus',
    subtopicId: 'definite-integrals-area',
    examTrack: 'math1',
    difficulty: 'hard',
    type: 'numeric_fill',
    points: 5,
    stemTh,
    numericSpec: buildOmrNumericSpec(ans),
    hintsTh: [
      `หาปฏิยานุพันธ์ของ $f(x) = ${integrandLatex}$ ด้วยกฎ $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1}$ จะได้ $F(x) = ${antiderivLatex}$`,
      `ใช้ทฤษฎีบทหลักมูลของแคลคูลัส: $F(${b}) - F(${a})$`,
    ],
    markScheme: [
      {
        marks: 2,
        criterionTh: 'หาปฏิยานุพันธ์ $F(x)$ ของฟังก์ชันพหุนามได้ถูกต้องทุกพจน์',
        mathLatex: `F(x) = ${antiderivLatex}`,
      },
      {
        marks: 2,
        criterionTh: 'แทนขอบเขตบนและขอบเขตล่างลงใน $F(b) - F(a)$ ได้ถูกต้อง',
        mathLatex: `F(${b}) - F(${a}) = ${Fb} - ${Fa}`,
      },
      {
        marks: 1,
        criterionTh: 'คำนวณค่าปริพันธ์จำกัดเขตหรือพื้นที่ได้ถูกต้อง',
        mathLatex: `\\int_{${a}}^{${b}} (${integrandLatex})\\,dx = ${ans}`,
      },
    ],
    workedSolutionSummaryTh: `ปฏิยานุพันธ์คือ $F(x) = ${antiderivLatex}$ เนื่องจาก $f(x) > 0$ ตลอดช่วง $[${a}, ${b}]$ จึงได้คำตอบคือ $F(${b}) - F(${a}) = ${Fb} - ${Fa} = ${ans}$`,
    examinerTipTh: 'เมื่อขอบเขตล่าง $a \\neq 0$ อย่าลืมแทนค่า $F(a)$ เพื่อนำไปลบออกจาก $F(b)$ เสมอ',
    relatedLabId: 'lab-calculus',
    isProcedural: true,
    seed: normalizedSeed,
    generatorId: 'gen-calc-hard-definite-integral-omr',
  };
}

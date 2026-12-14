import type { Difficulty, ProceduralQuestion } from '../../types';
import { createSeededRng, normalizeSeed } from '../prng';
import {
  buildOmrNumericSpec,
  buildUniqueMcqOptions,
  deriveSeed,
  formatCleanNumber,
  formatFractionLatex,
  formatLinearShift,
  formatPolyTerms,
  formatSquaredShift,
} from './helpers';

export function generateConicsQuestion(difficulty: Difficulty, seed: number): ProceduralQuestion {
  const normalizedSeed = normalizeSeed(seed);
  const rng = createSeededRng(deriveSeed('conics', difficulty, normalizedSeed));
  const id = `proc-conics-${difficulty}-${normalizedSeed}`;

  if (difficulty === 'easy') {
    const variant = rng.int(0, 1);

    if (variant === 0) {
      // Circle general form -> center (h, k) & radius r
      const h = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
      const k = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
      const r = rng.int(2, 9);
      const D = -2 * h;
      const E = -2 * k;
      const F = h * h + k * k - r * r;

      const eqLatex = formatPolyTerms([
        { coeff: 1, varLatex: 'x^2' },
        { coeff: 1, varLatex: 'y^2' },
        { coeff: D, varLatex: 'x' },
        { coeff: E, varLatex: 'y' },
        { coeff: F, varLatex: '' },
      ]);
      const stdLatex = `${formatSquaredShift('x', h)} + ${formatSquaredShift('y', k)} = ${r * r}`;

      const { options, correctOptionId } = buildUniqueMcqOptions(
        rng,
        { content: `จุดศูนย์กลาง $(${h}, ${k})$ และรัศมี $${r}$` },
        [
          {
            content: `จุดศูนย์กลาง $(${-h}, ${-k})$ และรัศมี $${r}$`,
            distractorNoteTh: 'เครื่องหมายของจุดศูนย์กลางสลับด้าน (จำว่า $h = -\\frac{D}{2}, k = -\\frac{E}{2}$)',
          },
          {
            content: `จุดศูนย์กลาง $(${h}, ${k})$ และรัศมี $${r * r}$`,
            distractorNoteTh: 'ลืมถอดรากที่สองของ $r^2$ เพื่อหารัศมี $r$',
          },
          {
            content: `จุดศูนย์กลาง $(${-D}, ${-E})$ และรัศมี $${r}$`,
            distractorNoteTh: 'ลืมหารสัมประสิทธิ์ $D, E$ ด้วย $2$ เมื่อจัดกำลังสองสมบูรณ์',
          },
          {
            content: `จุดศูนย์กลาง $(${h}, ${k})$ และรัศมี $${r + 1}$`,
            distractorNoteTh: 'คำนวณ $r = \\sqrt{h^2 + k^2 - F}$ ผิดพลาด',
          },
        ],
        (idx) => ({ content: `จุดศูนย์กลาง $(${h}, ${k})$ และรัศมี $${r + idx + 2}$` }),
      );

      return {
        id,
        topicId: 'conics',
        subtopicId: 'analytic-circle-parabola',
        examTrack: 'math1',
        difficulty: 'easy',
        type: 'mcq5',
        points: 3,
        stemTh: `กำหนดสมการวงกลมในรูปทั่วไป $${eqLatex} = 0$ จงหาจุดศูนย์กลางและรัศมีของวงกลมนี้`,
        options,
        correctOptionId,
        hintsTh: [
          'จัดรูปกำลังสองสมบูรณ์ทั้งพจน์ของ $x$ และ $y$ ให้อยู่ในรูป $(x - h)^2 + (y - k)^2 = r^2$',
          `หรือใช้สูตรลัด $h = -\\frac{D}{2},\\; k = -\\frac{E}{2}$ และ $r = \\sqrt{h^2 + k^2 - F}$`,
        ],
        markScheme: [
          {
            marks: 1,
            criterionTh: 'หาพิกัดจุดศูนย์กลาง $(h, k)$ ได้ถูกต้อง',
            mathLatex: `h = -\\frac{${D}}{2} = ${h}, \\quad k = -\\frac{${E}}{2} = ${k}`,
          },
          {
            marks: 1,
            criterionTh: 'จัดรูปมาตรฐานหรือคำนวณ $r^2 = h^2 + k^2 - F$ ได้ถูกต้อง',
            mathLatex: stdLatex,
          },
          {
            marks: 1,
            criterionTh: 'ถอดรากที่สองได้รัศมี $r$ ถูกต้อง',
            mathLatex: `r = \\sqrt{${r * r}} = ${r}`,
          },
        ],
        workedSolutionSummaryTh: `จัดรูปเป็น $${stdLatex}$ จึงได้จุดศูนย์กลาง $(${h}, ${k})$ และรัศมี $r = ${r}$`,
        examinerTipTh: 'ระวังตัวลวงสองจุด: เครื่องหมายจุดศูนย์กลางต้องตรงข้ามกับในวงเล็บ และรัศมีต้องถอดรากจากฝั่งขวาของรูปมาตรฐาน',
        relatedLabId: 'lab-conics',
        isProcedural: true,
        seed: normalizedSeed,
        generatorId: 'gen-conics-easy-circle-parabola',
      };
    }

    // Variant 1: IPST 4c Parabola focus
    const h = rng.int(-5, 5);
    const k = rng.int(-5, 5);
    const c = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const isVertical = rng.int(0, 1) === 0;
    const fourC = 4 * c;

    const eqLatex = isVertical
      ? `${formatSquaredShift('x', h)} = ${fourC}${formatLinearShift('y', k)}`
      : `${formatSquaredShift('y', k)} = ${fourC}${formatLinearShift('x', h)}`;

    const fx = isVertical ? h : h + c;
    const fy = isVertical ? k + c : k;
    const dirSideX = isVertical ? h : h - c;
    const dirSideY = isVertical ? k - c : k;
    const swappedX = isVertical ? h + c : h;
    const swappedY = isVertical ? k : k + c;
    const noDiv4X = isVertical ? h : h + fourC;
    const noDiv4Y = isVertical ? k + fourC : k;

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$(${fx}, ${fy})$` },
      [
        {
          content: `$(${dirSideX}, ${dirSideY})$`,
          distractorNoteTh: 'เลื่อนไปทางฝั่งเส้นไดเรกตริกซ์แทนที่จะเป็นฝั่งโฟกัส',
        },
        {
          content: `$(${swappedX}, ${swappedY})$`,
          distractorNoteTh: 'เลื่อนระยะโฟกัสผิดแกน (สลับแกนสมมาตรของพาราโบลา)',
        },
        {
          content: `$(${noDiv4X}, ${noDiv4Y})$`,
          distractorNoteTh: 'ลืมหารสัมประสิทธิ์ $4c$ ด้วย $4$ ก่อนนำไปบวกกับจุดยอด',
        },
        {
          content: `$(${-fx}, ${-fy})$`,
          distractorNoteTh: 'เครื่องหมายของพิกัดจุดยอดผิดพลาด',
        },
      ],
      (idx) => ({ content: `$(${fx + idx + 1}, ${fy})$` }),
    );

    return {
      id,
      topicId: 'conics',
      subtopicId: 'analytic-circle-parabola',
      examTrack: 'math1',
      difficulty: 'easy',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดสมการพาราโบลา $${eqLatex}$ จงหาพิกัดจุดโฟกัสของพาราโบลานี้ (ตามรูปแบบมาตรฐาน สสวท. $4c$)`,
      options,
      correctOptionId,
      hintsTh: [
        isVertical
          ? 'เทียบกับรูปมาตรฐาน $(x - h)^2 = 4c(y - k)$ ซึ่งมีแกนสมมาตรขนานแกน $y$ และโฟกัสอยู่ที่ $(h, k + c)$'
          : 'เทียบกับรูปมาตรฐาน $(y - k)^2 = 4c(x - h)$ ซึ่งมีแกนสมมาตรขนานแกน $x$ และโฟกัสอยู่ที่ $(h + c, k)$',
        `หาค่า $c = \\frac{${fourC}}{4} = ${c}$ จากนั้นเลื่อนจากจุดยอด $(${h}, ${k})$ ตามแกนสมมาตรเป็นระยะ $c$`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'ระบุจุดยอด $(h, k)$ และทิศทางแกนสมมาตรของพาราโบลาได้ถูกต้อง',
          mathLatex: `(h, k) = (${h}, ${k})`,
        },
        {
          marks: 1,
          criterionTh: 'หาพารามิเตอร์ระยะโฟกัส $c$ จาก $4c$ ได้ถูกต้อง',
          mathLatex: `4c = ${fourC} \\implies c = ${c}`,
        },
        {
          marks: 1,
          criterionTh: 'คำนวณพิกัดจุดโฟกัสได้ถูกต้อง',
          mathLatex: `F = (${fx}, ${fy})`,
        },
      ],
      workedSolutionSummaryTh: `จาก $${eqLatex}$ ได้จุดยอด $(${h}, ${k})$ และ $c = ${c}$ ${isVertical ? 'พาราโบลาเปิดตามแนวแกน $y$ จึงได้จุดโฟกัส $(h, k + c)' : 'พาราโบลาเปิดตามแนวแกน $x$ จึงได้จุดโฟกัส $(h + c, k)'} = (${fx}, ${fy})$`,
      examinerTipTh: 'หลักสูตร สสวท. 2560 ใช้พารามิเตอร์ $4c$ (ไม่ใช่ $4p$) เสมอ และจุดโฟกัสจะอยู่ด้านในโค้งของพาราโบลาตามเครื่องหมายของ $c$',
      relatedLabId: 'lab-conics',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-conics-easy-circle-parabola',
    };
  }

  if (difficulty === 'medium') {
    const variant = rng.int(0, 1);

    if (variant === 0) {
      // IPST Ellipse (a > b > 0, b^2 + c^2 = a^2) -> find both foci
      const ellipseTriples: readonly (readonly [number, number, number])[] = [
        [3, 4, 5],
        [4, 3, 5],
        [5, 12, 13],
        [12, 5, 13],
        [8, 15, 17],
        [6, 8, 10],
      ];
      const [b, c, a] = rng.pick(ellipseTriples);
      const h = rng.int(-4, 4);
      const k = rng.int(-4, 4);
      const isHorizontal = rng.int(0, 1) === 0;

      const xShift = formatSquaredShift('x', h);
      const yShift = formatSquaredShift('y', k);
      const eqLatex = isHorizontal
        ? `\\frac{${xShift}}{${a * a}} + \\frac{${yShift}}{${b * b}} = 1`
        : `\\frac{${xShift}}{${b * b}} + \\frac{${yShift}}{${a * a}} = 1`;

      const formatPair = (x1: number, y1: number, x2: number, y2: number): string =>
        `$(${x1}, ${y1})$ และ $(${x2}, ${y2})$`;

      const ansContent = isHorizontal
        ? formatPair(h - c, k, h + c, k)
        : formatPair(h, k - c, h, k + c);
      const swappedAxis = isHorizontal
        ? formatPair(h, k - c, h, k + c)
        : formatPair(h - c, k, h + c, k);
      const usedA = isHorizontal
        ? formatPair(h - a, k, h + a, k)
        : formatPair(h, k - a, h, k + a);
      const usedB = isHorizontal
        ? formatPair(h - b, k, h + b, k)
        : formatPair(h, k - b, h, k + b);
      const negatedCenter = isHorizontal
        ? formatPair(-h - c, -k, -h + c, -k)
        : formatPair(-h, -k - c, -h, -k + c);

      const { options, correctOptionId } = buildUniqueMcqOptions(
        rng,
        { content: ansContent },
        [
          {
            content: swappedAxis,
            distractorNoteTh: 'วางจุดโฟกัสบนแกนโทแทนแกนเอก (ดูว่าตัวส่วนที่ใหญ่กว่าอยู่ใต้ตัวแปรใด)',
          },
          {
            content: usedA,
            distractorNoteTh: 'ค่านี้คือพิกัดจุดยอด (ใช้ระยะ $a$) ไม่ใช่จุดโฟกัส (ระยะ $c$)',
          },
          {
            content: usedB,
            distractorNoteTh: 'ใช้ระยะ $b$ แทนที่จะคำนวณ $c = \\sqrt{a^2 - b^2}$',
          },
          {
            content: negatedCenter,
            distractorNoteTh: 'เครื่องหมายของจุดศูนย์กลาง $(h, k)$ ผิดพลาด',
          },
        ],
        (idx) => ({
          content: isHorizontal
            ? formatPair(h - c - idx - 1, k, h + c + idx + 1, k)
            : formatPair(h, k - c - idx - 1, h, k + c + idx + 1),
        }),
      );

      return {
        id,
        topicId: 'conics',
        subtopicId: 'ellipse-hyperbola',
        examTrack: 'math1',
        difficulty: 'medium',
        type: 'mcq5',
        points: 3,
        stemTh: `กำหนดสมการวงรี $${eqLatex}$ จงหาพิกัดจุดโฟกัสทั้งสองของวงรีนี้`,
        options,
        correctOptionId,
        hintsTh: [
          'ตามหลักสูตร สสวท. $a^2$ คือตัวส่วนที่มีค่ามากกว่าเสมอ และหา $c$ จาก $c^2 = a^2 - b^2$',
          `ข้อนี้ $a^2 = ${a * a},\\; b^2 = ${b * b}$ ได้ $c = ${c}$ และแกนเอกขนาน${isHorizontal ? 'แกน $x$' : 'แกน $y$'}`,
        ],
        markScheme: [
          {
            marks: 1,
            criterionTh: 'ระบุจุดศูนย์กลาง $(h, k)$ และทิศทางแกนเอกจากตัวส่วนที่ใหญ่กว่าได้ถูกต้อง',
            mathLatex: `(h, k) = (${h}, ${k}), \\quad a^2 = ${a * a}, \\quad b^2 = ${b * b}`,
          },
          {
            marks: 1,
            criterionTh: 'คำนวณระยะโฟกัส $c = \\sqrt{a^2 - b^2}$ ได้ถูกต้อง',
            mathLatex: `c = \\sqrt{${a * a} - ${b * b}} = \\sqrt{${c * c}} = ${c}`,
          },
          {
            marks: 1,
            criterionTh: 'ระบุพิกัดจุดโฟกัสทั้งสองบนแกนเอกได้ถูกต้อง',
            mathLatex: isHorizontal
              ? `F_1(${h - c}, ${k}), \\; F_2(${h + c}, ${k})`
              : `F_1(${h}, ${k - c}), \\; F_2(${h}, ${k + c})`,
          },
        ],
        workedSolutionSummaryTh: `จุดศูนย์กลางคือ $(${h}, ${k})$ มี $a^2 = ${a * a}, b^2 = ${b * b}$ จึงได้ $c = \\sqrt{${a * a} - ${b * b}} = ${c}$ และแกนเอกขนาน${isHorizontal ? 'แกน $x$' : 'แกน $y$'} ได้จุดโฟกัสคือ ${ansContent}`,
        examinerTipTh: 'ในวงรี $a$ ยาวที่สุดเสมอ ($a^2 = b^2 + c^2$) และตัวส่วนที่ใหญ่กว่าอยู่ใต้ตัวแปรใด จุดโฟกัสจะเลื่อนตามแกนนั้น',
        relatedLabId: 'lab-conics',
        isProcedural: true,
        seed: normalizedSeed,
        generatorId: 'gen-conics-medium-ellipse-hyperbola',
      };
    }

    // Variant 1: Hyperbola asymptote slopes
    const hyperTriples: readonly (readonly [number, number, number])[] = [
      [3, 4, 5],
      [4, 3, 5],
      [5, 12, 13],
      [12, 5, 13],
      [6, 8, 10],
      [8, 6, 10],
    ];
    const [a, b, c] = rng.pick(hyperTriples);
    const h = rng.int(-3, 3);
    const k = rng.int(-3, 3);
    const isHorizontal = rng.int(0, 1) === 0;

    const xShift = formatSquaredShift('x', h);
    const yShift = formatSquaredShift('y', k);
    const eqLatex = isHorizontal
      ? `\\frac{${xShift}}{${a * a}} - \\frac{${yShift}}{${b * b}} = 1`
      : `\\frac{${yShift}}{${a * a}} - \\frac{${xShift}}{${b * b}} = 1`;

    const trueNum = isHorizontal ? b : a;
    const trueDen = isHorizontal ? a : b;
    const trueSlope = formatFractionLatex(trueNum, trueDen);
    const recipSlope = formatFractionLatex(trueDen, trueNum);
    const cOverA = formatFractionLatex(c, a);
    const cOverB = formatFractionLatex(c, b);
    const sqSlope = formatFractionLatex(trueNum * trueNum, trueDen * trueDen);

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$\\pm ${trueSlope}$` },
      [
        {
          content: `$\\pm ${recipSlope}$`,
          distractorNoteTh: 'สลับเศษกับส่วนของความชันเส้นกำกับ จำว่าความชันคือ $\\pm$ ของรากตัวส่วนใต้ $y$ หารด้วยรากตัวส่วนใต้ $x$ เสมอ',
        },
        {
          content: `$\\pm ${cOverA}$`,
          distractorNoteTh: 'ค่านี้คือความเยื้องศูนย์กลาง $e = \\frac{c}{a}$ ไม่ใช่ความชันเส้นกำกับ',
        },
        {
          content: `$\\pm ${cOverB}$`,
          distractorNoteTh: 'ใช้ค่า $c$ แทนที่จะใช้ $a$ และ $b$ ในสูตรความชันเส้นกำกับ',
        },
        {
          content: `$\\pm ${sqSlope}$`,
          distractorNoteTh: 'ลืมถอดรากที่สองของตัวส่วน $a^2$ และ $b^2$',
        },
      ],
      (idx) => ({ content: `$\\pm ${formatFractionLatex(trueNum + idx + 1, trueDen)}$` }),
    );

    return {
      id,
      topicId: 'conics',
      subtopicId: 'ellipse-hyperbola',
      examTrack: 'math1',
      difficulty: 'medium',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดสมการไฮเพอร์โบลา $${eqLatex}$ จงหาความชันของเส้นกำกับ (Asymptotes) ของไฮเพอร์โบลานี้`,
      options,
      correctOptionId,
      hintsTh: [
        'แทนค่าฝั่งขวาของสมการไฮเพอร์โบลาจาก $1$ เป็น $0$ แล้วจัดรูปเพื่อหาอัตราส่วน $\\frac{y - k}{x - h}$',
        isHorizontal
          ? `ไฮเพอร์โบลาเปิดตามแกน $x$ มีความชันเส้นกำกับเท่ากับ $\\pm \\frac{b}{a} = \\pm \\frac{${b}}{${a}}$`
          : `ไฮเพอร์โบลาเปิดตามแกน $y$ มีความชันเส้นกำกับเท่ากับ $\\pm \\frac{a}{b} = \\pm \\frac{${a}}{${b}}$`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'ระบุค่า $a$ และ $b$ พร้อมทิศทางแกนตามขวางของไฮเพอร์โบลาได้ถูกต้อง',
          mathLatex: `a = ${a}, \\quad b = ${b}`,
        },
        {
          marks: 1,
          criterionTh: 'เลือกสูตรความชันเส้นกำกับตามทิศทางแกนได้ถูกต้อง',
          mathLatex: isHorizontal
            ? `m = \\pm \\frac{b}{a} = \\pm \\frac{${b}}{${a}}`
            : `m = \\pm \\frac{a}{b} = \\pm \\frac{${a}}{${b}}`,
        },
        {
          marks: 1,
          criterionTh: 'ทอนเศษส่วนให้เป็นรูปอย่างต่ำได้ถูกต้อง',
          mathLatex: `m = \\pm ${trueSlope}`,
        },
      ],
      workedSolutionSummaryTh: `จากสมการ $${eqLatex}$ จะได้ความชันเส้นกำกับเท่ากับ $\\pm \\frac{${trueNum}}{${trueDen}} = \\pm ${trueSlope}$`,
      examinerTipTh: 'วิธีจำไม่ให้สับสนระหว่าง $\\pm b/a$ กับ $\\pm a/b$: ความชันคือ $\\Delta y / \\Delta x$ เสมอ จึงนำรากของตัวส่วนใต้ $y$ ตั้งหารด้วยรากของตัวส่วนใต้ $x$',
      relatedLabId: 'lab-conics',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-conics-medium-ellipse-hyperbola',
    };
  }

  // Hard: OMR numeric fill-in (5 pts)
  const variant = rng.int(0, 1);

  if (variant === 0) {
    // Point-to-line distance (circle tangent to line) -> exact <= 1 decimal place
    const lineTriples: readonly (readonly [number, number, number])[] = [
      [3, 4, 5],
      [4, 3, 5],
      [3, -4, 5],
      [4, -3, 5],
      [6, 8, 10],
      [8, -6, 10],
    ];
    const [A, B, R] = rng.pick(lineTriples);
    const x0 = rng.int(-6, 6);
    const y0 = rng.int(-6, 6);
    const num = rng.int(5, 45);
    const sign = rng.pick([-1, 1] as const);
    const C = sign * num - (A * x0 + B * y0);
    const dist = num / R;
    const distStr = formatCleanNumber(dist);

    const lineLatex = formatPolyTerms([
      { coeff: A, varLatex: 'x' },
      { coeff: B, varLatex: 'y' },
      { coeff: C, varLatex: '' },
    ]);

    return {
      id,
      topicId: 'conics',
      subtopicId: 'analytic-distance-conics',
      examTrack: 'math1',
      difficulty: 'hard',
      type: 'numeric_fill',
      points: 5,
      stemTh: `กำหนดวงกลมมีจุดศูนย์กลางอยู่ที่ $(${x0}, ${y0})$ และสัมผัสกับเส้นตรง $${lineLatex} = 0$ จงหารัศมีของวงกลมนี้`,
      numericSpec: buildOmrNumericSpec(dist),
      hintsTh: [
        'รัศมีของวงกลมที่สัมผัสเส้นตรงเท่ากับระยะห่างตั้งฉากจากจุดศูนย์กลาง $(x_0, y_0)$ ไปยังเส้นตรง $Ax + By + C = 0$',
        `ใช้สูตร $r = d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$ โดยตัวส่วน $\\sqrt{${A}^2 + (${B})^2} = ${R}$`,
      ],
      markScheme: [
        {
          marks: 2,
          criterionTh: 'เชื่อมโยงรัศมีวงกลมกับสูตรระยะห่างระหว่างจุดกับเส้นตรงได้ถูกต้อง',
          mathLatex: 'r = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}',
        },
        {
          marks: 2,
          criterionTh: 'แทนพิกัดจุดศูนย์กลางและสัมประสิทธิ์เส้นตรงได้อย่างถูกต้อง',
          mathLatex: `r = \\frac{|${A}(${x0}) + (${B})(${y0}) + (${C})|}{\\sqrt{${A}^2 + (${B})^2}} = \\frac{|${sign * num}|}{${R}}`,
        },
        {
          marks: 1,
          criterionTh: 'คำนวณรัศมีสุดท้ายได้ถูกต้อง',
          mathLatex: `r = \\frac{${num}}{${R}} = ${distStr}`,
        },
      ],
      workedSolutionSummaryTh: `จากสูตรระยะจุดถึงเส้นตรง $r = \\frac{|${A}(${x0}) + (${B})(${y0}) + (${C})|}{\\sqrt{${A}^2 + (${B})^2}} = \\frac{${num}}{${R}} = ${distStr}$`,
      examinerTipTh: 'ทุกครั้งที่โจทย์กล่าวว่าวงกลม "สัมผัสเส้นตรง" ให้ตั้งสมการ $d(\\text{center}, L) = r$ ทันที',
      relatedLabId: 'lab-conics',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-conics-hard-distance-latus-omr',
    };
  }

  // Variant 1: Ellipse Latus Rectum = 2b^2 / a
  const lrTriples: readonly (readonly [number, number, number])[] = [
    [3, 4, 5],
    [4, 3, 5],
    [6, 8, 10],
    [8, 6, 10],
    [12, 16, 20],
    [16, 12, 20],
  ];
  const [b, , a] = rng.pick(lrTriples);
  const h = rng.int(-3, 3);
  const k = rng.int(-3, 3);
  const isHorizontal = rng.int(0, 1) === 0;
  const lr = (2 * b * b) / a;
  const lrStr = formatCleanNumber(lr);

  const xShift = formatSquaredShift('x', h);
  const yShift = formatSquaredShift('y', k);
  const eqLatex = isHorizontal
    ? `\\frac{${xShift}}{${a * a}} + \\frac{${yShift}}{${b * b}} = 1`
    : `\\frac{${xShift}}{${b * b}} + \\frac{${yShift}}{${a * a}} = 1`;

  return {
    id,
    topicId: 'conics',
    subtopicId: 'analytic-distance-conics',
    examTrack: 'math1',
    difficulty: 'hard',
    type: 'numeric_fill',
    points: 5,
    stemTh: `กำหนดสมการวงรี $${eqLatex}$ จงหาความยาวเลตัสเรกตัม (Latus Rectum) ของวงรีนี้`,
    numericSpec: buildOmrNumericSpec(lr),
    hintsTh: [
      'ความยาวเลตัสเรกตัมของวงรีหาได้จากสูตร $\\frac{2b^2}{a}$ โดย $a > b > 0$',
      `ในข้อนี้ $a^2 = ${a * a}$ (ได้ $a = ${a}$) และ $b^2 = ${b * b}$`,
    ],
    markScheme: [
      {
        marks: 2,
        criterionTh: 'ระบุค่า $a$ และ $b^2$ จากตัวส่วนของสมการวงรีได้ถูกต้อง',
        mathLatex: `a^2 = ${a * a} \\implies a = ${a}, \\quad b^2 = ${b * b}`,
      },
      {
        marks: 2,
        criterionTh: 'แทนค่าลงในสูตรความยาวเลตัสเรกตัม $\\frac{2b^2}{a}$ ได้ถูกต้อง',
        mathLatex: `\\frac{2b^2}{a} = \\frac{2(${b * b})}{${a}} = \\frac{${2 * b * b}}{${a}}`,
      },
      {
        marks: 1,
        criterionTh: 'คำนวณผลลัพธ์ทศนิยมสำหรับกรอกกระดาษคำตอบ OMR ได้ถูกต้อง',
        mathLatex: `\\frac{${2 * b * b}}{${a}} = ${lrStr}`,
      },
    ],
    workedSolutionSummaryTh: `จากสมการวงรีได้ $a = ${a}$ และ $b^2 = ${b * b}$ ดังนั้นความยาวเลตัสเรกตัมคือ $\\frac{2b^2}{a} = \\frac{2(${b * b})}{${a}} = ${lrStr}$`,
    examinerTipTh: 'สูตรเลตัสเรกตัม $\\frac{2b^2}{a}$ ใช้ได้ทั้งวงรีและไฮเพอร์โบลา แต่ในวงรีต้องมั่นใจว่าเลือก $a^2$ เป็นตัวส่วนที่ใหญ่กว่าเสมอ',
    relatedLabId: 'lab-conics',
    isProcedural: true,
    seed: normalizedSeed,
    generatorId: 'gen-conics-hard-distance-latus-omr',
  };
}

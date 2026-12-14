import type { Difficulty, ProceduralQuestion } from '../../types';
import { createSeededRng, normalizeSeed } from '../prng';
import { buildOmrNumericSpec, buildUniqueMcqOptions, deriveSeed } from './helpers';

interface SpecialAngleEntry {
  deg: number;
  radLatex: string;
  quadrant: 1 | 2 | 3 | 4;
  sinLatex: string;
  cosLatex: string;
  tanLatex: string;
}

const SPECIAL_ANGLES: readonly SpecialAngleEntry[] = [
  { deg: 30, radLatex: '\\frac{\\pi}{6}', quadrant: 1, sinLatex: '\\frac{1}{2}', cosLatex: '\\frac{\\sqrt{3}}{2}', tanLatex: '\\frac{\\sqrt{3}}{3}' },
  { deg: 45, radLatex: '\\frac{\\pi}{4}', quadrant: 1, sinLatex: '\\frac{\\sqrt{2}}{2}', cosLatex: '\\frac{\\sqrt{2}}{2}', tanLatex: '1' },
  { deg: 60, radLatex: '\\frac{\\pi}{3}', quadrant: 1, sinLatex: '\\frac{\\sqrt{3}}{2}', cosLatex: '\\frac{1}{2}', tanLatex: '\\sqrt{3}' },
  { deg: 120, radLatex: '\\frac{2\\pi}{3}', quadrant: 2, sinLatex: '\\frac{\\sqrt{3}}{2}', cosLatex: '-\\frac{1}{2}', tanLatex: '-\\sqrt{3}' },
  { deg: 135, radLatex: '\\frac{3\\pi}{4}', quadrant: 2, sinLatex: '\\frac{\\sqrt{2}}{2}', cosLatex: '-\\frac{\\sqrt{2}}{2}', tanLatex: '-1' },
  { deg: 150, radLatex: '\\frac{5\\pi}{6}', quadrant: 2, sinLatex: '\\frac{1}{2}', cosLatex: '-\\frac{\\sqrt{3}}{2}', tanLatex: '-\\frac{\\sqrt{3}}{3}' },
  { deg: 210, radLatex: '\\frac{7\\pi}{6}', quadrant: 3, sinLatex: '-\\frac{1}{2}', cosLatex: '-\\frac{\\sqrt{3}}{2}', tanLatex: '\\frac{\\sqrt{3}}{3}' },
  { deg: 225, radLatex: '\\frac{5\\pi}{4}', quadrant: 3, sinLatex: '-\\frac{\\sqrt{2}}{2}', cosLatex: '-\\frac{\\sqrt{2}}{2}', tanLatex: '1' },
  { deg: 240, radLatex: '\\frac{4\\pi}{3}', quadrant: 3, sinLatex: '-\\frac{\\sqrt{3}}{2}', cosLatex: '-\\frac{1}{2}', tanLatex: '\\sqrt{3}' },
  { deg: 300, radLatex: '\\frac{5\\pi}{3}', quadrant: 4, sinLatex: '-\\frac{\\sqrt{3}}{2}', cosLatex: '\\frac{1}{2}', tanLatex: '-\\sqrt{3}' },
  { deg: 315, radLatex: '\\frac{7\\pi}{4}', quadrant: 4, sinLatex: '-\\frac{\\sqrt{2}}{2}', cosLatex: '\\frac{\\sqrt{2}}{2}', tanLatex: '-1' },
  { deg: 330, radLatex: '\\frac{11\\pi}{6}', quadrant: 4, sinLatex: '-\\frac{1}{2}', cosLatex: '\\frac{\\sqrt{3}}{2}', tanLatex: '-\\frac{\\sqrt{3}}{3}' },
] as const;

const SPECIAL_VALUE_POOL: readonly string[] = [
  '\\frac{1}{2}',
  '-\\frac{1}{2}',
  '\\frac{\\sqrt{2}}{2}',
  '-\\frac{\\sqrt{2}}{2}',
  '\\frac{\\sqrt{3}}{2}',
  '-\\frac{\\sqrt{3}}{2}',
  '\\sqrt{3}',
  '-\\sqrt{3}',
  '\\frac{\\sqrt{3}}{3}',
  '-\\frac{\\sqrt{3}}{3}',
  '1',
  '-1',
];

function negateLatex(val: string): string {
  return val.startsWith('-') ? val.slice(1) : `-${val}`;
}

interface RadicalTarget {
  deg: number;
  radicand: 2 | 3;
  sign: 1 | -1;
  plusPairs: readonly (readonly [number, number])[];
}

const RADICAL_TARGETS: readonly RadicalTarget[] = [
  { deg: 45, radicand: 2, sign: 1, plusPairs: [[20, 25], [10, 35], [5, 40]] },
  { deg: 60, radicand: 3, sign: 1, plusPairs: [[20, 40], [25, 35], [10, 50]] },
  { deg: 120, radicand: 3, sign: 1, plusPairs: [[50, 70], [40, 80], [55, 65], [35, 85]] },
  { deg: 135, radicand: 2, sign: 1, plusPairs: [[55, 80], [50, 85], [65, 70], [40, 95]] },
  { deg: 240, radicand: 3, sign: -1, plusPairs: [[110, 130], [100, 140], [115, 125]] },
  { deg: 300, radicand: 3, sign: -1, plusPairs: [[140, 160], [130, 170], [145, 155]] },
];

function formatScaledHalfRadical(
  k: 1 | 2 | 4,
  radicand: 2 | 3,
  sign: 1 | -1,
): { value: number; canonicalLatex: string; parserInput: string } {
  const prefix = sign < 0 ? '-' : '';
  const rootVal = Math.sqrt(radicand);
  if (k === 1) {
    return {
      value: (sign * rootVal) / 2,
      canonicalLatex: `${prefix}\\frac{\\sqrt{${radicand}}}{2}`,
      parserInput: `${prefix}sqrt(${radicand})/2`,
    };
  }
  if (k === 2) {
    return {
      value: sign * rootVal,
      canonicalLatex: `${prefix}\\sqrt{${radicand}}`,
      parserInput: `${prefix}sqrt(${radicand})`,
    };
  }
  return {
    value: sign * 2 * rootVal,
    canonicalLatex: `${prefix}2\\sqrt{${radicand}}`,
    parserInput: `${prefix}2*sqrt(${radicand})`,
  };
}

export function generateTrigQuestion(difficulty: Difficulty, seed: number): ProceduralQuestion {
  const normalizedSeed = normalizeSeed(seed);
  const rng = createSeededRng(deriveSeed('trig', difficulty, normalizedSeed));
  const id = `proc-trig-${difficulty}-${normalizedSeed}`;

  if (difficulty === 'easy') {
    const entry = rng.pick(SPECIAL_ANGLES);
    const fn = rng.pick(['sin', 'cos', 'tan'] as const);
    const formatMode = rng.pick(['deg', 'coterminal', 'rad'] as const);

    const angleLatex =
      formatMode === 'deg'
        ? `${entry.deg}^\\circ`
        : formatMode === 'coterminal'
          ? `${entry.deg + 360}^\\circ`
          : entry.radLatex;

    const correctLatex =
      fn === 'sin' ? entry.sinLatex : fn === 'cos' ? entry.cosLatex : entry.tanLatex;
    let coFnLatex: string;
    let coFnNoteTh: string;
    if (fn === 'sin') {
      coFnLatex = entry.cosLatex;
      coFnNoteTh = 'สับสนระหว่างค่าฟังก์ชันไซน์กับโคไซน์ของมุมอ้างอิง';
    } else if (fn === 'cos') {
      coFnLatex = entry.sinLatex;
      coFnNoteTh = 'สับสนระหว่างค่าฟังก์ชันไซน์กับโคไซน์ของมุมอ้างอิง';
    } else if (
      entry.tanLatex === '\\frac{\\sqrt{3}}{3}' ||
      entry.tanLatex === '-\\frac{\\sqrt{3}}{3}'
    ) {
      coFnLatex = entry.tanLatex.startsWith('-') ? '-\\sqrt{3}' : '\\sqrt{3}';
      coFnNoteTh = 'สลับเศษส่วนระหว่าง $\\sin$ กับ $\\cos$ (คำนวณค่า $\\cot$ แทนค่า $\\tan$)';
    } else if (entry.tanLatex === '\\sqrt{3}' || entry.tanLatex === '-\\sqrt{3}') {
      coFnLatex = entry.tanLatex.startsWith('-')
        ? '-\\frac{\\sqrt{3}}{3}'
        : '\\frac{\\sqrt{3}}{3}';
      coFnNoteTh = 'สลับเศษส่วนระหว่าง $\\sin$ กับ $\\cos$ (คำนวณค่า $\\cot$ แทนค่า $\\tan$)';
    } else {
      coFnLatex = entry.sinLatex;
      coFnNoteTh = 'ใช้ค่า $\\sin$ ของมุมอ้างอิงแทนค่า $\\tan = \\frac{\\sin}{\\cos}$';
    }

    const candidateDistractors = [
      {
        content: `$${negateLatex(correctLatex)}$`,
        distractorNoteTh: `เครื่องหมายในจตุภาคที่ ${entry.quadrant} ผิดพลาด (ตรวจสอบกฎ ASTC)`,
      },
      {
        content: `$${coFnLatex}$`,
        distractorNoteTh: coFnNoteTh,
      },
      {
        content: `$${negateLatex(coFnLatex)}$`,
        distractorNoteTh: 'ทั้งสับสนค่าฟังก์ชันและเครื่องหมายในจตุภาค',
      },
      ...rng.shuffle(SPECIAL_VALUE_POOL).map((v) => ({ content: `$${v}$` })),
    ];

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$${correctLatex}$` },
      candidateDistractors,
      (k) => ({ content: `$${SPECIAL_VALUE_POOL[k % SPECIAL_VALUE_POOL.length]!}$` }),
    );

    const refAngle =
      entry.quadrant === 1
        ? entry.deg
        : entry.quadrant === 2
          ? 180 - entry.deg
          : entry.quadrant === 3
            ? entry.deg - 180
            : 360 - entry.deg;

    return {
      id,
      topicId: 'trig',
      subtopicId: 'unit-circle-trig',
      examTrack: 'math1',
      difficulty: 'easy',
      type: 'mcq5',
      points: 3,
      stemTh: `จงหาค่าที่แม่นยำของ $\\${fn}\\left(${angleLatex}\\right)$`,
      options,
      correctOptionId,
      hintsTh: [
        formatMode === 'coterminal'
          ? `ลดมุมให้อยู่ในช่วง $[0^\\circ, 360^\\circ)$ โดยลบด้วย $360^\\circ$ จะได้มุมสมมูล $${entry.deg}^\\circ$`
          : `พิจารณามุม $${entry.deg}^\\circ$ ว่าอยู่ในจตุภาคที่ ${entry.quadrant} และหามุมอ้างอิงเทียบแกน $x$`,
        `มุมอ้างอิงคือ $${refAngle}^\\circ$ และตรวจสอบเครื่องหมายของ $\\${fn}$ ในจตุภาคที่ ${entry.quadrant} ด้วยหลัก ASTC`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'ระบุจตุภาคและมุมอ้างอิงบนวงกลมหนึ่งหน่วยได้ถูกต้อง',
          mathLatex: `\\theta \\equiv ${entry.deg}^\\circ \\; (Q_${entry.quadrant},\\; \\theta_{\\text{ref}} = ${refAngle}^\\circ)`,
        },
        {
          marks: 1,
          criterionTh: 'กำหนดเครื่องหมายบวกหรือลบตามกฎ ASTC ได้ถูกต้อง',
          mathLatex: `\\${fn}(${entry.deg}^\\circ) = ${correctLatex}`,
        },
        {
          marks: 1,
          criterionTh: 'เลือกคำตอบในรูปเศษส่วนติดรากที่แม่นยำได้ถูกต้อง',
          mathLatex: `\\${fn}\\left(${angleLatex}\\right) = ${correctLatex}`,
        },
      ],
      workedSolutionSummaryTh: `มุม $${angleLatex}$ เทียบเท่ากับ $${entry.deg}^\\circ$ ในจตุภาคที่ ${entry.quadrant} มีมุมอ้างอิง $${refAngle}^\\circ$ ดังนั้น $\\${fn}\\left(${angleLatex}\\right) = ${correctLatex}$`,
      examinerTipTh: 'หลัก ASTC: จตุภาค 1 บวกทั้งหมด, จตุภาค 2 เฉพาะ sin บวก, จตุภาค 3 เฉพาะ tan บวก, จตุภาค 4 เฉพาะ cos บวก',
      relatedLabId: 'lab-trig',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-trig-easy-unit-circle',
    };
  }

  if (difficulty === 'medium') {
    // Exact radical angle-addition identity (ALWAYS strictly irrational!)
    const target = rng.pick(RADICAL_TARGETS);
    const k = rng.pick([1, 2, 4] as const);
    const isMinus = rng.int(0, 1) === 1;

    let t1: number;
    let t2: number;
    let opSign: '+' | '-';

    if (!isMinus) {
      const pair = rng.pick(target.plusPairs);
      t1 = pair[0];
      t2 = pair[1];
      opSign = '+';
    } else {
      t2 = rng.pick([10, 20, 25, 35, 40]);
      t1 = target.deg + t2;
      opSign = '-';
    }

    const scaled = formatScaledHalfRadical(k, target.radicand, target.sign);
    const coeffPrefix = k === 1 ? '' : `${k}\\left(`;
    const coeffSuffix = k === 1 ? '' : '\\right)';
    const exprLatex = `${coeffPrefix}\\sin ${t1}^\\circ \\cos ${t2}^\\circ ${opSign} \\cos ${t1}^\\circ \\sin ${t2}^\\circ${coeffSuffix}`;
    const sinCombinedLatex =
      target.sign < 0
        ? `-\\frac{\\sqrt{${target.radicand}}}{2}`
        : `\\frac{\\sqrt{${target.radicand}}}{2}`;

    return {
      id,
      topicId: 'trig',
      subtopicId: 'trig-identities',
      examTrack: 'math1',
      difficulty: 'medium',
      type: 'numeric_fill',
      points: 5,
      stemTh: `จงหาค่าที่แม่นยำของ $${exprLatex}$ (ตอบในรูปติดรากที่แม่นยำ เช่น sqrt(3)/2 หรือ -2*sqrt(3) ห้ามตอบเป็นค่าประมาณทศนิยม)`,
      numericSpec: {
        gradingMode: 'exact_radical_pi',
        expectedValue: scaled.value,
        canonicalLatex: scaled.canonicalLatex,
        canonicalDisplayTh: `${scaled.parserInput}`,
        tolerance: 1e-9,
        nonNegativeOnly: false,
      },
      hintsTh: [
        isMinus
          ? 'ใช้สูตรผลต่างมุมของไซน์: $\\sin A \\cos B - \\cos A \\sin B = \\sin(A - B)$'
          : 'ใช้สูตรผลบวกมุมของไซน์: $\\sin A \\cos B + \\cos A \\sin B = \\sin(A + B)$',
        `รวมมุมจะได้มุมพิเศษ $${t1}^\\circ ${opSign} ${t2}^\\circ = ${target.deg}^\\circ$ แล้วหาค่า $\\sin(${target.deg}^\\circ)$`,
      ],
      markScheme: [
        {
          marks: 2,
          criterionTh: 'ยุบนิพจน์ด้วยเอกลักษณ์ผลบวกหรือผลต่างมุมของไซน์ได้ถูกต้อง',
          mathLatex: `${exprLatex} = ${k === 1 ? '' : `${k}`}\\sin(${t1}^\\circ ${opSign} ${t2}^\\circ) = ${k === 1 ? '' : `${k}`}\\sin ${target.deg}^\\circ`,
        },
        {
          marks: 2,
          criterionTh: 'แทนค่าไซน์ของมุมพิเศษบนวงกลมหนึ่งหน่วยได้อย่างแม่นยำ',
          mathLatex: `\\sin ${target.deg}^\\circ = ${sinCombinedLatex}`,
        },
        {
          marks: 1,
          criterionTh: 'จัดรูปคำตอบสุดท้ายในรูปติดรากอย่างง่ายได้ถูกต้อง',
          mathLatex: `${k === 1 ? '' : `${k} \\cdot `}\\left(${sinCombinedLatex}\\right) = ${scaled.canonicalLatex}`,
        },
      ],
      workedSolutionSummaryTh: `จากเอกลักษณ์มุมประกอบ ได้ ${k === 1 ? '' : `$${k}$ คูณ `}$\\sin(${t1}^\\circ ${opSign} ${t2}^\\circ) = \\sin ${target.deg}^\\circ = ${sinCombinedLatex}$ ดังนั้นคำตอบแม่นยำคือ $${scaled.canonicalLatex}$ (พิมพ์ ${scaled.parserInput})`,
      examinerTipTh: 'เมื่อเห็นมุมที่ไม่ใช่มุมพิเศษคู่กับ $\\sin\\cos \\pm \\cos\\sin$ ให้ยุบสูตรมุมประกอบก่อนเสมอ จะได้มุมพิเศษทันที',
      relatedLabId: 'lab-trig',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-trig-medium-exact-radical',
    };
  }

  // Hard: OMR numeric fill-in (5 pts)
  const variant = rng.int(0, 1);

  if (variant === 0) {
    const triples: readonly (readonly [number, number, number])[] = [
      [3, 4, 5],
      [4, 3, 5],
      [5, 12, 13],
      [12, 5, 13],
      [8, 15, 17],
      [15, 8, 17],
    ];
    const [p, q, r] = rng.pick(triples);
    const c = rng.int(1, 25);
    const rSq = r * r;
    const ans = 2 * p * q + c;

    return {
      id,
      topicId: 'trig',
      subtopicId: 'trig-equations-laws',
      examTrack: 'math1',
      difficulty: 'hard',
      type: 'numeric_fill',
      points: 5,
      stemTh: `กำหนดให้ $\\theta \\in \\left(0, \\frac{\\pi}{2}\\right)$ และ $\\sin\\theta = \\frac{${p}}{${r}}$ จงหาค่าของ $${rSq}\\sin(2\\theta) + ${c}$`,
      numericSpec: buildOmrNumericSpec(ans),
      hintsTh: [
        'เนื่องจาก $\\theta$ อยู่ในจตุภาคที่ 1 จึงได้ $\\cos\\theta = \\sqrt{1 - \\sin^2\\theta} > 0$',
        `ใช้สูตรมุมสองเท่า $\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$ แล้วคูณด้วย $${rSq}$ และบวก $${c}$`,
      ],
      markScheme: [
        {
          marks: 2,
          criterionTh: 'หา $\\cos\\theta$ จากเอกลักษณ์พีทาโกรัสในจตุภาคที่ 1 ได้ถูกต้อง',
          mathLatex: `\\cos\\theta = \\sqrt{1 - \\left(\\frac{${p}}{${r}}\\right)^2} = \\frac{${q}}{${r}}`,
        },
        {
          marks: 2,
          criterionTh: 'ประยุกต์สูตรมุมสองเท่า $\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$ ได้ถูกต้อง',
          mathLatex: `\\sin(2\\theta) = 2\\left(\\frac{${p}}{${r}}\\right)\\left(\\frac{${q}}{${r}}\\right) = \\frac{${2 * p * q}}{${rSq}}`,
        },
        {
          marks: 1,
          criterionTh: 'แทนค่าและคำนวณคำตอบสุดท้ายได้ถูกต้อง',
          mathLatex: `${rSq}\\left(\\frac{${2 * p * q}}{${rSq}}\\right) + ${c} = ${2 * p * q} + ${c} = ${ans}`,
        },
      ],
      workedSolutionSummaryTh: `จาก $\\sin\\theta = \\frac{${p}}{${r}}$ และ $\\theta \\in (0, \\frac{\\pi}{2})$ จะได้ $\\cos\\theta = \\frac{${q}}{${r}}$ ดังนั้น $${rSq}\\sin(2\\theta) + ${c} = ${rSq} \\cdot \\frac{${2 * p * q}}{${rSq}} + ${c} = ${ans}$`,
      examinerTipTh: 'จำชุดเลขพีทาโกรัส $(3,4,5)$, $(5,12,13)$, $(8,15,17)$ เพื่อหา $\\cos\\theta$ ได้ทันทีโดยไม่ต้องตั้งหาราก',
      relatedLabId: 'lab-trig',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-trig-hard-double-cosine-omr',
    };
  }

  // Variant 1: Law of Cosines at 60° or 120°
  const a = rng.int(3, 15);
  const b = rng.int(3, 15);
  const angleC = rng.pick([60, 120] as const);
  const cosCLatex = angleC === 60 ? '\\frac{1}{2}' : '-\\frac{1}{2}';
  const cSq = angleC === 60 ? a * a + b * b - a * b : a * a + b * b + a * b;
  const signInFormula = angleC === 60 ? '-' : '+';

  return {
    id,
    topicId: 'trig',
    subtopicId: 'trig-equations-laws',
    examTrack: 'math1',
    difficulty: 'hard',
    type: 'numeric_fill',
    points: 5,
    stemTh: `รูปสามเหลี่ยม $ABC$ มีความยาวด้าน $a = ${a}$ หน่วย, $b = ${b}$ หน่วย และมุม $C = ${angleC}^\\circ$ จงหาค่าของ $c^2$ เมื่อ $c$ คือความยาวด้านตรงข้ามมุม $C$`,
    numericSpec: buildOmrNumericSpec(cSq),
    hintsTh: [
      'ใช้กฎของโคไซน์: $c^2 = a^2 + b^2 - 2ab\\cos C$',
      `แทนค่า $\\cos ${angleC}^\\circ = ${cosCLatex}$ ลงในสูตร`,
    ],
    markScheme: [
      {
        marks: 2,
        criterionTh: `เลือกใช้กฎของโคไซน์และระบุค่า $\\cos ${angleC}^\\circ$ ได้ถูกต้อง`,
        mathLatex: `c^2 = a^2 + b^2 - 2ab\\cos ${angleC}^\\circ, \\quad \\cos ${angleC}^\\circ = ${cosCLatex}`,
      },
      {
        marks: 2,
        criterionTh: 'แทนความยาวด้านและลดทอนพจน์ $-2ab\\cos C$ ได้ถูกต้อง',
        mathLatex: `c^2 = ${a}^2 + ${b}^2 ${signInFormula} (${a})(${b}) = ${a * a} + ${b * b} ${signInFormula} ${a * b}`,
      },
      {
        marks: 1,
        criterionTh: 'คำนวณค่า $c^2$ ได้ถูกต้อง',
        mathLatex: `c^2 = ${cSq}`,
      },
    ],
    workedSolutionSummaryTh: `จากกฎของโคไซน์ $c^2 = ${a}^2 + ${b}^2 - 2(${a})(${b})\\left(${cosCLatex}\\right) = ${a * a} + ${b * b} ${signInFormula} ${a * b} = ${cSq}$`,
    examinerTipTh: 'ระวังเครื่องหมายของ $\\cos 120^\\circ = -\\frac{1}{2}$ เมื่อคูณกับ $-2ab$ จะกลายเป็น $+ab$',
    relatedLabId: 'lab-trig',
    isProcedural: true,
    seed: normalizedSeed,
    generatorId: 'gen-trig-hard-double-cosine-omr',
  };
}

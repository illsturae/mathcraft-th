import type { Difficulty, ProceduralQuestion } from '../../types';
import { createSeededRng, normalizeSeed } from '../prng';
import { buildOmrNumericSpec, buildUniqueMcqOptions, deriveSeed } from './helpers';

export function generateSetsQuestion(difficulty: Difficulty, seed: number): ProceduralQuestion {
  const normalizedSeed = normalizeSeed(seed);
  const rng = createSeededRng(deriveSeed('sets', difficulty, normalizedSeed));
  const id = `proc-sets-${difficulty}-${normalizedSeed}`;

  if (difficulty === 'easy') {
    const onlyA = rng.int(5, 28);
    const onlyB = rng.int(5, 28);
    const both = rng.int(3, 18);
    const nA = onlyA + both;
    const nB = onlyB + both;
    const nUnion = onlyA + onlyB + both;
    const variant = rng.int(0, 1);

    if (variant === 0) {
      const { options, correctOptionId } = buildUniqueMcqOptions(
        rng,
        { content: `$${nUnion}$` },
        [
          {
            content: `$${nA + nB}$`,
            distractorNoteTh: 'ลืมลบส่วนที่ซ้ำ $n(A \\cap B)$ ออกหนึ่งครั้ง',
          },
          {
            content: `$${nA + nB + both}$`,
            distractorNoteTh: 'นำ $n(A \\cap B)$ ไปบวกเพิ่มแทนที่จะลบออก',
          },
          {
            content: `$${onlyA + onlyB}$`,
            distractorNoteTh: 'ลบส่วนที่ซ้ำออกสองครั้ง ทำให้ขาดสมาชิกใน $A \\cap B$',
          },
          {
            content: `$${nA + both}$`,
            distractorNoteTh: 'นำ $n(A)$ บวก $n(A \\cap B)$ แทนการใช้สูตร $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$',
          },
        ],
        (k) => ({ content: `$${nUnion + k + 1}$` }),
      );

      return {
        id,
        topicId: 'sets',
        subtopicId: 'sets-operations',
        examTrack: 'both',
        difficulty: 'easy',
        type: 'mcq5',
        points: 3,
        stemTh: `กำหนดให้ $A$ และ $B$ เป็นเซตจำกัด โดยที่ $n(A) = ${nA}$, $n(B) = ${nB}$ และ $n(A \\cap B) = ${both}$ จงหาค่าของ $n(A \\cup B)$`,
        options,
        correctOptionId,
        hintsTh: [
          'ใช้หลักการรวมเข้า-ตัดออกสำหรับ 2 เซต: $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$',
          `แทนค่าที่โจทย์กำหนดลงในสูตร: $n(A \\cup B) = ${nA} + ${nB} - ${both}$`,
        ],
        markScheme: [
          {
            marks: 1,
            criterionTh: 'เลือกใช้สูตรหลักการรวมเข้า-ตัดออกสำหรับ 2 เซตได้ถูกต้อง',
            mathLatex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B)',
          },
          {
            marks: 1,
            criterionTh: 'แทนค่าจำนวนสมาชิกของแต่ละเซตได้อย่างถูกต้อง',
            mathLatex: `n(A \\cup B) = ${nA} + ${nB} - ${both}`,
          },
          {
            marks: 1,
            criterionTh: 'คำนวณผลลัพธ์สุดท้ายได้ถูกต้อง',
            mathLatex: `n(A \\cup B) = ${nUnion}`,
          },
        ],
        workedSolutionSummaryTh: `จากสูตร $n(A \\cup B) = n(A) + n(B) - n(A \\cap B) = ${nA} + ${nB} - ${both} = ${nUnion}$`,
        examinerTipTh: 'ระวังการบวก $n(A) + n(B)$ โดยลืมลบ $n(A \\cap B)$ ซึ่งเป็นตัวลวงยอดนิยมในข้อสอบ A-Level',
        relatedLabId: 'lab-sets',
        isProcedural: true,
        seed: normalizedSeed,
        generatorId: 'gen-sets-easy-pie2',
      };
    }

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$${both}$` },
      [
        {
          content: `$${onlyA}$`,
          distractorNoteTh: 'ค่านี้คือจำนวนสมาชิกใน $A - B$ ไม่ใช่ $A \\cap B$',
        },
        {
          content: `$${onlyB}$`,
          distractorNoteTh: 'ค่านี้คือจำนวนสมาชิกใน $B - A$ ไม่ใช่ $A \\cap B$',
        },
        {
          content: `$${Math.abs(nA - nB)}$`,
          distractorNoteTh: 'นำ $n(A)$ และ $n(B)$ มาลบกันแทนการใช้สูตรรวมเข้า-ตัดออก',
        },
        {
          content: `$${both + 2}$`,
          distractorNoteTh: 'ตรวจสอบการบวกลบ $n(A) + n(B) - n(A \\cup B)$ อีกครั้ง',
        },
      ],
      (k) => ({ content: `$${both + k + 3}$` }),
    );

    return {
      id,
      topicId: 'sets',
      subtopicId: 'sets-operations',
      examTrack: 'both',
      difficulty: 'easy',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดให้ $A$ และ $B$ เป็นเซตจำกัด โดยที่ $n(A) = ${nA}$, $n(B) = ${nB}$ และ $n(A \\cup B) = ${nUnion}$ จงหาค่าของ $n(A \\cap B)$`,
      options,
      correctOptionId,
      hintsTh: [
        'จัดรูปสูตร $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$ เพื่อหา $n(A \\cap B)$',
        `จะได้ $n(A \\cap B) = ${nA} + ${nB} - ${nUnion}$`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'จัดรูปสมการหาจำนวนสมาชิกร่วมได้ถูกต้อง',
          mathLatex: 'n(A \\cap B) = n(A) + n(B) - n(A \\cup B)',
        },
        {
          marks: 1,
          criterionTh: 'แทนค่าจากโจทย์ลงในสมการได้ถูกต้อง',
          mathLatex: `n(A \\cap B) = ${nA} + ${nB} - ${nUnion}`,
        },
        {
          marks: 1,
          criterionTh: 'คำนวณคำตอบได้ถูกต้อง',
          mathLatex: `n(A \\cap B) = ${both}`,
        },
      ],
      workedSolutionSummaryTh: `จาก $n(A \\cap B) = n(A) + n(B) - n(A \\cup B) = ${nA} + ${nB} - ${nUnion} = ${both}$`,
      examinerTipTh: 'ตรวจคำตอบย้อนกลับได้เร็วโดยเช็กว่า $(n(A) - x) + (n(B) - x) + x = n(A \\cup B)$',
      relatedLabId: 'lab-sets',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-sets-easy-pie2',
    };
  }

  if (difficulty === 'medium') {
    const variant = rng.int(0, 1);

    if (variant === 0) {
      const onlyA = rng.int(2, 5);
      const both = rng.int(2, 4);
      const onlyB = rng.int(2, 5);
      const nA = onlyA + both;
      const nB = onlyB + both;
      const ans = 1 << onlyA;

      const { options, correctOptionId } = buildUniqueMcqOptions(
        rng,
        { content: `$${ans}$` },
        [
          {
            content: `$${ans - 1}$`,
            distractorNoteTh: 'ลืมนับเซตว่าง $\\emptyset$ ซึ่งเป็นสับเซตของทุกเซต',
          },
          {
            content: `$${ans * 2}$`,
            distractorNoteTh: 'นับจำนวนสมาชิกของ $A - B$ เกินมา 1 ตัว',
          },
          {
            content: `$${1 << both}$`,
            distractorNoteTh: 'คำนวณ $n(P(A \\cap B))$ แทนที่จะเป็น $n(P(A - B))$',
          },
          {
            content: `$${2 * onlyA}$`,
            distractorNoteTh: 'นำ $2$ คูณกับ $n(A - B)$ แทนการยกกำลัง $2^{n(A - B)}$',
          },
          {
            content: `$${1 << nA}$`,
            distractorNoteTh: 'ลืมลบ $n(A \\cap B)$ ออกจาก $n(A)$ ก่อนหาเพาเวอร์เซต',
          },
        ],
        (k) => ({ content: `$${ans + (k + 1) * 2}$` }),
      );

      return {
        id,
        topicId: 'sets',
        subtopicId: 'sets-subsets-power',
        examTrack: 'both',
        difficulty: 'medium',
        type: 'mcq5',
        points: 3,
        stemTh: `กำหนดให้ $A$ และ $B$ เป็นเซตจำกัด โดยที่ $n(A) = ${nA}$, $n(B) = ${nB}$ และ $n(A \\cap B) = ${both}$ จงหาจำนวนสมาชิกของเพาเวอร์เซต $n(P(A - B))$`,
        options,
        correctOptionId,
        hintsTh: [
          'หาจำนวนสมาชิกของผลต่างเซตก่อนโดยใช้ $n(A - B) = n(A) - n(A \\cap B)$',
          `เมื่อได้ $n(A - B) = ${onlyA}$ แล้ว ใช้สมบัติจำนวนสมาชิกของเพาเวอร์เซต $n(P(X)) = 2^{n(X)}$`,
        ],
        markScheme: [
          {
            marks: 1,
            criterionTh: 'หาจำนวนสมาชิกของ $A - B$ ได้ถูกต้อง',
            mathLatex: `n(A - B) = n(A) - n(A \\cap B) = ${nA} - ${both} = ${onlyA}`,
          },
          {
            marks: 1,
            criterionTh: 'ตั้งสูตรจำนวนสมาชิกของเพาเวอร์เซตได้ถูกต้อง',
            mathLatex: `n(P(A - B)) = 2^{n(A - B)} = 2^{${onlyA}}`,
          },
          {
            marks: 1,
            criterionTh: 'คำนวณค่าเลขยกกำลังได้ถูกต้อง',
            mathLatex: `n(P(A - B)) = ${ans}`,
          },
        ],
        workedSolutionSummaryTh: `หา $n(A - B) = ${nA} - ${both} = ${onlyA}$ ดังนั้น $n(P(A - B)) = 2^{${onlyA}} = ${ans}$`,
        examinerTipTh: 'โจทย์เพาเวอร์เซตมักหลอกให้ใช้ $n(A) - n(B)$ แทน $n(A) - n(A \\cap B)$ ควรวาดแผนภาพเวนน์กำกับเสมอ',
        relatedLabId: 'lab-sets',
        isProcedural: true,
        seed: normalizedSeed,
        generatorId: 'gen-sets-medium-power-demorgan',
      };
    }

    const onlyA = rng.int(6, 22);
    const onlyB = rng.int(6, 22);
    const both = rng.int(3, 14);
    const outside = rng.int(4, 20);
    const nA = onlyA + both;
    const nB = onlyB + both;
    const nUnion = onlyA + onlyB + both;
    const nU = nUnion + outside;

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$${outside}$` },
      [
        {
          content: `$${outside + both}$`,
          distractorNoteTh: 'ลบ $n(A \\cap B)$ ออกสองครั้งเมื่อคำนวณ $n(A \\cup B)$ ทำให้ค่าคอมพลีเมนต์เกินมา $n(A \\cap B)$',
        },
        outside >= both
          ? {
              content: `$${outside - both}$`,
              distractorNoteTh: 'ลืมลบ $n(A \\cap B)$ เมื่อคำนวณ $n(A \\cup B)$ จึงนำ $n(U) - n(A) - n(B)$ โดยตรง',
            }
          : {
              content: `$${nUnion}$`,
              distractorNoteTh: 'ค่านี้คือ $n(A \\cup B)$ ลืมนำไปลบออกจาก $n(U)$',
            },
        {
          content: `$${onlyA + onlyB}$`,
          distractorNoteTh: 'ค่านี้คือ $n(A \\triangle B)$ ไม่ใช่ $n(A\' \\cap B\')$',
        },
        {
          content: `$${nU - both}$`,
          distractorNoteTh: 'ค่านี้คือ $n((A \\cap B)\')$ ซึ่งต่างจาก $n(A\' \\cap B\') = n((A \\cup B)\')$',
        },
      ],
      (k) => ({ content: `$${outside + k + 1}$` }),
    );

    return {
      id,
      topicId: 'sets',
      subtopicId: 'sets-subsets-power',
      examTrack: 'both',
      difficulty: 'medium',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดให้เอกภพสัมพัทธ์ $U$ มีสมาชิก $n(U) = ${nU}$ และสับเซต $A, B \\subset U$ มี $n(A) = ${nA}$, $n(B) = ${nB}$ และ $n(A \\cap B) = ${both}$ จงหาค่าของ $n(A' \\cap B')$`,
      options,
      correctOptionId,
      hintsTh: [
        'ใช้กฎของเดอมอร์แกนแปลง $A\' \\cap B\'$ เป็น $(A \\cup B)\'$',
        `หา $n(A \\cup B) = ${nA} + ${nB} - ${both}$ แล้วนำไปลบออกจาก $n(U) = ${nU}$`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'ประยุกต์กฎของเดอมอร์แกนได้ถูกต้อง',
          mathLatex: "A' \\cap B' = (A \\cup B)'",
        },
        {
          marks: 1,
          criterionTh: 'คำนวณ $n(A \\cup B)$ ด้วยหลักการรวมเข้า-ตัดออกได้ถูกต้อง',
          mathLatex: `n(A \\cup B) = ${nA} + ${nB} - ${both} = ${nUnion}`,
        },
        {
          marks: 1,
          criterionTh: 'หาคอมพลีเมนต์เทียบกับเอกภพสัมพัทธ์ได้ถูกต้อง',
          mathLatex: `n(A' \\cap B') = n(U) - n(A \\cup B) = ${nU} - ${nUnion} = ${outside}`,
        },
      ],
      workedSolutionSummaryTh: `จากกฎเดอมอร์แกน $A' \\cap B' = (A \\cup B)'$ และ $n(A \\cup B) = ${nA} + ${nB} - ${both} = ${nUnion}$ จึงได้ $n(A' \\cap B') = ${nU} - ${nUnion} = ${outside}$`,
      examinerTipTh: 'จำคู่เดอมอร์แกนให้แม่น: คอมพลีเมนต์ของยูเนียนคืออินเตอร์เซกชันของคอมพลีเมนต์',
      relatedLabId: 'lab-sets',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-sets-medium-power-demorgan',
    };
  }

  // Hard: 3-set Venn / Inclusion-Exclusion OMR numeric fill-in (5 pts)
  const rA = rng.int(3, 18);
  const rB = rng.int(3, 18);
  const rC = rng.int(3, 18);
  const rAB = rng.int(2, 12);
  const rAC = rng.int(2, 12);
  const rBC = rng.int(2, 12);
  const rABC = rng.int(2, 10);
  const rOut = rng.int(2, 15);

  const nA = rA + rAB + rAC + rABC;
  const nB = rB + rAB + rBC + rABC;
  const nC = rC + rAC + rBC + rABC;
  const nAB = rAB + rABC;
  const nAC = rAC + rABC;
  const nBC = rBC + rABC;
  const nUnion = rA + rB + rC + rAB + rAC + rBC + rABC;
  const nU = nUnion + rOut;
  const variant = rng.int(0, 1);

  if (variant === 0) {
    return {
      id,
      topicId: 'sets',
      subtopicId: 'sets-venn-problems',
      examTrack: 'both',
      difficulty: 'hard',
      type: 'numeric_fill',
      points: 5,
      stemTh: `จากการสำรวจนักเรียนทั้งหมด $n(U) = ${nU}$ คน เกี่ยวกับการลงเรียนวิชาเสริม $A, B, C$ พบว่า $n(A) = ${nA}$, $n(B) = ${nB}$, $n(C) = ${nC}$, $n(A \\cap B) = ${nAB}$, $n(A \\cap C) = ${nAC}$, $n(B \\cap C) = ${nBC}$ และมีนักเรียนที่ไม่ลงเรียนทั้งสามวิชา $n((A \\cup B \\cup C)') = ${rOut}$ คน จงหาจำนวนนักเรียนที่ลงเรียนทั้งสามวิชา $n(A \\cap B \\cap C)$`,
      numericSpec: buildOmrNumericSpec(rABC),
      hintsTh: [
        `หาจำนวนสมาชิกของ $A \\cup B \\cup C$ ก่อนจาก $n(U) - n((A \\cup B \\cup C)') = ${nU} - ${rOut}$`,
        'แทนค่าลงในสูตรรวมเข้า-ตัดออก 3 เซต: $n(A \\cup B \\cup C) = n(A) + n(B) + n(C) - n(A \\cap B) - n(A \\cap C) - n(B \\cap C) + n(A \\cap B \\cap C)$',
      ],
      markScheme: [
        {
          marks: 2,
          criterionTh: 'หาจำนวนสมาชิกใน $A \\cup B \\cup C$ จากข้อมูลผู้ไม่ลงเรียนทั้งสามวิชาได้ถูกต้อง',
          mathLatex: `n(A \\cup B \\cup C) = ${nU} - ${rOut} = ${nUnion}`,
        },
        {
          marks: 2,
          criterionTh: 'ตั้งสมการรวมเข้า-ตัดออกสำหรับ 3 เซตและแทนค่าครบทุกพจน์',
          mathLatex: `${nUnion} = ${nA} + ${nB} + ${nC} - ${nAB} - ${nAC} - ${nBC} + n(A \\cap B \\cap C)`,
        },
        {
          marks: 1,
          criterionTh: 'แก้สมการหา $n(A \\cap B \\cap C)$ ได้คำตอบถูกต้อง',
          mathLatex: `n(A \\cap B \\cap C) = ${rABC}`,
        },
      ],
      workedSolutionSummaryTh: `ได้ $n(A \\cup B \\cup C) = ${nU} - ${rOut} = ${nUnion}$ จากหลักการรวมเข้า-ตัดออก 3 เซต จะได้ $n(A \\cap B \\cap C) = ${nUnion} - (${nA} + ${nB} + ${nC}) + (${nAB} + ${nAC} + ${nBC}) = ${rABC}$`,
      examinerTipTh: 'ในโจทย์ 3 เซต อย่าลืมเช็กว่าโจทย์ให้ "ไม่เลือกเลย" เพื่อนำไปลบจาก $n(U)$ ก่อนแทนสูตร',
      relatedLabId: 'lab-sets',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-sets-hard-pie3-omr',
    };
  }

  // Variant 1: TCAS68 Q29 style: find n(A - (B U C)) = rA
  return {
    id,
    topicId: 'sets',
    subtopicId: 'sets-venn-problems',
    examTrack: 'both',
    difficulty: 'hard',
    type: 'numeric_fill',
    points: 5,
    stemTh: `กำหนดให้เซตจำกัด $A, B, C$ มีความสัมพันธ์ดังนี้ $n(A) = ${nA}$, $n(A \\cap B) = ${nAB}$, $n(A \\cap C) = ${nAC}$ และ $n(A \\cap B \\cap C) = ${rABC}$ จงหาจำนวนสมาชิกที่อยู่ในเซต $A$ เพียงเซตเดียว นั่นคือ $n(A - (B \\cup C))$`,
    numericSpec: buildOmrNumericSpec(rA),
    hintsTh: [
      'สังเกตว่าบริเวณใน $A$ ที่ซ้ำกับ $B$ หรือ $C$ คือ $(A \\cap B) \\cup (A \\cap C)$',
      `ใช้ $n(A - (B \\cup C)) = n(A) - n(A \\cap B) - n(A \\cap C) + n(A \\cap B \\cap C) = ${nA} - ${nAB} - ${nAC} + ${rABC}$`,
    ],
    markScheme: [
      {
        marks: 2,
        criterionTh: 'แยกบริเวณย่อยภายในเซต $A$ ด้วยแผนภาพเวนน์หรือกฎกระจายได้ถูกต้อง',
        mathLatex: 'n(A - (B \\cup C)) = n(A) - n((A \\cap B) \\cup (A \\cap C))',
      },
      {
        marks: 2,
        criterionTh: 'แทนค่าโดยบวก $n(A \\cap B \\cap C)$ คืนหนึ่งครั้งเพื่อไม่ให้ลบซ้ำ',
        mathLatex: `n(A - (B \\cup C)) = ${nA} - ${nAB} - ${nAC} + ${rABC}`,
      },
      {
        marks: 1,
        criterionTh: 'คำนวณจำนวนสมาชิกใน $A$ เพียงอย่างเดียวได้ถูกต้อง',
        mathLatex: `n(A - (B \\cup C)) = ${rA}`,
      },
    ],
    workedSolutionSummaryTh: `จากแผนภาพเวนน์ 3 เซต พื้นที่ $A$ อย่างเดียวคือ $n(A) - n(A \\cap B) - n(A \\cap C) + n(A \\cap B \\cap C) = ${nA} - ${nAB} - ${nAC} + ${rABC} = ${rA}$`,
    examinerTipTh: 'เติมตัวเลขในแผนภาพเวนน์เริ่มจากช่องกลางสุด $n(A \\cap B \\cap C)$ ออกไปข้างนอกเสมอจะไม่พลาดการลบซ้ำ',
    relatedLabId: 'lab-sets',
    isProcedural: true,
    seed: normalizedSeed,
    generatorId: 'gen-sets-hard-pie3-omr',
  };
}

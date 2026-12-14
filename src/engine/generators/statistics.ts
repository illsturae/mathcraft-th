import type { Difficulty, ProceduralQuestion } from '../../types';
import { createSeededRng, normalizeSeed } from '../prng';
import {
  buildOmrNumericSpec,
  buildUniqueMcqOptions,
  deriveSeed,
  formatCleanNumber,
} from './helpers';

/** Authentic IPST 2560 quartile formula using position `p_r = r * (n + 1) / 4` (1-indexed). */
function ipstQuartile(sorted: readonly number[], r: 1 | 2 | 3): number {
  const n = sorted.length;
  const pos = (r * (n + 1)) / 4;
  const k = Math.floor(pos);
  const frac = pos - k;
  const lower = sorted[k - 1]!;
  if (frac === 0 || k >= n) {
    return lower;
  }
  const upper = sorted[k]!;
  return lower + frac * (upper - lower);
}

/** Legacy pre-2560 quartile position `p_r = r * n / 4` used as an authentic Thai exam trap distractor. */
function legacyQuartile(sorted: readonly number[], r: 1 | 2 | 3): number {
  const n = sorted.length;
  const pos = (r * n) / 4;
  const k = Math.max(1, Math.floor(pos));
  const frac = pos - k;
  const lower = sorted[k - 1]!;
  if (frac <= 0 || k >= n) {
    return lower;
  }
  const upper = sorted[k]!;
  return lower + frac * (upper - lower);
}

export function generateStatisticsQuestion(
  difficulty: Difficulty,
  seed: number,
): ProceduralQuestion {
  const normalizedSeed = normalizeSeed(seed);
  const rng = createSeededRng(deriveSeed('statistics', difficulty, normalizedSeed));
  const id = `proc-statistics-${difficulty}-${normalizedSeed}`;

  if (difficulty === 'easy') {
    const variant = rng.int(0, 1);

    if (variant === 0) {
      // Missing value from arithmetic mean
      const n = rng.pick([5, 6, 7] as const);
      const mean = rng.int(12, 30);
      const total = n * mean;

      let others: number[] = [];
      let missing = 0;
      for (let attempt = 0; attempt < 20; attempt += 1) {
        others = [];
        for (let i = 0; i < n - 1; i += 1) {
          others.push(Math.max(4, mean + rng.int(-7, 7)));
        }
        const sumOthers = others.reduce((acc, v) => acc + v, 0);
        const candidate = total - sumOthers;
        if (candidate >= 5 && candidate <= 45) {
          missing = candidate;
          break;
        }
      }
      if (missing === 0) {
        // Guaranteed deterministic fallback within [5, 45]
        others = Array.from({ length: n - 1 }, (_, i) => mean + (i % 2 === 0 ? 1 : -1));
        missing = total - others.reduce((acc, v) => acc + v, 0);
      }

      const sumOthers = others.reduce((acc, v) => acc + v, 0);
      const listStr = `${others.join(', ')}, k`;

      const { options, correctOptionId } = buildUniqueMcqOptions(
        rng,
        { content: `$${missing}$` },
        [
          {
            content: `$${mean}$`,
            distractorNoteTh: 'ตอบค่าเฉลี่ยโดยตรงโดยไม่ได้คูณจำนวนข้อมูล $n$',
          },
          {
            content: `$${missing + n}$`,
            distractorNoteTh: 'คำนวณผลรวมทั้งหมด $n\\bar{x}$ เกินมา $n$',
          },
          missing > mean
            ? {
                content: `$${missing - mean}$`,
                distractorNoteTh: 'ใช้จำนวนข้อมูลเป็น $n - 1$ ตัวแทนที่จะเป็น $n$ ตัวในการหาผลรวม $(n - 1)\\bar{x}$',
              }
            : {
                content: `$${missing + mean}$`,
                distractorNoteTh: 'ใช้จำนวนข้อมูลเป็น $n + 1$ ตัวแทนที่จะเป็น $n$ ตัวในการหาผลรวม $(n + 1)\\bar{x}$',
              },
          {
            content: `$${missing + 2}$`,
            distractorNoteTh: 'ตรวจสอบผลบวกของข้อมูลที่ทราบค่าอีกครั้ง',
          },
          {
            content: `$${Math.max(1, missing - 2)}$`,
            distractorNoteTh: 'ตรวจสอบการลบ $n\\bar{x} - \\sum x_i$ อีกครั้ง',
          },
        ],
        (idx) => ({ content: `$${missing + idx + 3}$` }),
      );

      return {
        id,
        topicId: 'statistics',
        subtopicId: 'stats-central-tendency',
        examTrack: 'both',
        difficulty: 'easy',
        type: 'mcq5',
        points: 3,
        stemTh: `กำหนดข้อมูลชุดหนึ่งจำนวน $${n}$ จำนวน คือ $${listStr}$ ถ้าค่าเฉลี่ยเลขคณิตของข้อมูลชุดนี้เท่ากับ $${mean}$ จงหาค่าของ $k$`,
        options,
        correctOptionId,
        hintsTh: [
          'ใช้ความสัมพันธ์ระหว่างค่าเฉลี่ยเลขคณิตกับผลรวมข้อมูล: $\\sum x_i = n\\bar{x}$',
          `หาผลรวมของทั้ง $${n}$ จำนวนคือ $${n} \\times ${mean} = ${total}$ แล้วลบด้วยผลรวมของข้อมูลที่ทราบค่า`,
        ],
        markScheme: [
          {
            marks: 1,
            criterionTh: 'ตั้งสมการผลรวมข้อมูลจากสูตรค่าเฉลี่ยเลขคณิตได้ถูกต้อง',
            mathLatex: `\\frac{${sumOthers} + k}{${n}} = ${mean}`,
          },
          {
            marks: 1,
            criterionTh: 'คำนวณผลรวมทั้งหมด $n\\bar{x}$ และผลรวมข้อมูลที่ทราบค่าได้ถูกต้อง',
            mathLatex: `${sumOthers} + k = ${n} \\times ${mean} = ${total}`,
          },
          {
            marks: 1,
            criterionTh: 'แก้สมการหาค่า $k$ ได้ถูกต้อง',
            mathLatex: `k = ${total} - ${sumOthers} = ${missing}`,
          },
        ],
        workedSolutionSummaryTh: `ผลรวมข้อมูลทั้งหมดคือ $${n} \\times ${mean} = ${total}$ และผลรวมข้อมูลที่ทราบค่าคือ $${sumOthers}$ ดังนั้น $k = ${total} - ${sumOthers} = ${missing}$`,
        examinerTipTh: 'ระวังการนับจำนวนข้อมูลให้รวมตัวแปร $k$ ด้วย (เป็น $n$ ตัว ไม่ใช่ $n - 1$ ตัว)',
        relatedLabId: 'lab-stats',
        isProcedural: true,
        seed: normalizedSeed,
        generatorId: 'gen-stats-easy-mean-median',
      };
    }

    // Variant 1: Median of unsorted odd-length dataset
    const n = rng.pick([7, 9] as const);
    const sorted: number[] = [];
    let cur = rng.int(10, 25);
    for (let i = 0; i < n; i += 1) {
      sorted.push(cur);
      cur += rng.int(1, 5);
    }
    const midIdx = (n - 1) / 2;
    const median = sorted[midIdx]!;

    const shuffled = rng.shuffle(sorted);
    // Ensure unsorted middle element differs from true median so "forgot to sort" is a genuine distinct trap
    if (shuffled[midIdx] === median) {
      const swapIdx = midIdx === 0 ? 1 : 0;
      const tmp = shuffled[midIdx]!;
      shuffled[midIdx] = shuffled[swapIdx]!;
      shuffled[swapIdx] = tmp;
    }
    const unsortedMid = shuffled[midIdx]!;

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$${median}$` },
      [
        {
          content: `$${unsortedMid}$`,
          distractorNoteTh: 'เลือกตัวตรงกลางโดยลืมเรียงลำดับข้อมูลจากน้อยไปมากก่อน',
        },
        {
          content: `$${sorted[midIdx - 1]!}$`,
          distractorNoteTh: 'ระบุตำแหน่งมัธยฐานคลาดเคลื่อนไปทางซ้าย 1 ตำแหน่ง',
        },
        {
          content: `$${sorted[midIdx + 1]!}$`,
          distractorNoteTh: 'ระบุตำแหน่งมัธยฐานคลาดเคลื่อนไปทางขวา 1 ตำแหน่ง',
        },
        {
          content: `$${median + 1}$`,
          distractorNoteTh: 'ตรวจสอบการเรียงข้อมูลจากน้อยไปมากอีกครั้ง',
        },
      ],
      (idx) => ({ content: `$${median + idx + 2}$` }),
    );

    return {
      id,
      topicId: 'statistics',
      subtopicId: 'stats-central-tendency',
      examTrack: 'both',
      difficulty: 'easy',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดข้อมูลชุดหนึ่งจำนวน $${n}$ จำนวน ดังนี้ $${shuffled.join(', ')}$ จงหามัธยฐานของข้อมูลชุดนี้`,
      options,
      correctOptionId,
      hintsTh: [
        'ขั้นตอนแรกที่ห้ามลืมคือเรียงลำดับข้อมูลจากน้อยไปมากก่อนเสมอ',
        `เมื่อมีข้อมูล $n = ${n}$ ตัว ตำแหน่งของมัธยฐานอยู่ที่ $\\frac{n + 1}{2} = \\frac{${n} + 1}{2} = ${midIdx + 1}$`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'เรียงลำดับข้อมูลจากน้อยไปมากได้ถูกต้องครบทุกจำนวน',
          mathLatex: sorted.join(',\\; '),
        },
        {
          marks: 1,
          criterionTh: 'หาตำแหน่งมัธยฐานจาก $\\frac{n + 1}{2}$ ได้ถูกต้อง',
          mathLatex: `\\frac{${n} + 1}{2} = ${midIdx + 1}`,
        },
        {
          marks: 1,
          criterionTh: 'อ่านค่าข้อมูลในตำแหน่งมัธยฐานได้ถูกต้อง',
          mathLatex: `\\text{Med} = ${median}`,
        },
      ],
      workedSolutionSummaryTh: `เรียงข้อมูลจากน้อยไปมากได้ $${sorted.join(', ')}$ ตำแหน่งมัธยฐานคือตัวที่ $${midIdx + 1}$ ซึ่งมีค่าเท่ากับ $${median}$`,
      examinerTipTh: 'ข้อสอบมักให้ข้อมูลแบบสลับลำดับเพื่อเช็กว่านักเรียนลืมเรียงข้อมูลก่อนเลือกตัวตรงกลางหรือไม่',
      relatedLabId: 'lab-stats',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-stats-easy-mean-median',
    };
  }

  if (difficulty === 'medium') {
    // Authentic IPST 2560 Quartiles: p_r = r(n+1)/4 with even steps so every interpolation is exact (.0 or .5)
    const n = rng.pick([7, 9, 10, 11] as const);
    const sorted: number[] = [];
    let cur = rng.int(8, 22);
    for (let i = 0; i < n; i += 1) {
      sorted.push(cur);
      cur += 2 * rng.int(1, 3);
    }

    const q1 = ipstQuartile(sorted, 1);
    const q2 = ipstQuartile(sorted, 2);
    const q3 = ipstQuartile(sorted, 3);
    const iqr = q3 - q1;

    const targetKind = rng.pick(['Q1', 'Q3', 'IQR'] as const);
    const ans = targetKind === 'Q1' ? q1 : targetKind === 'Q3' ? q3 : iqr;
    const ansStr = formatCleanNumber(ans);

    const legacyTrap =
      targetKind === 'Q1'
        ? legacyQuartile(sorted, 1)
        : targetKind === 'Q3'
          ? legacyQuartile(sorted, 3)
          : legacyQuartile(sorted, 3) - legacyQuartile(sorted, 1);

    const targetLabelTh =
      targetKind === 'Q1'
        ? 'ควอร์ไทล์ที่ 1 ($Q_1$)'
        : targetKind === 'Q3'
          ? 'ควอร์ไทล์ที่ 3 ($Q_3$)'
          : 'พิสัยระหว่างควอร์ไทล์ ($\\mathrm{IQR} = Q_3 - Q_1$)';

    const { options, correctOptionId } = buildUniqueMcqOptions(
      rng,
      { content: `$${ansStr}$` },
      [
        {
          content: `$${formatCleanNumber(legacyTrap)}$`,
          distractorNoteTh: 'ใช้ตำแหน่งแบบหลักสูตรเก่า $\\frac{rn}{4}$ แทนหลักสูตร สสวท. 2560 ที่ใช้ $\\frac{r(n+1)}{4}$',
        },
        {
          content: `$${formatCleanNumber(targetKind === 'IQR' ? sorted[n - 1]! - sorted[0]! : q2)}$`,
          distractorNoteTh:
            targetKind === 'IQR'
              ? 'คำนวณพิสัยทั้งหมด ($x_{\\max} - x_{\\min}$) แทนพิสัยระหว่างควอร์ไทล์ ($Q_3 - Q_1$)'
              : 'ค่านี้คือมัธยฐาน ($Q_2$) ไม่ใช่ควอร์ไทล์ที่โจทย์ถาม',
        },
        {
          content: `$${formatCleanNumber(targetKind === 'Q1' ? q3 : q3 - q2)}$`,
          distractorNoteTh: 'เลือกตำแหน่งควอร์ไทล์หรือผลต่างควอร์ไทล์ไม่ตรงตามที่โจทย์กำหนด',
        },
        {
          content: `$${formatCleanNumber(ans + 1)}$`,
          distractorNoteTh: 'ตรวจสอบการประมาณค่าเชิงเส้นระหว่างข้อมูลสองตำแหน่งติดกันอีกครั้ง',
        },
        {
          content: `$${formatCleanNumber(Math.max(0.5, ans - 1))}$`,
          distractorNoteTh: 'ตรวจสอบตำแหน่ง $\\frac{r(n+1)}{4}$ อีกครั้ง',
        },
      ],
      (idx) => ({ content: `$${formatCleanNumber(ans + idx + 2)}$` }),
    );

    const pos1 = (1 * (n + 1)) / 4;
    const pos3 = (3 * (n + 1)) / 4;

    return {
      id,
      topicId: 'statistics',
      subtopicId: 'stats-quartiles-boxplot',
      examTrack: 'both',
      difficulty: 'medium',
      type: 'mcq5',
      points: 3,
      stemTh: `กำหนดข้อมูลที่เรียงจากน้อยไปมากแล้วจำนวน $${n}$ จำนวน ดังนี้ $${sorted.join(', ')}$ จงหาค่าของ${targetLabelTh} ตามนิยามหลักสูตร สสวท. 2560`,
      options,
      correctOptionId,
      hintsTh: [
        'ตามหลักสูตร สสวท. 2560 ตำแหน่งของควอร์ไทล์ที่ $r$ คือ $\\frac{r(n + 1)}{4}$ (ไม่ใช่ $\\frac{rn}{4}$)',
        targetKind === 'Q1'
          ? `ตำแหน่งของ $Q_1$ คือ $\\frac{1(${n} + 1)}{4} = ${formatCleanNumber(pos1)}$`
          : targetKind === 'Q3'
            ? `ตำแหน่งของ $Q_3$ คือ $\\frac{3(${n} + 1)}{4} = ${formatCleanNumber(pos3)}$`
            : `หา $Q_1$ ที่ตำแหน่ง $${formatCleanNumber(pos1)}$ และ $Q_3$ ที่ตำแหน่ง $${formatCleanNumber(pos3)}$ แล้วคำนวณ $Q_3 - Q_1$`,
      ],
      markScheme: [
        {
          marks: 1,
          criterionTh: 'คำนวณตำแหน่งควอร์ไทล์ตามสูตร สสวท. 2560 $\\frac{r(n + 1)}{4}$ ได้ถูกต้อง',
          mathLatex:
            targetKind === 'Q1'
              ? `p_1 = \\frac{1(${n} + 1)}{4} = ${formatCleanNumber(pos1)}`
              : targetKind === 'Q3'
                ? `p_3 = \\frac{3(${n} + 1)}{4} = ${formatCleanNumber(pos3)}`
                : `p_1 = ${formatCleanNumber(pos1)}, \\quad p_3 = ${formatCleanNumber(pos3)}`,
        },
        {
          marks: 1,
          criterionTh: 'อ่านค่าหรือประมาณค่าเชิงเส้นของควอร์ไทล์จากข้อมูลที่เรียงแล้วได้ถูกต้อง',
          mathLatex: `Q_1 = ${formatCleanNumber(q1)}, \\quad Q_3 = ${formatCleanNumber(q3)}`,
        },
        {
          marks: 1,
          criterionTh: 'สรุปคำตอบที่โจทย์ต้องการได้ถูกต้อง',
          mathLatex:
            targetKind === 'Q1'
              ? `Q_1 = ${ansStr}`
              : targetKind === 'Q3'
                ? `Q_3 = ${ansStr}`
                : `\\mathrm{IQR} = ${formatCleanNumber(q3)} - ${formatCleanNumber(q1)} = ${ansStr}`,
        },
      ],
      workedSolutionSummaryTh: `จากสูตรตำแหน่ง สสวท. 2560 $p_r = \\frac{r(${n} + 1)}{4}$ ได้ $Q_1 = ${formatCleanNumber(q1)}$ และ $Q_3 = ${formatCleanNumber(q3)}$ ดังนั้นคำตอบคือ $${ansStr}$`,
      examinerTipTh: 'ข้อสอบ A-Level สสวท. 2560 ยึดตำแหน่ง $Q_r$ ที่ $\\frac{r(n+1)}{4}$ เสมอ และหากตำแหน่งเป็นทศนิยมให้เทียบบัญญัติไตรยางศ์ระหว่างตัวติดกัน',
      relatedLabId: 'lab-stats',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-stats-medium-ipst-quartiles',
    };
  }

  // Hard: OMR numeric fill-in (5 pts)
  const variant = rng.int(0, 1);

  if (variant === 0) {
    // 2-subject Z-score equivalence
    const zHalf = rng.pick([-3, -2, -1, 1, 2, 3, 4] as const);
    const z = zHalf / 2;
    const sigma1 = rng.pick([4, 6, 8, 10] as const);
    const sigma2 = rng.pick([4, 6, 8, 10] as const);
    const mu1 = rng.int(50, 75);
    let mu2 = rng.int(45, 70);
    if (mu1 === mu2 && sigma1 === sigma2) {
      mu2 = mu1 >= 65 ? mu1 - 5 : mu1 + 5;
    }

    const x1 = mu1 + z * sigma1;
    const x2 = mu2 + z * sigma2;
    const zStr = formatCleanNumber(z);

    return {
      id,
      topicId: 'statistics',
      subtopicId: 'normal-distribution-z',
      examTrack: 'both',
      difficulty: 'hard',
      type: 'numeric_fill',
      points: 5,
      stemTh: `การสอบวิชาคณิตศาสตร์มีค่าเฉลี่ย $\\mu_1 = ${mu1}$ และส่วนเบี่ยงเบนมาตรฐาน $\\sigma_1 = ${sigma1}$ ส่วนวิชาภาษาอังกฤษมีค่าเฉลี่ย $\\mu_2 = ${mu2}$ และส่วนเบี่ยงเบนมาตรฐาน $\\sigma_2 = ${sigma2}$ ถ้านักเรียนคนหนึ่งสอบวิชาคณิตศาสตร์ได้ $${x1}$ คะแนน และได้ค่ามาตรฐาน ($z$-score) ของทั้งสองวิชาเท่ากัน จงหาคะแนนสอบวิชาภาษาอังกฤษของนักเรียนคนนี้`,
      numericSpec: buildOmrNumericSpec(x2),
      hintsTh: [
        'หาค่ามาตรฐานจากวิชาคณิตศาสตร์ก่อนด้วยสูตร $z = \\frac{x_1 - \\mu_1}{\\sigma_1}$',
        `เมื่อได้ค่า $z = ${zStr}$ แล้ว แทนลงในสูตร $x_2 = \\mu_2 + z\\sigma_2$`,
      ],
      markScheme: [
        {
          marks: 2,
          criterionTh: 'คำนวณค่ามาตรฐาน $z$ ของวิชาคณิตศาสตร์ได้ถูกต้อง',
          mathLatex: `z = \\frac{${x1} - ${mu1}}{${sigma1}} = ${zStr}`,
        },
        {
          marks: 2,
          criterionTh: 'ตั้งสมการเทียบค่ามาตรฐานของวิชาภาษาอังกฤษได้ถูกต้อง',
          mathLatex: `\\frac{x_2 - ${mu2}}{${sigma2}} = ${zStr} \\implies x_2 = ${mu2} + (${zStr})(${sigma2})`,
        },
        {
          marks: 1,
          criterionTh: 'คำนวณคะแนนสอบวิชาภาษาอังกฤษได้ถูกต้อง',
          mathLatex: `x_2 = ${x2}`,
        },
      ],
      workedSolutionSummaryTh: `หาค่ามาตรฐาน $z = \\frac{${x1} - ${mu1}}{${sigma1}} = ${zStr}$ จากนั้นหาคะแนนวิชาภาษาอังกฤษ $x_2 = ${mu2} + (${zStr})(${sigma2}) = ${x2}$ คะแนน`,
      examinerTipTh: 'ค่ามาตรฐาน $z$ ใช้เปรียบเทียบตำแหน่งสัมพัทธ์ข้ามรายวิชาได้โดยตรงแม้จะมีค่าเฉลี่ยและส่วนเบี่ยงเบนมาตรฐานต่างกัน',
      relatedLabId: 'lab-stats',
      isProcedural: true,
      seed: normalizedSeed,
      generatorId: 'gen-stats-hard-zscore-linear-omr',
    };
  }

  // Variant 1: Linear transformation y_i = a x_i + b -> find ybar + sy
  const xbar = rng.int(10, 40);
  const sx = rng.int(2, 10);
  const a = rng.pick([2, 3, 4, 5] as const);
  const b = rng.int(5, 30);
  const ybar = a * xbar + b;
  const sy = a * sx;
  const ans = ybar + sy;

  return {
    id,
    topicId: 'statistics',
    subtopicId: 'normal-distribution-z',
    examTrack: 'both',
    difficulty: 'hard',
    type: 'numeric_fill',
    points: 5,
    stemTh: `กำหนดข้อมูลชุด $x_1, x_2, \\dots, x_n$ มีค่าเฉลี่ยเลขคณิต $\\bar{x} = ${xbar}$ และส่วนเบี่ยงเบนมาตรฐาน $s_x = ${sx}$ ถ้ากำหนดข้อมูลชุดใหม่ $y_i = ${a}x_i + ${b}$ สำหรับทุก $i = 1, 2, \\dots, n$ จงหาค่าของ $\\bar{y} + s_y$`,
    numericSpec: buildOmrNumericSpec(ans),
    hintsTh: [
      'การแปลงเชิงเส้น $y_i = ax_i + b$ ส่งผลต่อค่าเฉลี่ยเป็น $\\bar{y} = a\\bar{x} + b$',
      'ส่วนการวัดการกระจายไม่เปลี่ยนแปลงจากการบวกค่าคงที่ $b$: $s_y = |a|s_x$ (ห้ามบวก $+b$ เข้าไปในส่วนเบี่ยงเบนมาตรฐาน!)',
    ],
    markScheme: [
      {
        marks: 2,
        criterionTh: 'คำนวณค่าเฉลี่ยเลขคณิตชุดใหม่ $\\bar{y} = a\\bar{x} + b$ ได้ถูกต้อง',
        mathLatex: `\\bar{y} = ${a}(${xbar}) + ${b} = ${ybar}`,
      },
      {
        marks: 2,
        criterionTh: 'คำนวณส่วนเบี่ยงเบนมาตรฐานชุดใหม่ $s_y = |a|s_x$ โดยไม่บวกค่าคงที่ $b$',
        mathLatex: `s_y = |${a}|(${sx}) = ${sy}`,
      },
      {
        marks: 1,
        criterionTh: 'หาผลบวก $\\bar{y} + s_y$ ได้ถูกต้อง',
        mathLatex: `\\bar{y} + s_y = ${ybar} + ${sy} = ${ans}`,
      },
    ],
    workedSolutionSummaryTh: `จากสมบัติการแปลงเชิงเส้น ได้ $\\bar{y} = ${a}(${xbar}) + ${b} = ${ybar}$ และ $s_y = ${a}(${sx}) = ${sy}$ ดังนั้น $\\bar{y} + s_y = ${ybar} + ${sy} = ${ans}$`,
    examinerTipTh: 'กับดักยอดฮิตใน A-Level คือการเผลอบวก $+b$ เข้ากับส่วนเบี่ยงเบนมาตรฐาน จำไว้ว่าการเลื่อนข้อมูลทุกตัวขึ้นลงเท่ากันไม่ทำให้การกระจายเปลี่ยน',
    relatedLabId: 'lab-stats',
    isProcedural: true,
    seed: normalizedSeed,
    generatorId: 'gen-stats-hard-zscore-linear-omr',
  };
}

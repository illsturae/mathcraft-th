import type { FormulaCard } from '../../types';
import { SETS_NOTES } from './notes/sets';
import { FUNCTIONS_QUADRATIC_NOTES } from './notes/functionsQuadratic';
import { TRIG_NOTES } from './notes/trig';
import { CONICS_NOTES } from './notes/conics';
import { STATISTICS_NOTES } from './notes/statistics';
import { CALCULUS_NOTES } from './notes/calculus';

/** Supplemental high-frequency A-Level formulas rounding out the Printable Formula Cheat Sheet. */
const SUPPLEMENTAL_FORMULAS: readonly FormulaCard[] = [
  {
    id: 'sets-min-max-inter',
    topicId: 'sets',
    subtopicId: 'sets-cardinality-problems',
    examTrack: 'both',
    titleTh: 'ขอบเขตค่าต่ำสุด-สูงสุดของ $n(A \\cap B)$',
    latex: '\\begin{gathered} \\max\\{0,\\; n(A)+n(B)-n(\\mathcal{U})\\} \\\\[4pt] \\le n(A \\cap B) \\le \\min\\{n(A), n(B)\\} \\end{gathered}',
    variablesTh: [
      '$n(\\mathcal{U})$ คือจำนวนสมาชิกในเอกภพสัมพัทธ์',
      'ใช้แก้โจทย์ถาม "อย่างน้อยที่สุด / มากที่สุดกี่คน"',
    ],
    relatedLabId: 'lab-sets',
    relatedLabPresetId: 'tcas68-q29',
    keywords: ['เซต', 'ค่าสูงสุด', 'ค่าต่ำสุด', 'intersection'],
  },
  {
    id: 'quad-always-positive',
    topicId: 'functions-quadratic',
    subtopicId: 'quadratic-discriminant-roots',
    examTrack: 'both',
    titleTh: 'เงื่อนไขพหุนามกำลังสองเป็นบวกเสมอทุกจำนวนจริง $x$',
    latex: '\\begin{gathered} ax^2 + bx + c > 0\\;(\\forall x \\in \\mathbb{R}) \\\\[4pt] \\iff a > 0 \\text{ และ } b^2 - 4ac < 0 \\end{gathered}',
    variablesTh: [
      'กราฟหงายขึ้น ($a > 0$) และไม่ตัดแกน $x$ ($\\Delta < 0$)',
      'หาก $a$ เป็นตัวแปรพารามิเตอร์ ต้องตรวจสอบกรณี $a = 0$ แยกเสมอ',
    ],
    relatedLabId: 'lab-quadratic',
    relatedLabPresetId: 'no-real-roots',
    keywords: ['อสมการกำลังสอง', 'เป็นบวกเสมอ', 'ดิสคริมิแนนต์', 'quadratic'],
  },
  {
    id: 'trig-sum-diff',
    topicId: 'trig',
    subtopicId: 'trig-identities-equations',
    examTrack: 'math1',
    titleTh: 'สูตรผลบวกและผลต่างของมุม (Sum & Difference)',
    latex: '\\sin(A \\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B,\\qquad \\cos(A \\pm B) = \\cos A\\cos B \\mp \\sin A\\sin B',
    variablesTh: [
      'สูตร $\\sin$ มีเครื่องหมายตรงตามวงเล็บ ส่วนสูตร $\\cos$ มีเครื่องหมายตรงข้าม',
    ],
    relatedLabId: 'lab-trig',
    relatedLabPresetId: 'q1-30',
    keywords: ['ผลบวกมุม', 'ผลต่างมุม', 'ตรีโกณ', 'sum difference'],
  },
  {
    id: 'conics-circle-general',
    topicId: 'conics',
    subtopicId: 'analytic-line-circle',
    examTrack: 'math1',
    titleTh: 'จุดศูนย์กลางและรัศมีวงกลมจากรูปทั่วไป',
    latex: '\\begin{gathered} x^2 + y^2 + Dx + Ey + F = 0 \\\\[4pt] (h, k) = \\left(-\\frac{D}{2}, -\\frac{E}{2}\\right) \\\\[4pt] r = \\frac{1}{2}\\sqrt{D^2 + E^2 - 4F} \\end{gathered}',
    variablesTh: [
      'ใช้ได้เมื่อสัมประสิทธิ์หน้า $x^2$ และ $y^2$ เท่ากับ $1$ เท่านั้น',
    ],
    conditionTh: '$D^2 + E^2 - 4F > 0$',
    relatedLabId: 'lab-conics',
    relatedLabPresetId: 'ellipse-circle',
    keywords: ['วงกลม', 'รัศมี', 'จุดศูนย์กลาง', 'circle'],
  },
  {
    id: 'stats-combined-mean',
    topicId: 'statistics',
    subtopicId: 'stats-central-spread',
    examTrack: 'both',
    titleTh: 'สูตรค่าเฉลี่ยเลขคณิตรวมของข้อมูลหลายกลุ่ม',
    latex: '\\bar{x}_{\\text{รวม}} = \\frac{n_1\\bar{x}_1 + n_2\\bar{x}_2 + \\dots + n_k\\bar{x}_k}{n_1 + n_2 + \\dots + n_k}',
    variablesTh: [
      '$n_i$ และ $\\bar{x}_i$ คือจำนวนข้อมูลและค่าเฉลี่ยของกลุ่มที่ $i$',
    ],
    relatedLabId: 'lab-stats',
    relatedLabPresetId: 'balanced',
    keywords: ['ค่าเฉลี่ยรวม', 'สถิติ', 'combined mean'],
  },
  {
    id: 'calc-product-quotient-chain',
    topicId: 'calculus',
    subtopicId: 'derivatives-tangent',
    examTrack: 'math1',
    titleTh: 'กฎผลคูณ กฎผลหาร และกฎลูกโซ่ (Chain Rule)',
    latex: '(uv)\' = u\'v + uv\',\\qquad \\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2},\\qquad \\frac{d}{dx}f(g(x)) = f\'(g(x))\\cdot g\'(x)',
    variablesTh: [
      '$u, v$ เป็นฟังก์ชันที่หาอนุพันธ์ได้ และ $v(x) \\neq 0$ ในกฎผลหาร',
    ],
    relatedLabId: 'lab-calculus',
    relatedLabPresetId: 'critical-point',
    keywords: ['ดิฟ', 'อนุพันธ์', 'กฎลูกโซ่', 'กฎผลคูณ', 'กฎผลหาร', 'chain rule', 'derivative'],
  },
];

const TOPIC_SORT_ORDER: Record<FormulaCard['topicId'], number> = {
  sets: 1,
  'functions-quadratic': 2,
  trig: 3,
  conics: 4,
  statistics: 5,
  calculus: 6,
};

const NOTE_FORMULAS: FormulaCard[] = [
  ...SETS_NOTES,
  ...FUNCTIONS_QUADRATIC_NOTES,
  ...TRIG_NOTES,
  ...CONICS_NOTES,
  ...STATISTICS_NOTES,
  ...CALCULUS_NOTES,
].flatMap((note) => note.formulaCards);

/** Complete consolidated A-Level Formula Cheat Sheet (25 curated KaTeX formula cards, grouped by chapter). */
export const ALL_FORMULAS: readonly FormulaCard[] = [...NOTE_FORMULAS, ...SUPPLEMENTAL_FORMULAS].sort(
  (a, b) => TOPIC_SORT_ORDER[a.topicId] - TOPIC_SORT_ORDER[b.topicId],
);

import type { ExamTrackFilter, ExamTrackId, Topic, TopicId } from '../../types';

/** All 6 flagship zero-stub chapters aligned with IPST B.E. 2560 & TCAS A-Level blueprints. */
export const TOPICS: readonly Topic[] = [
  {
    id: 'sets',
    strandId: 'number-algebra',
    order: 1,
    titleTh: 'เซต (Sets)',
    titleEn: 'Sets & Venn Diagrams',
    gradeLevel: 'ม.4',
    examTrack: 'both',
    aLevelWeightText: 'ออกสอบสม่ำเสมอ 1–2 ข้อ (บทเก็บคะแนนทั้งคณิต 1 & 2)',
    aLevelAvgQuestions: 2,
    isHighRoi: true,
    descriptionTh:
      'พื้นฐานการดำเนินการของเซต สับเซต พาวเวอร์เซต แผนภาพเวนน์ กฎเดอมอร์แกน และโจทย์จำนวนสมาชิกด้วยหลักการรวมเข้า-ตัดออก',
    featuredLabId: 'lab-sets',
    subtopicIds: ['sets-operations', 'sets-venn-demorgan', 'sets-cardinality-problems'],
  },
  {
    id: 'functions-quadratic',
    strandId: 'number-algebra',
    order: 2,
    titleTh: 'ความสัมพันธ์และฟังก์ชันกำลังสอง',
    titleEn: 'Relations & Quadratic Functions',
    gradeLevel: 'ม.4',
    examTrack: 'both',
    aLevelWeightText: 'ออกสอบบ่อย 2–3 ข้อ (เชื่อมโยงกราฟและอสมการ)',
    aLevelAvgQuestions: 3,
    isHighRoi: true,
    descriptionTh:
      'จัดรูปมาตรฐานและรูปจุดยอดของพาราโบลา วิเคราะห์ดิสคริมิแนนต์ รากของสมการ โดเมน-เรนจ์ และโจทย์ประยุกต์ค่าสูงสุด-ต่ำสุด',
    featuredLabId: 'lab-quadratic',
    subtopicIds: [
      'quadratic-vertex-form',
      'quadratic-discriminant-roots',
      'quadratic-domain-range-apps',
    ],
  },
  {
    id: 'trig',
    strandId: 'number-algebra',
    order: 3,
    titleTh: 'ฟังก์ชันตรีโกณมิติ',
    titleEn: 'Trigonometric Functions',
    gradeLevel: 'ม.5',
    examTrack: 'math1',
    aLevelWeightText: 'ออกสอบ 2–3 ข้อใน A-Level คณิต 1 (เน้นเอกลักษณ์และสมการ)',
    aLevelAvgQuestions: 3,
    isHighRoi: false,
    descriptionTh:
      'วงกลมหนึ่งหน่วย มุมเรเดียนและกฎ ASTC เอกลักษณ์ผลบวก-ผลต่างและมุมสองเท่า สมการตรีโกณมิติ กราฟคลื่น และกฎของไซน์-โคไซน์',
    featuredLabId: 'lab-trig',
    subtopicIds: [
      'unit-circle-trig',
      'trig-identities-equations',
      'trig-graphs-sine-cosine-laws',
    ],
  },
  {
    id: 'conics',
    strandId: 'geometry-measurement',
    order: 4,
    titleTh: 'เรขาคณิตวิเคราะห์และภาคตัดกรวย',
    titleEn: 'Analytic Geometry & Conic Sections',
    gradeLevel: 'ม.4',
    examTrack: 'math1',
    aLevelWeightText: 'ออกสอบ 2–3 ข้อใน A-Level คณิต 1 (เน้นวงรีและไฮเพอร์โบลา)',
    aLevelAvgQuestions: 3,
    isHighRoi: false,
    descriptionTh:
      'ระยะห่างระหว่างจุดกับเส้นตรง สมการวงกลม วงรี ($a \\ge b$) ไฮเพอร์โบลาและเส้นกำกับ พาราโบลา ($4c$) และสมบัติโฟกัส',
    featuredLabId: 'lab-conics',
    subtopicIds: ['analytic-line-circle', 'ellipse-hyperbola', 'conic-parabola-focal'],
  },
  {
    id: 'statistics',
    strandId: 'statistics-probability',
    order: 5,
    titleTh: 'สถิติและการแจกแจงปกติมาตรฐาน',
    titleEn: 'Statistics & Standard Normal Distribution',
    gradeLevel: 'ม.6',
    examTrack: 'both',
    aLevelWeightText: 'ออกสอบหนัก 3–5 ข้อ (บททำคะแนนหลักทั้งคณิต 1 & 2)',
    aLevelAvgQuestions: 4,
    isHighRoi: true,
    descriptionTh:
      'ค่ากลางและการวัดการกระจาย ($\\sigma$ เทียบ $s$) ควอร์ไทล์แบบ สสวท. 2560 แผนภาพกล่อง ค่านอกเกณฑ์ $1.5\\cdot\\text{IQR}$ และตารางค่ามาตรฐาน $Z$',
    featuredLabId: 'lab-stats',
    subtopicIds: [
      'stats-central-spread',
      'stats-quartiles-boxplot-outliers',
      'normal-distribution-z',
    ],
  },
  {
    id: 'calculus',
    strandId: 'calculus',
    order: 6,
    titleTh: 'แคลคูลัสเบื้องต้น',
    titleEn: 'Introductory Calculus',
    gradeLevel: 'ม.6',
    examTrack: 'math1',
    aLevelWeightText: 'ออกสอบ 2–4 ข้อใน A-Level คณิต 1 (รูปแบบสูตรชัดเจน เก็บคะแนนได้ดี)',
    aLevelAvgQuestions: 3,
    isHighRoi: true,
    descriptionTh:
      'ลิมิตและความต่อเนื่อง การหาอนุพันธ์และความชันเส้นสัมผัส ค่าสูงสุด-ต่ำสุดสัมพัทธ์ และปริพันธ์จำกัดเขตกับพื้นที่ปิดล้อม',
    featuredLabId: 'lab-calculus',
    subtopicIds: [
      'calculus-limits-continuity',
      'derivatives-tangent',
      'definite-integrals-area',
    ],
  },
] as const;

export function matchesExamTrack(itemTrack: ExamTrackFilter, activeTrack: ExamTrackId): boolean {
  if (itemTrack === 'both') return true;
  if (activeTrack === 'a-level-math1') return itemTrack === 'math1';
  return itemTrack === 'math2';
}

export function getTopicsForTrack(activeTrack: ExamTrackId): Topic[] {
  return TOPICS.filter((topic) => matchesExamTrack(topic.examTrack, activeTrack));
}

export function getTopicById(topicId: string): Topic | undefined {
  return TOPICS.find((topic) => topic.id === (topicId as TopicId));
}

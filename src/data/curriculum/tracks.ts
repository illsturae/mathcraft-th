import type { ExamTrack, ExamTrackId, Strand, StrandId } from '../../types';

/** Official TCAS A-Level Math 1 (รหัส 61) & Math 2 (รหัส 62) exam track blueprints. */
export const EXAM_TRACKS: readonly ExamTrack[] = [
  {
    id: 'a-level-math1',
    code: '61',
    shortTitleTh: 'A-Level คณิต 1 (61)',
    titleTh: 'คณิตศาสตร์ประยุกต์ 1 (รหัส 61)',
    titleEn: 'A-Level Applied Mathematics 1 (Code 61)',
    curriculumBasisTh: 'หลักสูตร สสวท. พ.ศ. 2560 (พื้นฐาน + เพิ่มเติม ม.4–ม.6)',
    descriptionTh:
      'ครอบคลุมครบทั้ง 4 สาระตามโครงสร้างข้อสอบ MyTCAS ได้แก่ จำนวนและพีชคณิต การวัดและเรขาคณิต สถิติและความน่าจะเป็น และแคลคูลัส เหมาะสำหรับสายวิทย์-คณิต วิศวกรรมศาสตร์ แพทยศาสตร์ และวิทยาศาสตร์',
    durationMin: 90,
    totalQuestions: 30,
    maxScore: 100,
    mcqCount: 25,
    mcqPointsPerQuestion: 3,
    numericCount: 5,
    numericPointsPerQuestion: 5,
    strandIds: ['number-algebra', 'geometry-measurement', 'statistics-probability', 'calculus'],
    topicIds: ['sets', 'functions-quadratic', 'trig', 'conics', 'statistics', 'calculus'],
  },
  {
    id: 'a-level-math2',
    code: '62',
    shortTitleTh: 'A-Level คณิต 2 (62)',
    titleTh: 'คณิตศาสตร์ประยุกต์ 2 (รหัส 62)',
    titleEn: 'A-Level Applied Mathematics 2 (Code 62)',
    curriculumBasisTh: 'หลักสูตร สสวท. พ.ศ. 2560 (คณิตศาสตร์พื้นฐาน ม.4–ม.6)',
    descriptionTh:
      'เน้นสาระคณิตศาสตร์พื้นฐานที่ใช้ในข้อสอบ A-Level คณิตศาสตร์ประยุกต์ 2 ครบทั้ง 2 สาระหลัก (จำนวนและพีชคณิต และสถิติและความน่าจะเป็น) เหมาะสำหรับสายศิลป์-คำนวณ บริหารธุรกิจ บัญชี และเศรษฐศาสตร์',
    durationMin: 90,
    totalQuestions: 30,
    maxScore: 100,
    mcqCount: 25,
    mcqPointsPerQuestion: 3,
    numericCount: 5,
    numericPointsPerQuestion: 5,
    strandIds: ['number-algebra', 'statistics-probability'],
    topicIds: ['sets', 'functions-quadratic', 'statistics'],
  },
] as const;

/** Official MyTCAS / IPST 2560 4-strand taxonomy organizing the 6 flagship chapters. */
export const STRANDS: readonly Strand[] = [
  {
    id: 'number-algebra',
    order: 1,
    titleTh: 'สาระจำนวนและพีชคณิต',
    shortTitleTh: 'จำนวนและพีชคณิต',
    titleEn: 'Number & Algebra',
    examTrack: 'both',
    aLevelMath1WeightTh: '15–17 ข้อ',
    aLevelMath2WeightTh: '14–16 ข้อ',
    topicIds: ['sets', 'functions-quadratic', 'trig'],
  },
  {
    id: 'geometry-measurement',
    order: 2,
    titleTh: 'สาระการวัดและเรขาคณิต',
    shortTitleTh: 'การวัดและเรขาคณิต',
    titleEn: 'Measurement & Geometry',
    examTrack: 'math1',
    aLevelMath1WeightTh: '5–7 ข้อ',
    topicIds: ['conics'],
  },
  {
    id: 'statistics-probability',
    order: 3,
    titleTh: 'สาระสถิติและความน่าจะเป็น',
    shortTitleTh: 'สถิติและความน่าจะเป็น',
    titleEn: 'Statistics & Probability',
    examTrack: 'both',
    aLevelMath1WeightTh: '6–8 ข้อ',
    aLevelMath2WeightTh: '14–16 ข้อ',
    topicIds: ['statistics'],
  },
  {
    id: 'calculus',
    order: 4,
    titleTh: 'สาระแคลคูลัส',
    shortTitleTh: 'แคลคูลัส',
    titleEn: 'Calculus',
    examTrack: 'math1',
    aLevelMath1WeightTh: '2–4 ข้อ',
    topicIds: ['calculus'],
  },
] as const;

export function getExamTrackById(trackId: ExamTrackId): ExamTrack {
  return EXAM_TRACKS.find((t) => t.id === trackId) ?? EXAM_TRACKS[0];
}

export function getStrandById(strandId: StrandId): Strand | undefined {
  return STRANDS.find((s) => s.id === strandId);
}

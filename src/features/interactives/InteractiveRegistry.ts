import type { ComponentType } from 'react';
import type { InteractiveLabProps, LabDefinition, LabId, TopicId } from '../../types';
import { LAB_PRESETS_BY_ID } from './labs/labMath';
import { QuadraticLab } from './labs/QuadraticLab';
import { TrigLab } from './labs/TrigLab';
import { CalculusLab } from './labs/CalculusLab';
import { SetsVennLab } from './labs/SetsVennLab';
import { ConicsLab } from './labs/ConicsLab';
import { StatsNormalLab } from './labs/StatsNormalLab';

/**
 * Authoritative catalog of all 6 flagship SVG mathematical labs,
 * ordered to match `PROJECT.md` curriculum taxonomy.
 */
export const LAB_CATALOG: LabDefinition[] = [
  {
    id: 'lab-sets',
    slug: 'sets',
    topicId: 'sets',
    examTrack: 'both',
    gradeLevel: 'ม.4',
    titleTh: 'ห้องทดลองเซตและแผนภาพเวนน์',
    titleEn: 'Interactive Venn Diagram & Set Operations',
    shortDescriptionTh:
      'พิมพ์นิพจน์เซตหรือคลิกแรเงาแต่ละบริเวณย่อยในแผนภาพเวนน์ 2–3 เซต พร้อมตรวจกฎเดอมอร์แกนและสูตรการนับ',
    highlightsTh: [
      'รองรับแผนภาพเวนน์ 2 เซต (4 บริเวณ) และ 3 เซต (8 บริเวณ) คลิกแรเงาได้ทุกช่อง',
      'ตัวแปลงนิพจน์เซตแบบเรียลไทม์ (∪, ∩, -, ′, △) พร้อมตรวจสอบกฎเดอมอร์แกน',
      'แก้ไขจำนวนสมาชิกและตรวจสูตร Inclusion-Exclusion รวมถึงโจทย์ TCAS68 ข้อ 29',
    ],
    presets: LAB_PRESETS_BY_ID['lab-sets'],
    keywords: [
      'เซต',
      'เวนน์',
      'แผนภาพเวนน์',
      'เดอมอร์แกน',
      'ยูเนียน',
      'อินเตอร์เซกชัน',
      'คอมพลีเมนต์',
      'venn',
      'sets',
      'demorgan',
      'inclusion-exclusion',
    ],
  },
  {
    id: 'lab-quadratic',
    slug: 'quadratic',
    topicId: 'functions-quadratic',
    examTrack: 'both',
    gradeLevel: 'ม.4',
    titleTh: 'ห้องทดลองฟังก์ชันกำลังสองและพาราโบลา',
    titleEn: 'Quadratic & Parabola Explorer',
    shortDescriptionTh:
      'ปรับค่าสัมประสิทธิ์และลากจุดยอดพาราโบลาบนกราฟเพื่อเห็นความเชื่อมโยงระหว่างรูปแบบมาตรฐาน รูปจุดยอด ดิสคริมิแนนต์ และรากสมการ',
    highlightsTh: [
      'สลับและซิงก์รูปแบบมาตรฐาน ax² + bx + c กับรูปแบบจุดยอด a(x - h)² + k ทันที',
      'ลากจุดยอดบนกราฟพร้อมแกนสมมาตร จุดตัดแกน x และจุดสำรวจพิกัด f(x)',
      'วิเคราะห์ดิสคริมิแนนต์ Δ รากจริง รากเชิงซ้อน และกรณีลดรูป a = 0',
    ],
    presets: LAB_PRESETS_BY_ID['lab-quadratic'],
    keywords: [
      'ฟังก์ชันกำลังสอง',
      'พาราโบลา',
      'จุดยอด',
      'ดิสคริมิแนนต์',
      'สมการกำลังสอง',
      'quadratic',
      'parabola',
      'vertex',
      'discriminant',
    ],
  },
  {
    id: 'lab-trig',
    slug: 'trig',
    topicId: 'trig',
    examTrack: 'math1',
    gradeLevel: 'ม.5',
    titleTh: 'ห้องทดลองวงกลมหนึ่งหน่วยและกราฟตรีโกณมิติ',
    titleEn: 'Unit Circle & Synchronized Trig Wave Lab',
    shortDescriptionTh:
      'หมุนจุดบนวงกลมหนึ่งหน่วยเชื่อมโยงกับกราฟคลื่น sin, cos, tan พร้อมค่ามุมพิเศษแบบรากแม่นตรงและเส้นกำกับ tan',
    highlightsTh: [
      'หมุนจุดบนวงกลมหนึ่งหน่วยพร้อมแถบมุมพิเศษ สสวท. ครบทั้ง 17 มุม (0°–360°)',
      'แสดงค่าแม่นตรงในรูปเศษส่วนและราก (√2/2, √3/2) ควบคู่ทศนิยมและกฎ ASTC',
      'แสดงเส้นกำกับแนวตั้งของ tan θ ที่ ±90°, ±270° และเอกลักษณ์ sin²θ + cos²θ = 1',
    ],
    presets: LAB_PRESETS_BY_ID['lab-trig'],
    keywords: [
      'ตรีโกณมิติ',
      'วงกลมหนึ่งหน่วย',
      'ไซน์',
      'โคไซน์',
      'แทน',
      'เรเดียน',
      'เส้นกำกับ',
      'trig',
      'trigonometry',
      'unit circle',
      'sin',
      'cos',
      'tan',
      'asymptote',
    ],
  },
  {
    id: 'lab-conics',
    slug: 'conics',
    topicId: 'conics',
    examTrack: 'math1',
    gradeLevel: 'ม.4',
    titleTh: 'ห้องทดลองเรขาคณิตวิเคราะห์และภาคตัดกรวย',
    titleEn: 'Analytic Geometry & Conic Sections Lab',
    shortDescriptionTh:
      'สำรวจวงกลม วงรี ไฮเพอร์โบลา พาราโบลา (4c) และระยะทางจากจุดถึงเส้นตรง พร้อมตรวจสอบสมบัติโฟกัสแบบโต้ตอบ',
    highlightsTh: [
      'ครบทั้ง 5 โหมด: วงกลม วงรี ไฮเพอร์โบลา พาราโบลา (4c) และระยะจุดถึงเส้นตรง',
      'ยึดข้อตกลง สสวท. 2560 (วงรี a ≥ b, ไฮเพอร์โบลา 2 กิ่งพร้อมเส้นกำกับ)',
      'ลากจุด P บนเส้นโค้งเพื่อพิสูจน์ PF₁ + PF₂ = 2a และ |PF₁ - PF₂| = 2a สดๆ',
    ],
    presets: LAB_PRESETS_BY_ID['lab-conics'],
    keywords: [
      'ภาคตัดกรวย',
      'เรขาคณิตวิเคราะห์',
      'วงกลม',
      'วงรี',
      'ไฮเพอร์โบลา',
      'พาราโบลา',
      'โฟกัส',
      'ไดเรกตริกซ์',
      'เส้นกำกับ',
      'ระยะจุดถึงเส้นตรง',
      'conics',
      'ellipse',
      'hyperbola',
      'parabola',
      'asymptote',
    ],
  },
  {
    id: 'lab-stats',
    slug: 'stats',
    topicId: 'statistics',
    examTrack: 'both',
    gradeLevel: 'ม.6',
    titleTh: 'ห้องทดลองสถิติ แผนภาพกล่อง และโค้งปกติมาตรฐาน',
    titleEn: 'IPST 2560 Statistics, Box Plot & Normal Z-Curve Lab',
    shortDescriptionTh:
      'วิเคราะห์ชุดข้อมูล แผนภาพกล่อง ค่านอกเกณฑ์ 1.5·IQR และคำนวณพื้นที่ใต้โค้งปกติเทียบตาราง สสวท. 2560',
    highlightsTh: [
      'คำนวณค่าเฉลี่ย มัธยฐาน ฐานนิยม สสวท., σ vs s (n-1), ควอร์ไทล์ และค่านอกเกณฑ์',
      'วาดแผนภาพกล่อง (Box-and-Whisker Plot) พร้อมรั้วค่านอกเกณฑ์อัตโนมัติ',
      'โค้งปกติมาตรฐานคำนวณ Φ(z) แม่นยำ < 10⁻⁷ เทียบตาราง สสวท. 2560 กับตารางเก่า',
    ],
    presets: LAB_PRESETS_BY_ID['lab-stats'],
    keywords: [
      'สถิติ',
      'แผนภาพกล่อง',
      'ค่านอกเกณฑ์',
      'ควอร์ไทล์',
      'โค้งปกติ',
      'ค่ามาตรฐาน',
      'z-score',
      'normal',
      'statistics',
      'boxplot',
      'outlier',
      'iqr',
      'z',
    ],
  },
  {
    id: 'lab-calculus',
    slug: 'calculus',
    topicId: 'calculus',
    examTrack: 'math1',
    gradeLevel: 'ม.6',
    titleTh: 'ห้องทดลองแคลคูลัส: อนุพันธ์และปริพันธ์จำกัดเขต',
    titleEn: 'Calculus Derivative & Definite Integral Lab',
    shortDescriptionTh:
      'ทดลองเลื่อนจุดสัมผัสและลดระยะห่าง h เข้าใกล้ 0 เพื่อดูเส้นตัดโค้งลู่เข้าสู่เส้นสัมผัส พร้อมเปรียบเทียบผลบวกรีมันน์กับพื้นที่จริง',
    highlightsTh: [
      'เลือกฟังก์ชันตัวอย่างได้ 5 รูปแบบ ทั้งพหุนามกำลังสอง กำลังสาม และตรีโกณมิติ',
      'โหมดอนุพันธ์: ลาก x₀ ปรับ h → 0 ตรวจความชันเส้นสัมผัสและจุดวิกฤต',
      'โหมดปริพันธ์: เทียบผลบวกรีมันน์ 4 วิธี กับปริพันธ์มีเครื่องหมายและพื้นที่เรขาคณิต',
    ],
    presets: LAB_PRESETS_BY_ID['lab-calculus'],
    keywords: [
      'แคลคูลัส',
      'อนุพันธ์',
      'ดิฟ',
      'เส้นสัมผัส',
      'ปริพันธ์',
      'อินทิเกรต',
      'ผลบวกรีมันน์',
      'พื้นที่ใต้กราฟ',
      'calculus',
      'derivative',
      'integral',
      'riemann',
      'tangent',
    ],
  },
];

const LAB_COMPONENT_MAP: Record<LabId, ComponentType<InteractiveLabProps>> = {
  'lab-quadratic': QuadraticLab,
  'lab-trig': TrigLab,
  'lab-calculus': CalculusLab,
  'lab-sets': SetsVennLab,
  'lab-conics': ConicsLab,
  'lab-stats': StatsNormalLab,
};

/** Prototype-safe guard verifying whether an arbitrary route param is a valid frozen `LabId`. */
export function isLabId(value: string): value is LabId {
  return Object.prototype.hasOwnProperty.call(LAB_COMPONENT_MAP, value);
}

/** Returns the React component for any of the 6 flagship labs (used by M4 Notes & Gallery). */
export function getLabComponent(labId: LabId): ComponentType<InteractiveLabProps> {
  return LAB_COMPONENT_MAP[labId];
}

/** Looks up lab metadata by `LabId` safely (returns `undefined` for unknown/prototype keys). */
export function getLabDefinition(labId: string): LabDefinition | undefined {
  if (!isLabId(labId)) return undefined;
  return LAB_CATALOG.find((item) => item.id === labId);
}

/** Looks up the interactive lab mapped to a curriculum `TopicId`. */
export function getLabByTopicId(topicId: TopicId): LabDefinition | undefined {
  return LAB_CATALOG.find((item) => item.topicId === topicId);
}

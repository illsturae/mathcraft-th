import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown, ChevronUp, FlaskConical, ListChecks, Zap } from 'lucide-react';
import type { Question } from '../../types';
import { buildLabPath, buildNotePath } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import './practice.css';

const SUBTOPIC_EXAM_HACKS: Record<
  string,
  {
    headlineTh: string;
    checklistTh: readonly string[];
  }
> = {
  'sets-operations': {
    headlineTh: 'ทริคตัดเวลาพาวเวอร์เซต & สับเซต: นับสมาชิก “ชั้นนอกสุด” ก่อนแยก ∈ กับ ⊂',
    checklistTh: [
      'จำนวนสมาชิกพาวเวอร์เซต $n(P(A)) = 2^{n(A)}$ — นับเซตซ้อนเช่น $\\{1, 2\\}$ เป็นเพียงสมาชิก 1 ตัว',
      'กฎเหล็กแยกเครื่องหมาย: $x \\in A \\iff \\{x\\} \\subset A \\iff \\{x\\} \\in P(A)$',
      'เจอผลต่างเซตให้แปลง $A - B = A \\cap B\'$ ทันทีเพื่อลดรูปด้วยกฎการแจกแจงได้เร็วขึ้น',
    ],
  },
  'sets-venn-demorgan': {
    headlineTh: 'ทริคตัดเวลาแผนภาพเวนน์ & เดอมอร์แกน: กลับเครื่องหมายในวงเล็บทันที',
    checklistTh: [
      'กฎเดอมอร์แกน: กระจายคอมพลีเมนต์เข้าไปแล้วสลับ $\\cup \\leftrightarrow \\cap$ ทันที $(A \\cup B)\' = A\' \\cap B\'$',
      'ผลต่างสมมาตร $A \\triangle B = (A - B) \\cup (B - A)$ คือพื้นที่ในวงที่ไม่เอาส่วนซ้ำตรงกลาง',
      'ถ้าโจทย์เช็กเอกลักษณ์ ลองใส่เลขประจำบริเวณ 1–4 บนแผนภาพเวนน์จะตัดช้อยส์ผิดได้ใน 15 วินาที',
    ],
  },
  'sets-cardinality-problems': {
    headlineTh: 'ทริคตัดเวลาโจทย์จำนวนสมาชิกเซต: กรอกแผนภาพเวนน์จาก “ส่วนซ้ำในสุด” ออกข้างนอก',
    checklistTh: [
      'เริ่มกรอก $n(A \\cap B \\cap C)$ เป็นช่องแรกเสมอ เพื่อลดความเสี่ยงการนับซ้ำ',
      'ถามหา $n(A - (B \\cup C))$ ใช้สูตรลัด $n(A) - n(A \\cap B) - n(A \\cap C) + n(A \\cap B \\cap C)$ โดยไม่ต้องหา $n(B), n(C)$',
      'เช็กผลรวมทุกช่องในเอกภพสัมพัทธ์ต้องเท่ากับ $n(\\mathcal{U})$ พอดีใน 5 วินาทีสุดท้าย',
    ],
  },
  'quadratic-vertex-form': {
    headlineTh: 'ทริคตัดเวลาจุดยอดพาราโบลา: หาแกนสมมาตร h = -b/(2a) ใน 5 วินาที',
    checklistTh: [
      'หา $h = -\\frac{b}{2a}$ ก่อนเสมอ แล้วแทนค่า $k = f(h)$ เพื่อได้ค่าสูงสุด–ต่ำสุดทันทีโดยไม่ต้องจัดรูปกำลังสองสมบูรณ์เต็ม',
      'เครื่องหมาย $a > 0$ กราฟหงาย (มีค่าต่ำสุด $k$), $a < 0$ กราฟคว่ำ (มีค่าสูงสุด $k$)',
      'หากรู้ราก $r_1, r_2$ แกนสมมาตรอยู่กึ่งกลางพอดี $h = \\frac{r_1 + r_2}{2}$',
    ],
  },
  'quadratic-discriminant-roots': {
    headlineTh: 'ทริคตัดเวลาดิสคริมิแนนต์ & เวียต: ใช้ผลบวก-ผลคูณรากแทนการแก้หารากจริง',
    checklistTh: [
      'เช็กจำนวนรากจริงด้วยเครื่องหมายของ $\\Delta = b^2 - 4ac$ ทันที ($>0$ สองราก, $=0$ รากซ้ำ, $<0$ ไม่มีรากจริง)',
      'ใช้สูตรเวียต $\\alpha + \\beta = -\\frac{b}{a}$ และ $\\alpha\\beta = \\frac{c}{a}$ แทนการถอดรากหาทีละตัว',
      'ระวังพหุนามเป็นบวกเสมอ ($ax^2+bx+c > 0$ ทุก $x$): ต้องเช็กทั้ง $a > 0$ และ $\\Delta < 0$ รวมถึงกรณี $a = 0$',
    ],
  },
  'quadratic-domain-range-apps': {
    headlineTh: 'ทริคตัดเวลาช่วงจำกัด [p, q]: เช็กว่าจุดยอด h อยู่ในช่วงที่กำหนดหรือไม่ก่อน!',
    checklistTh: [
      'หาก $h \\in [p, q]$ ให้เทียบค่า $f(p), f(h), f(q)$ เพื่อหาค่าสูงสุด–ต่ำสุดในบรรทัดเดียว',
      'หาก $h \\notin [p, q]$ ฟังก์ชันจะเป็นฟังก์ชันเพิ่มหรือลดทางเดียว ดูแค่ปลายช่วง $f(p)$ กับ $f(q)$ พอ',
      'โจทย์ประยุกต์รายได้/พื้นที่ ตั้งฟังก์ชันกำลังสองแล้วตอบ $x = h = -\\frac{b}{2a}$ ได้ทันที',
    ],
  },
  'unit-circle-trig': {
    headlineTh: 'ทริคตัดเวลาวงกลมหนึ่งหน่วย: เช็กจตุภาค ASTC ตัดช้อยส์ก่อนคำนวณ',
    checklistTh: [
      'ระบุจตุภาคของมุมก่อนเสมอ (Q1: All+, Q2: Sin+, Q3: Tan+, Q4: Cos+) เพื่อตัดช้อยส์เครื่องหมายผิดออก 2–3 ตัวเลือก',
      'ยุบมุมเกิน $2\\pi$ หรือ $360^\\circ$ ก่อนแล้วใช้มุมอ้างอิง $30^\\circ, 45^\\circ, 60^\\circ$',
      'จำความเชื่อมโยงพิกัด $(x, y) = (\\cos\\theta, \\sin\\theta)$ เพื่ออ่านค่าที่มุมแกน $0, \\frac{\\pi}{2}, \\pi, \\frac{3\\pi}{2}$ ใน 3 วินาที',
    ],
  },
  'trig-identities-equations': {
    headlineTh: 'ทริคตัดเวลาเอกลักษณ์ & สมการตรีโกณ: แปลงมุมสองเท่าและลองแทนมุมพิเศษตรวจคำตอบ',
    checklistTh: [
      'เจอ $\\cos 2A$ เลือกรูปที่ตัดตัวแปรอื่นออกได้ทันที ($2\\cos^2 A - 1$ หรือ $1 - 2\\sin^2 A$)',
      'สำหรับเอกลักษณ์ ลองแทนมุมพิเศษเช่น $\\theta = 0^\\circ, 30^\\circ, 45^\\circ$ เพื่อตัดช้อยส์ผิดภายใน 15 วินาที',
      'แก้สมการตรีโกณอย่าลืมตรวจช่วงคำตอบ $[0, 2\\pi)$ และระวังการหารด้วย $\\sin x$ หรือ $\\cos x$ ที่อาจเป็น 0',
    ],
  },
  'trig-graphs-sine-cosine-laws': {
    headlineTh: 'ทริคตัดเวลากราฟคลื่น & กฎไซน์-โคไซน์: อ่านแอมพลิจูด |A| และคาบ 2π/|B| ทันที',
    checklistTh: [
      'จาก $y = A\\sin(Bx + C) + D$: ค่าสูงสุด $= D + |A|$, ต่ำสุด $= D - |A|$, คาบ $= \\frac{2\\pi}{|B|}$',
      'รู้ 2 ด้าน + มุมระหว่างด้าน ใช้กฎโคไซน์ $c^2 = a^2 + b^2 - 2ab\\cos C$ ทันที',
      'รู้คู่ด้าน–มุมตรงข้าม ใช้กฎไซน์ $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = 2R$',
    ],
  },
  'analytic-line-circle': {
    headlineTh: 'ทริคตัดเวลาระยะจุด-เส้นตรง & วงกลม: จัดรูป Ax + By + C = 0 และเช็กอัตราส่วน 3-4-5',
    checklistTh: [
      'สูตรระยะห่าง $d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$ — ตัวส่วนมักลงตัวเป็นเลขพีทาโกรัส $3\\text{-}4\\text{-}5$ หรือ $5\\text{-}12\\text{-}13$',
      'เส้นตรงสัมผัสวงกลม $\\iff$ ระยะจากจุดศูนย์กลางถึงเส้นตรงเท่ากับรัศมี $r$ พอดี',
      'อ่านจุดศูนย์กลางจากรูปทั่วไป $x^2+y^2+Dx+Ey+F=0$ ด้วย $(-\\frac{D}{2}, -\\frac{E}{2})$ ใน 3 วินาที',
    ],
  },
  'ellipse-hyperbola': {
    headlineTh: 'ทริคตัดเวลาวงรี vs ไฮเพอร์โบลา: แยกสูตร c² ให้ขาดใน 3 วินาที',
    checklistTh: [
      'วงรี (เครื่องหมายบวก) ใช้ $c^2 = a^2 - b^2$ (โฟกัสอยู่ข้างใน) · ไฮเพอร์โบลา (เครื่องหมายลบ) ใช้ $c^2 = a^2 + b^2$',
      'วงรีดู $a^2$ จากตัวส่วนที่ใหญ่กว่า · ไฮเพอร์โบลาดู $a^2$ จากตัวส่วนใต้พจน์ที่เป็นบวกเสมอ',
      'เช็กคำถามตอนท้ายว่าถามระยะโฟกัส $c$ หรือระยะห่างระหว่างโฟกัสทั้งสอง $2c$',
    ],
  },
  'conic-parabola-focal': {
    headlineTh: 'ทริคตัดเวลาพาราโบลารูป 4c: อ่านทิศทางเปิดและระยะโฟกัส |c| จากพจน์กำลังหนึ่ง',
    checklistTh: [
      'ดูตัวแปรกำลังหนึ่งเป็นหลัก: $(x-h)^2 = 4c(y-k)$ เปิดขึ้น/ลง · $(y-k)^2 = 4c(x-h)$ เปิดขวา/ซ้าย',
      'หารสัมประสิทธิ์หน้าพจน์กำลังหนึ่งด้วย $4$ ได้ค่า $c$ ทันที — โฟกัสและไดเรกตริกซ์ห่างจากจุดยอดเท่ากันคือ $|c|$',
      'ความยาวเลตัสเรกตัม (Latus Rectum) เท่ากับ $|4c|$ เสมอ',
    ],
  },
  'stats-central-spread': {
    headlineTh: 'ทริคตัดเวลาค่ากลาง & การกระจาย: แปลงเชิงเส้น y = ax + b บวก b ไม่เปลี่ยน SD!',
    checklistTh: [
      'เมื่อแปลง $y = ax + b$: ค่าเฉลี่ย $\\bar{y} = a\\bar{x} + b$ แต่ $s_y = |a|s_x$ และ $s_y^2 = a^2 s_x^2$ (ค่า $b$ ตัดทิ้งได้)',
      'มาตรฐาน สสวท. 2560: ประชากรหาร $N$ ($\\sigma^2$) · กลุ่มตัวอย่างหาร $n - 1$ ($s^2$)',
      'ค่าเฉลี่ยรวมคิดแบบถ่วงน้ำหนัก $\\frac{\\sum n_i \\bar{x}_i}{\\sum n_i}$ ได้ทันที',
    ],
  },
  'stats-quartiles-boxplot-outliers': {
    headlineTh: 'ทริคตัดเวลาควอร์ไทล์ & ค่านอกเกณฑ์: ใช้ตำแหน่ง สสวท. r(n+1)/4 และขอบ 1.5·IQR',
    checklistTh: [
      'เรียงข้อมูลจากน้อยไปมากก่อนเสมอ แล้วหาตำแหน่งควอร์ไทล์ $Q_r$ ที่ $\\frac{r(n+1)}{4}$',
      'คำนวณ $\\mathrm{IQR} = Q_3 - Q_1$ แล้วเช็กค่านอกเกณฑ์ที่ขอบล่าง $Q_1 - 1.5\\,\\mathrm{IQR}$ และขอบบน $Q_3 + 1.5\\,\\mathrm{IQR}$',
      'แผนภาพกล่องแบ่งข้อมูลออกเป็น 4 ส่วน ส่วนละ 25% ของจำนวนข้อมูลทั้งหมด',
    ],
  },
  'normal-distribution-z': {
    headlineTh: 'ทริคตัดเวลาโค้งปกติมาตรฐาน: แปลงเป็น Z แล้วใช้ความสมมาตร Φ(-z) = 1 - Φ(z)',
    checklistTh: [
      'แปลงทุกค่าเป็น $Z = \\frac{X - \\mu}{\\sigma}$ แล้ววาดเส้นโค้งคร่าวๆ แรเงาพื้นที่เพื่อไม่สับสนซ้าย-ขวา',
      'ใช้ความสมมาตร $\\Phi(-z) = 1 - \\Phi(z)$ และกฎ $68\\text{–}95\\text{–}99.7\\%$ ตรวจขนาดคำตอบใน 5 วินาที',
      'จำให้แม่นว่าตาราง สสวท. 2560 ให้พื้นที่สะสมจากซ้ายสุด ($-\\infty$ ถึง $z$) ไม่ใช่ครึ่งซ้ายจาก 0',
    ],
  },
  'calculus-limits-continuity': {
    headlineTh: 'ทริคตัดเวลาลิมิต 0/0 & ความต่อเนื่อง: แยกตัวประกอบตัดพจน์ศูนย์หรือคอนจูเกตทันที',
    checklistTh: [
      'แทนค่า $x = a$ เช็กก่อนเสมอ — หากได้ $\\frac{0}{0}$ ให้แยกตัวประกอบตัด $(x - a)$ หรือคูณคอนจูเกตถ้ามีรากที่สอง',
      'เช็กความต่อเนื่องที่ $x = a$ ครบ 3 ขั้น: $f(a)$ หาค่าได้, ลิมิตซ้าย = ลิมิตขวา, และลิมิตเท่ากับ $f(a)$',
      'ถ้าโจทย์มีฟังก์ชันแยกเงื่อนไข จับลิมิตซ้ายเท่ากับลิมิตขวาที่จุดรอยต่อเพื่อหาค่าพารามิเตอร์ทันที',
    ],
  },
  'derivatives-tangent': {
    headlineTh: 'ทริคตัดเวลาอนุพันธ์ & ค่าสุดขีด: ดิฟหาความชัน f\'(a) แล้วเช็กเครื่องหมายซ้าย-ขวา',
    checklistTh: [
      'ความชันเส้นสัมผัสที่ $x = a$ คือ $f\'(a)$ ทันที — เส้นตั้งฉากให้กลับเศษส่วนแล้วสลับเครื่องหมาย',
      'หาค่าสุดขีดสัมพัทธ์เร็วด้วยอนุพันธ์อันดับสอง: $f\'(c) = 0$ และ $f\'\'(c) > 0$ ได้ต่ำสุด, $f\'\'(c) < 0$ ได้สูงสุด',
      'หากถามค่าสุดขีดสัมบูรณ์บนช่วงปิด $[a, b]$ ต้องเทียบค่าที่จุดวิกฤตกับปลายช่วง $f(a), f(b)$ ด้วยเสมอ',
    ],
  },
  'definite-integrals-area': {
    headlineTh: 'ทริคตัดเวลาอินทิกรัล & พื้นที่: เช็กจุดตัดแกน x ก่อนคำนวณพื้นที่ปิดล้อม!',
    checklistTh: [
      'โจทย์ถาม “ค่าปริพันธ์จำกัดเขต” คำนวณ $F(b) - F(a)$ ตรงๆ (พื้นที่ใต้แกน $x$ ติดลบหักล้างได้)',
      'โจทย์ถาม “พื้นที่ปิดล้อม” ต้องแยกช่วงที่จุดตัดแกน $x$ แล้วนำขนาดมาบวกกัน $\\int |f(x)|\\,dx$',
      'เช็กคำตอบปฏิยานุพันธ์เร็วๆ ด้วยการดิฟย้อนกลับ $F\'(x) = f(x)$ ภายใน 5 วินาที',
    ],
  },
};

export interface MarkSchemePanelProps {
  question: Question;
  isOpen: boolean;
  onToggle: () => void;
  defaultTab?: 'ipst' | 'shortcut';
}

/**
 * Expandable SaveMyExams-style Thai Mark Scheme (`[M1]`/`[B1]`/`[A1]`) & 30-Second Subtopic Exam Hack Panel
 * (`เฉลยวิธีตรง สสวท.` vs `วิธีลัดห้องสอบ 30 วิ`).
 */
export function MarkSchemePanel({
  question,
  isOpen,
  onToggle,
  defaultTab = 'ipst',
}: MarkSchemePanelProps) {
  const [solutionMode, setSolutionMode] = useState<'ipst' | 'shortcut'>(defaultTab);
  const subtopicHack =
    SUBTOPIC_EXAM_HACKS[question.subtopicId] ??
    SUBTOPIC_EXAM_HACKS['sets-operations'];

  const firstHintTh = question.hintsTh[0] ?? null;

  const formatHackTh =
    question.type === 'mcq5' && question.statementsTh && question.statementsTh.length > 0
      ? 'กลยุทธ์ข้อสอบ ก./ข./ค.: เริ่มตรวจข้อความที่คิดเลขสั้นที่สุดก่อน — หากรู้ว่าเท็จเพียง 1 ข้อ จะตัดตัวเลือกผิดออกได้ทันที 2–3 ข้อ'
      : question.type === 'numeric_fill'
        ? 'กลยุทธ์ OMR 0000.00–9999.99: คำตอบต้องไม่ติดลบและปัดทศนิยม 2 ตำแหน่งเสมอ — เช็กขนาดคำตอบว่าสมเหตุสมผลก่อนระบายทุกหลัก'
        : null;

  return (
    <div className="editorial-stack">
      <div>
        <Button
          variant="secondary"
          size="sm"
          data-testid="practice-solution-toggle"
          aria-expanded={isOpen}
          rightIcon={isOpen ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
          onClick={onToggle}
        >
          {isOpen ? 'ซ่อนเฉลยละเอียดและวิธีลัด' : 'ดูเฉลยละเอียด (วิธีตรง สสวท. & วิธีลัด 30 วิ)'}
        </Button>
      </div>

      {isOpen ? (
        <section
          className="mark-scheme-panel"
          data-testid="practice-mark-scheme"
          aria-label="เฉลยละเอียดและเกณฑ์ให้คะแนน"
        >
          <div className="mark-scheme-header">
            <strong>เฉลยละเอียดและเกณฑ์ให้คะแนน ({question.points} คะแนน)</strong>
            <Badge variant="emerald" size="sm">
              {question.type === 'mcq5'
                ? `คำตอบที่ถูกต้อง: ตัวเลือกที่ ${question.correctOptionId}`
                : `คำตอบที่ถูกต้อง: ${question.numericSpec?.canonicalDisplayTh ?? ''}`}
            </Badge>
          </div>

          <div className="solution-mode-tabs" role="tablist" aria-label="เลือกมุมมองเฉลย">
            <button
              type="button"
              role="tab"
              aria-selected={solutionMode === 'ipst'}
              className={`solution-mode-tab ${solutionMode === 'ipst' ? 'is-active' : ''}`}
              data-testid="solution-tab-ipst"
              onClick={() => setSolutionMode('ipst')}
            >
              <ListChecks size={14} aria-hidden="true" />
              <span>วิธีตรงตาม สสวท. (Mark Scheme)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={solutionMode === 'shortcut'}
              className={`solution-mode-tab ${solutionMode === 'shortcut' ? 'is-active' : ''}`}
              data-testid="solution-tab-shortcut"
              onClick={() => setSolutionMode('shortcut')}
            >
              <Zap size={14} aria-hidden="true" />
              <span>วิธีลัดห้องสอบ (Exam Hack · 30 วิ)</span>
            </button>
          </div>

          {solutionMode === 'ipst' ? (
            <>
              <div className="mark-scheme-legend" aria-label="คำอธิบายรหัสเกณฑ์ให้คะแนน">
                <span className="mark-code-tag mark-code-tag--method">[M] วิธีทำ/ตั้งสมการ</span>
                <span className="mark-code-tag mark-code-tag--independent">[B] ขั้นตอน/ค่าอิสระ</span>
                <span className="mark-code-tag mark-code-tag--accuracy">[A] คำตอบถูกต้องแม่นยำ</span>
              </div>

              <ol className="mark-scheme-steps">
                {question.markScheme.map((step, idx) => {
                  const totalSteps = question.markScheme.length;
                  const codeType: 'method' | 'independent' | 'accuracy' =
                    idx === totalSteps - 1
                      ? 'accuracy'
                      : idx === 0
                        ? 'method'
                        : idx % 2 === 1
                          ? 'independent'
                          : 'method';
                  const codePrefix =
                    codeType === 'accuracy' ? 'A' : codeType === 'independent' ? 'B' : 'M';
                  const markCode = `[${codePrefix}${step.marks}]`;

                  return (
                    <li key={idx} className="mark-scheme-step">
                      <div className="mark-scheme-step__badges">
                        <span
                          className={`mark-code-tag mark-code-tag--${codeType} tabular-nums`}
                          data-testid={`mark-scheme-code-${idx}`}
                        >
                          {markCode}
                        </span>
                        <Badge variant="cobalt" size="sm">
                          +{step.marks} คะแนน
                        </Badge>
                      </div>
                      <div className="editorial-stack" style={{ gap: 'var(--space-2)' }}>
                        <RichMathText text={`ขั้นที่ ${idx + 1}: ${step.criterionTh}`} />
                        {step.mathLatex ? <MathFormula latex={step.mathLatex} displayMode /> : null}
                        {step.explanationTh ? (
                          <RichMathText as="p" text={step.explanationTh} className="mcq-option__distractor" />
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>

              <p className="note-prose-p" style={{ fontSize: 'var(--text-sm)' }}>
                <strong>สรุปวิธีคิด: </strong>
                <RichMathText text={question.workedSolutionSummaryTh} />
              </p>

              {question.examinerTipTh ? (
                <Callout variant="tip" title="ทริคจากแนวข้อสอบ (Examiner Tip)">
                  <RichMathText text={question.examinerTipTh} />
                </Callout>
              ) : null}
            </>
          ) : (
            <div className="exam-hack-box" data-testid="practice-exam-hack">
              <div className="exam-hack-box__lead">
                <Zap size={16} aria-hidden="true" />
                <strong>{subtopicHack.headlineTh}</strong>
              </div>

              {firstHintTh ? (
                <div className="exam-hack-box__summary">
                  <span className="exam-hack-box__label">จุดสตาร์ทข้อนี้ใน 10 วิ (First-Step Trigger)</span>
                  <RichMathText as="p" text={firstHintTh} />
                </div>
              ) : null}

              <div className="exam-hack-box__summary">
                <span className="exam-hack-box__label">แก่นคำตอบเร็วของข้อนี้ (Fast-Track Summary)</span>
                <RichMathText as="p" text={question.workedSolutionSummaryTh} />
              </div>

              <ul className="exam-hack-box__list">
                {formatHackTh ? (
                  <li>
                    <RichMathText text={formatHackTh} />
                  </li>
                ) : null}
                {subtopicHack.checklistTh.map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>

              {question.examinerTipTh ? (
                <Callout variant="warning" title="กับดักที่ผู้เข้าสอบพลาดบ่อยในข้อนี้">
                  <RichMathText text={question.examinerTipTh} />
                </Callout>
              ) : null}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            <Link
              to={buildNotePath(question.topicId, question.subtopicId)}
              className="btn btn--ghost btn--sm"
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>ทบทวนสรุปเนื้อหาหัวข้อนี้</span>
            </Link>
            {question.relatedLabId ? (
              <Link to={buildLabPath(question.relatedLabId)} className="btn btn--ghost btn--sm">
                <FlaskConical size={14} aria-hidden="true" />
                <span>ทดลองในแล็บที่เกี่ยวข้อง</span>
              </Link>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

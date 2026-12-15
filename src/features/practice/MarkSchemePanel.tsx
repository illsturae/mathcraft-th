import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown, ChevronUp, FlaskConical, ListChecks, Zap } from 'lucide-react';
import type { Question, TopicId } from '../../types';
import { buildLabPath, buildNotePath } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import './practice.css';

const TOPIC_EXAM_HACKS: Record<
  TopicId,
  {
    headlineTh: string;
    checklistTh: readonly string[];
  }
> = {
  sets: {
    headlineTh: 'ทริคตัดเวลาบทเซต: เติมแผนภาพเวนน์จาก “ส่วนซ้ำในสุด” ออกข้างนอก',
    checklistTh: [
      'เริ่มกรอก $n(A \\cap B)$ หรือ $n(A \\cap B \\cap C)$ เป็นช่องแรกเสมอ เพื่อลดความเสี่ยงการนับซ้ำ',
      'เจอคอมพลีเมนต์ซ้อนให้รีบใช้กฎเดอมอร์แกน $(A \\cup B)\' = A\' \\cap B\'$ แปลงเป็นพื้นที่นอกวงกลมทันที',
      'เช็กผลรวมทุกช่องในเอกภพสัมพัทธ์ต้องเท่ากับ $n(U)$ พอดีภายใน 5 วินาทีสุดท้าย',
    ],
  },
  'functions-quadratic': {
    headlineTh: 'ทริคตัดเวลาฟังก์ชันกำลังสอง: อ่านจุดยอดและดิสคริมิแนนต์ตรงๆ ไม่ต้องกระจายเต็ม',
    checklistTh: [
      'หาแกนสมมาตร $h = -\\frac{b}{2a}$ ก่อนทันที แล้วแทนค่า $f(h)$ หาค่าสูงสุด–ต่ำสุดในบรรทัดเดียว',
      'เช็กจำนวนรากจริงด้วยเครื่องหมายของ $\\Delta = b^2 - 4ac$ โดยไม่ต้องถอดรากหาคำตอบจริงถ้าโจทย์ถามแค่จำนวนราก',
      'ใช้ผลบวกราก $-\\frac{b}{a}$ และผลคูณราก $\\frac{c}{a}$ แทนการแก้สมการหา $x_1, x_2$ ทีละตัว',
    ],
  },
  trig: {
    headlineTh: 'ทริคตัดเวลาตรีโกณมิติ: เช็กเครื่องหมายจตุภาค (ASTC) ตัดช้อยส์ก่อนคำนวณ',
    checklistTh: [
      'ระบุจตุภาคของมุมก่อนเสมอเพื่อตัดช้อยส์ที่เครื่องหมายผิดออกทันที 2–3 ตัวเลือก',
      'ใช้สามเหลี่ยมมุมฉากช่วยหาอัตราส่วนที่เหลือเมื่อรู้ค่า $\\sin\\theta$ หรือ $\\cos\\theta$ หนึ่งค่า',
      'สำหรับเอกลักษณ์ ให้ลองแทนมุมพิเศษเช่น $\\theta = 0^\\circ, 30^\\circ, 45^\\circ$ เพื่อตรวจคำตอบใน 15 วินาที',
    ],
  },
  conics: {
    headlineTh: 'ทริคตัดเวลาภาคตัดกรวย: แยกสูตร $c^2$ วงรี vs ไฮเพอร์โบลาใน 3 วินาที',
    checklistTh: [
      'วงรี (เครื่องหมายบวก) ใช้ $c^2 = a^2 - b^2$ (โฟกัสอยู่ข้างใน) · ไฮเพอร์โบลา (เครื่องหมายลบ) ใช้ $c^2 = a^2 + b^2$ (โฟกัสอยู่ข้างนอก)',
      'อ่านจุดศูนย์กลาง $(h, k)$ จากการสลับเครื่องหมายในวงเล็บ $(x - h)^2$ ทันทีก่อนคำนวณอย่างอื่น',
      'อย่าลืมเช็กว่าโจทย์ถามระยะโฟกัส $c$ หรือระยะห่างระหว่างโฟกัสทั้งสอง $2c$',
    ],
  },
  statistics: {
    headlineTh: 'ทริคตัดเวลาสถิติ & โค้งปกติ: แปลงเป็นค่ามาตรฐาน $Z$ แล้วใช้ความสมมาตร',
    checklistTh: [
      'ใช้ความสมมาตรของเส้นโค้งปกติ $\\Phi(-z) = 1 - \\Phi(z)$ และพื้นที่ครึ่งซ้าย-ขวาเท่ากับ $0.5000$',
      'หาตำแหน่งควอร์ไทล์ $Q_r$ ด้วยสูตร สสวท. $\\frac{r(n+1)}{4}$ และเรียงข้อมูลจากน้อยไปมากก่อนเสมอ',
      'ตรวจค่านอกเกณฑ์เร็วๆ ด้วย $1.5 \\times \\text{IQR}$ ที่ขอบ $Q_1$ และ $Q_3$',
    ],
  },
  calculus: {
    headlineTh: 'ทริคตัดเวลาแคลคูลัส: ดิฟหาจุดวิกฤต + เช็กเครื่องหมายความชันซ้าย-ขวา',
    checklistTh: [
      'ความชันเส้นสัมผัสที่ $x = a$ คือ $f\'(a)$ ทันที — หากเส้นตรงตั้งฉากให้กลับเศษส่วนแล้วสลับเครื่องหมาย',
      'สำหรับค่าสุดขีดสัมพัทธ์ ตรวจเร็วด้วยอนุพันธ์อันดับสอง: $f\'\'(c) > 0$ ได้ต่ำสุด, $f\'\'(c) < 0$ ได้สูงสุด',
      'อินทิกรัลจำกัดเขตพหุนาม อย่าลืมเช็กว่ากราฟข้ามแกน $x$ หรือไม่เมื่อโจทย์ถามหา “พื้นที่”',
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
 * Expandable SaveMyExams-style Thai Mark Scheme & 30-Second Exam Hack Panel
 * (`เฉลยวิธีตรง สสวท.` vs `วิธีลัดห้องสอบ 30 วิ`).
 */
export function MarkSchemePanel({
  question,
  isOpen,
  onToggle,
  defaultTab = 'ipst',
}: MarkSchemePanelProps) {
  const [solutionMode, setSolutionMode] = useState<'ipst' | 'shortcut'>(defaultTab);
  const topicHack = TOPIC_EXAM_HACKS[question.topicId];

  const formatHackTh =
    question.type === 'mcq5' && question.statementsTh && question.statementsTh.length > 0
      ? 'ข้อสอบแบบ ก./ข./ค.: เริ่มตรวจข้อความที่คิดเลขสั้นที่สุดก่อน — หากรู้ว่าเท็จเพียง 1 ข้อ จะตัดตัวเลือกผิดออกได้ทันที 2–3 ข้อ'
      : question.type === 'mcq5'
        ? 'ข้อสอบปรนัย 5 ตัวเลือก: ใช้ปุ่ม “ตัด” ขีดฆ่าตัวเลือกที่เครื่องหมายหรือขนาดค่าไม่สมเหตุสมผลก่อนลงมือคำนวณเต็ม'
        : 'ข้อสอบระบายตัวเลข OMR (0000.00–9999.99): คำตอบต้องเป็นค่าไม่ติดลบและปัดทศนิยม 2 ตำแหน่งเสมอ — เช็กขนาดคำตอบว่าสมเหตุสมผลก่อนระบายทุกหลัก';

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
                <strong>{topicHack.headlineTh}</strong>
              </div>

              <div className="exam-hack-box__summary">
                <span className="exam-hack-box__label">แก่นคำตอบเร็ว (Fast-Track Summary)</span>
                <RichMathText as="p" text={question.workedSolutionSummaryTh} />
              </div>

              <ul className="exam-hack-box__list">
                <li>
                  <RichMathText text={formatHackTh} />
                </li>
                {topicHack.checklistTh.map((item, idx) => (
                  <li key={idx}>
                    <RichMathText text={item} />
                  </li>
                ))}
              </ul>

              {question.examinerTipTh ? (
                <Callout variant="warning" title="กับดักที่ผู้เข้าสอบพลาดบ่อย">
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

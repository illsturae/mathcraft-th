import { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  FlaskConical,
  Sparkles,
} from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import type { CalloutVariant, NoteBlock, SubtopicNote, Topic, TopicId } from '../../types';
import { buildLabPath, buildNotePath, buildPracticePath } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { FormulaCard } from '../../components/math/FormulaCard';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import { useOptionalGrowth } from '../../storage';
import { ConceptCheckCard } from './ConceptCheckCard';
import { GuidedMicroChallenge } from './GuidedMicroChallenge';
import { VisualProofCinema } from './VisualProofCinema';
import { WorkedExampleStepper } from './WorkedExampleStepper';
import './notes.css';

interface IntuitionPrompt {
  questionTh: string;
  options: ReadonlyArray<{ id: string; labelTh: string }>;
  correctId: string;
  feedbackCorrectTh: string;
  feedbackWrongTh: string;
}

const TOPIC_INTUITION_PROMPTS: Record<TopicId, IntuitionPrompt> = {
  sets: {
    questionTh: 'จากแอนิเมชันด้านบน ทำไมสูตร $n(A \\cup B)$ จึงต้องลบ $n(A \\cap B)$ ออก $1$ ครั้ง?',
    options: [
      { id: 'a', labelTh: 'เพราะเมื่อบวก $n(A) + n(B)$ บริเวณซ้ำ $A \\cap B$ ถูกนับเบิ้ล $2$ รอบ' },
      { id: 'b', labelTh: 'เพราะสมาชิกใน $A \\cap B$ ไม่นับเป็นสมาชิกของ $A \\cup B$' },
      { id: 'c', labelTh: 'เพราะต้องการหักสมาชิกนอกวงกลม $(A \\cup B)\'$ ออก' },
    ],
    correctId: 'a',
    feedbackCorrectTh: 'ถูกต้องเป๊ะ! การหักส่วนซ้ำสีทองออก 1 ครั้งทำให้ทุกบริเวณถูกนับพอดี 1 รอบ',
    feedbackWrongTh: 'ลองดูฉากที่ 2 และ 3 อีกครั้ง: แถบสีทอง $A \\cap B$ อยู่ทั้งในวง $A$ และวง $B$ จึงถูกนับซ้ำ 2 รอบ',
  },
  'functions-quadratic': {
    questionTh: 'ในการทำ $x^2 + 6x$ เป็นกำลังสองสมบูรณ์ ทำไมต้องเติมมุมสีทองขนาด $9$ เข้าไป?',
    options: [
      { id: 'a', labelTh: 'เพราะผ่าครึ่ง $6x$ เป็น $3x + 3x$ ช่องว่างมุมจึงเป็นจัตุรัส $3 \\times 3 = 9$' },
      { id: 'b', labelTh: 'เพราะนำสัมประสิทธิ์ $6$ มาบวกกับ $3$ ได้ $9$' },
      { id: 'c', labelTh: 'เพราะพาราโบลาทุกเส้นมีจุดยอดที่ $y = -9$' },
    ],
    correctId: 'a',
    feedbackCorrectTh: 'แม่นยำมาก! ช่องว่างมุมที่ขาดไปคือ $(b/2)^2 = 3^2 = 9$ เสมอ จึงไม่ต้องท่องสูตรแยก',
    feedbackWrongTh: 'สังเกตรูปสี่เหลี่ยมในฉากที่ 2–3: แถบกว้าง $3$ ทั้งสองด้านประกบกันเหลือมุมจัตุรัสขนาด $3 \\times 3$',
  },
  trig: {
    questionTh: 'เมื่อจุดหมุนบนวงกลมหนึ่งหน่วยเคลื่อนที่ ค่า $\\sin\\theta$ สัมพันธ์กับส่วนใดของภาพ?',
    options: [
      { id: 'a', labelTh: 'ความสูงในแนวตั้ง ($y$) ของจุดหมุน ซึ่งคลี่ออกมาเป็นคลื่นไซน์' },
      { id: 'b', labelTh: 'ระยะในแนวนอน ($x$) จากจุดกำเนิดถึงฐานสามเหลี่ยม' },
      { id: 'c', labelTh: 'ความยาวรัศมีวงกลมซึ่งเปลี่ยนไปตามมุม' },
    ],
    correctId: 'a',
    feedbackCorrectTh: 'ใช่เลย! พิกัด $y$ คือ $\\sin\\theta$ และพิกัด $x$ คือ $\\cos\\theta$ จึงมองออกทันทีในทุกจตุภาค',
    feedbackWrongTh: 'สังเกตเส้นแนวตั้งสีแดงที่ลากเชื่อมไปยังกราฟคลื่นด้านขวา นั่นคือความสูง $y = \\sin\\theta$',
  },
  conics: {
    questionTh: 'เมื่อจุด $P$ วิ่งรอบวงรี ปริมาณใดที่คงที่ตลอดเวลาไม่ว่าจุด $P$ จะอยู่ตำแหน่งใด?',
    options: [
      { id: 'a', labelTh: 'ผลบวกระยะทางจากโฟกัสทั้งสอง $d_1 + d_2 = 2a$' },
      { id: 'b', labelTh: 'ผลต่างระยะทาง $|d_1 - d_2| = 2c$' },
      { id: 'c', labelTh: 'ระยะทาง $d_1$ จากโฟกัส $F_1$ เพียงเส้นเดียว' },
    ],
    correctId: 'a',
    feedbackCorrectTh: 'ถูกต้อง! เชือกยาวคงที่ $2a$ นี่แหละที่ทำให้ที่จุดยอดบนสุดเกิดสามเหลี่ยมมุมฉาก $a^2 = b^2 + c^2$',
    feedbackWrongTh: 'ดูแถบความยาวสีฟ้า $d_1$ และสีทอง $d_2$ ขณะ $P$ หมุน: เส้นหนึ่งหดอีกเส้นยืด แต่ผลบวกคงที่เท่ากับ $2a$',
  },
  statistics: {
    questionTh: 'ภายใต้เส้นโค้งปกติมาตรฐาน พื้นที่ความน่าจะเป็นในช่วง $Z \\in [-2, 2]$ คิดเป็นประมาณกี่เปอร์เซ็นต์?',
    options: [
      { id: 'a', labelTh: 'ประมาณ $68.3\\%$' },
      { id: 'b', labelTh: 'ประมาณ $95.4\\%$' },
      { id: 'c', labelTh: 'ประมาณ $50.0\\%$' },
    ],
    correctId: 'b',
    feedbackCorrectTh: 'เยี่ยมมาก! กฎ $68\\text{–}95\\text{–}99.7\\%$ ช่วยตรวจความสมเหตุสมผลของโจทย์ตาราง $Z$ ได้ในพริบตา',
    feedbackWrongTh: 'ลองดูฉากที่ 3 ในแอนิเมชัน: ช่วง $\\pm 1\\sigma \\approx 68\\%$, ช่วง $\\pm 2\\sigma \\approx 95.4\\%$, ช่วง $\\pm 3\\sigma \\approx 99.7\\%$',
  },
  calculus: {
    questionTh: 'เมื่อบีบ $dx \\to 0$ ในการหาอนุพันธ์ของ $x^2$ ส่วนใดของพื้นที่ที่หดหายไปจนตัดทิ้งได้?',
    options: [
      { id: 'a', labelTh: 'มุมสีแดงจิ๋ว $(dx)^2$ เพราะเล็กกว่าแถบสีทอง $2x\\,dx$ มากเมื่อ $dx \\to 0$' },
      { id: 'b', labelTh: 'แถบสีทองทั้งสองแถบ $2x\\,dx$' },
      { id: 'c', labelTh: 'พื้นที่สี่เหลี่ยมเดิม $x^2$' },
    ],
    correctId: 'a',
    feedbackCorrectTh: 'แม่นมาก! เมื่อหารด้วย $dx$ จะเหลือ $2x + dx \\to 2x$ พอดี นี่คือที่มาของกฎยกกำลัง',
    feedbackWrongTh: 'สังเกตฉากที่ 3: แถบสีทองมีพื้นที่เป็นสัดส่วนกับ $dx$ แต่มุมสีแดงมีพื้นที่ $(dx)^2$ จึงหายไปเป็น $0$ เร็วกว่ามาก',
  },
};

const DISCOVERY_STAGE_BADGE: Record<TopicId, string> = {
  sets: 'ด่านทดลองด้วยมือ · คลิกแผนภาพเวนน์เพื่อปลดล็อก (+25 XP)',
  'functions-quadratic': 'ด่านทดลองด้วยมือ · ปรับกราฟพาราโบลาเพื่อปลดล็อก (+25 XP)',
  trig: 'ด่านทดลองด้วยมือ · หมุนวงกลมหนึ่งหน่วยเพื่อปลดล็อก (+25 XP)',
  conics: 'ด่านทดลองด้วยมือ · ปรับแกนวงรีเพื่อปลดล็อก (+25 XP)',
  statistics: 'ด่านทดลองด้วยมือ · เลื่อนค่ามาตรฐาน Z เพื่อปลดล็อก (+25 XP)',
  calculus: 'ด่านทดลองด้วยมือ · เลื่อนจุดสัมผัสหาความชัน 0 เพื่อปลดล็อก (+25 XP)',
};

interface LessonStage {
  id: string;
  labelTh: string;
  render: () => ReactNode;
}

function mapCallout(variant: CalloutVariant): ComponentProps<typeof Callout>['variant'] {
  switch (variant) {
    case 'examiner-tip':
      return 'tip';
    case 'definition':
      return 'definition';
    case 'curriculum-note':
      return 'ipst';
  }
}

function renderStageBlock(block: NoteBlock, index: number) {
  switch (block.type) {
    case 'paragraph':
      return <RichMathText key={index} as="p" text={block.content} className="note-prose-p" />;
    case 'display_math':
      return (
        <div key={index} className="note-math-block">
          <MathFormula latex={block.latex} displayMode />
          {block.label ? (
            <RichMathText as="p" text={block.label} className="note-math-block__label" />
          ) : null}
        </div>
      );
    case 'bullet_list':
      return (
        <ul key={index} className="note-bullet-list">
          {block.items.map((item, idx) => (
            <li key={idx}>
              <RichMathText text={item} />
            </li>
          ))}
        </ul>
      );
    case 'callout':
      return (
        <Callout key={index} variant={mapCallout(block.variant)} title={block.titleTh}>
          <RichMathText text={block.content} />
        </Callout>
      );
    case 'comparison_table':
      return (
        <div key={index} className="note-table-wrap">
          <table className="note-table">
            <thead>
              <tr>
                {block.headersTh.map((header, hIdx) => (
                  <th key={hIdx} scope="col">
                    <RichMathText text={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>
                      <RichMathText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export interface BrilliantLessonPlayerProps {
  topic: Topic;
  note: SubtopicNote;
  nextNote: SubtopicNote | null;
  isCompleted: boolean;
  pinnedFormulaIds: readonly string[];
  onToggleComplete: () => void;
  onToggleFormulaPin: (formulaId: string) => void;
  onExitToReading: () => void;
}

/**
 * Brilliant.org-Inspired Active Step-by-Step Course Player (`โหมดเรียนทีละด่าน`).
 * Every stage involves active participation (3b1b visual intuition check, hands-on SVG discovery,
 * active-recall formula drill, step-by-step worked example, and live concept checks) with honest
 * XP awarded ONLY for completed checkpoints—never free passive clicks.
 */
export function BrilliantLessonPlayer({
  topic,
  note,
  nextNote,
  isCompleted,
  pinnedFormulaIds,
  onToggleComplete,
  onToggleFormulaPin,
  onExitToReading,
}: BrilliantLessonPlayerProps) {
  const growth = useOptionalGrowth();
  const awardedStagesRef = useRef<Set<string>>(new Set());

  const [stageIdx, setStageIdx] = useState(0);
  const [intuitionChoice, setIntuitionChoice] = useState<string | null>(null);
  const [discoverySolved, setDiscoverySolved] = useState(false);
  const [recallHidden, setRecallHidden] = useState(true);
  const [recallClaimed, setRecallClaimed] = useState(false);
  const [activeConceptIdx, setActiveConceptIdx] = useState(0);

  const intuition = TOPIC_INTUITION_PROMPTS[topic.id];
  const intuitionSolved = intuitionChoice === intuition.correctId;

  const awardStageXpOnce = useCallback(
    (stageKey: 'intuition' | 'discovery' | 'recall', amount: number) => {
      const fullKey = `${note.id}:${stageKey}`;
      if (awardedStagesRef.current.has(fullKey)) return;
      awardedStagesRef.current.add(fullKey);
      growth?.addXp(amount);
    },
    [growth, note.id],
  );

  const handleSelectIntuition = useCallback(
    (optId: string) => {
      setIntuitionChoice(optId);
      if (optId === intuition.correctId) {
        awardStageXpOnce('intuition', 20);
      }
    },
    [awardStageXpOnce, intuition.correctId],
  );

  const handleDiscoverySolved = useCallback(() => {
    setDiscoverySolved(true);
    awardStageXpOnce('discovery', 25);
  }, [awardStageXpOnce]);

  const handleClaimRecall = useCallback(() => {
    setRecallClaimed(true);
    awardStageXpOnce('recall', 15);
  }, [awardStageXpOnce]);

  const earnedXp =
    (intuitionSolved ? 20 : 0) +
    (discoverySolved ? 25 : 0) +
    (recallClaimed ? 15 : 0);

  const maxXp = 60;

  const stages = useMemo<LessonStage[]>(() => {
    const list: LessonStage[] = [
      {
        id: 'visual-intuition',
        labelTh: '1. ภาพ 3b1b',
        render: () => (
          <div className="brilliant-stage-body">
            <div className="brilliant-stage-tag-row">
              <Badge variant="cobalt" size="sm">
                ด่านที่ 1 · สร้างภาพจำก่อนจำสูตร (+20 XP)
              </Badge>
            </div>
            <VisualProofCinema topicId={topic.id} headingLevel="h2" />

            <div className="brilliant-intuition-box" data-testid="brilliant-intuition-check">
              <p className="brilliant-intuition-box__eyebrow">คำถามเช็กความเข้าใจจากภาพ (ตอบถูกเพื่อรับ +20 XP)</p>
              <RichMathText as="p" text={intuition.questionTh} className="brilliant-intuition-box__q" />
              <div className="brilliant-intuition-options" role="radiogroup" aria-label="ตัวเลือกเช็กความเข้าใจจากแอนิเมชัน">
                {intuition.options.map((opt) => {
                  const picked = intuitionChoice === opt.id;
                  const isCorrectOpt = opt.id === intuition.correctId;
                  const stateClass = picked
                    ? isCorrectOpt
                      ? 'is-correct'
                      : 'is-wrong'
                    : '';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`brilliant-intuition-opt ${stateClass}`}
                      aria-pressed={picked}
                      onClick={() => handleSelectIntuition(opt.id)}
                    >
                      <RichMathText text={opt.labelTh} />
                    </button>
                  );
                })}
              </div>
              {intuitionChoice ? (
                <div
                  className={`brilliant-intuition-feedback ${intuitionSolved ? 'is-correct' : 'is-wrong'}`}
                  role="status"
                >
                  <RichMathText
                    text={intuitionSolved ? intuition.feedbackCorrectTh : intuition.feedbackWrongTh}
                  />
                </div>
              ) : null}
            </div>
          </div>
        ),
      },
      {
        id: 'discovery',
        labelTh: '2. ทดลองสด',
        render: () => (
          <div className="brilliant-stage-body">
            <div className="brilliant-stage-tag-row">
              <Badge variant={discoverySolved ? 'emerald' : 'amber'} size="sm">
                {discoverySolved
                  ? '✓ ผ่านด่านทดลองแล้ว (+25 XP)'
                  : DISCOVERY_STAGE_BADGE[topic.id]}
              </Badge>
            </div>
            <GuidedMicroChallenge
              topicId={topic.id}
              onSolved={handleDiscoverySolved}
            />
          </div>
        ),
      },
      {
        id: 'active-recall-core',
        labelTh: '3. แก่น & สูตร',
        render: () => (
          <div className="brilliant-stage-body">
            <div className="brilliant-stage-tag-row">
              <Badge variant={recallClaimed ? 'emerald' : 'cobalt'} size="sm">
                {recallClaimed
                  ? '✓ ทบทวนแก่นและสูตรครบแล้ว (+15 XP)'
                  : 'ด่าน Active Recall · ทดสอบจำสูตรสำคัญ (+15 XP)'}
              </Badge>
            </div>
            <h2 className="brilliant-card__heading">แก่นหลักและสูตรต้องจำของบทย่อยนี้</h2>

            {note.formulaCards.length > 0 ? (
              <div className="brilliant-recall-wrap">
                <div className="brilliant-recall-bar">
                  <span className="brilliant-recall-hint">
                    {recallHidden
                      ? 'ลองนึกสูตรในหัวก่อน แล้วกดปุ่มเปิดเฉลยเพื่อเช็กความแม่นยำ'
                      : 'ตรวจความถูกต้องกับสิ่งที่คุณนึกไว้ แล้วกดยืนยันเพื่อรับ XP'}
                  </span>
                  <div className="brilliant-recall-actions">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={recallHidden ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
                      onClick={() => setRecallHidden((h) => !h)}
                    >
                      {recallHidden ? 'เปิดเฉลยสูตร' : 'ซ่อนสูตรทดสอบอีกรอบ'}
                    </Button>
                    {!recallHidden && !recallClaimed ? (
                      <Button
                        variant="emerald"
                        size="sm"
                        leftIcon={<CheckCircle2 size={15} aria-hidden="true" />}
                        onClick={handleClaimRecall}
                      >
                        จำแม่นแล้ว (+15 XP)
                      </Button>
                    ) : null}
                  </div>
                </div>

                {recallHidden ? (
                  <div className="brilliant-recall-cards">
                    {note.formulaCards.map((fc) => (
                      <div key={fc.id} className="brilliant-recall-prompt">
                        <span className="brilliant-recall-prompt__badge">ทดสอบความจำ</span>
                        <p className="brilliant-recall-prompt__title">
                          <RichMathText text={fc.titleTh} />
                        </p>
                        <p className="brilliant-recall-prompt__sub">สูตรนี้เขียนอย่างไร? กด “เปิดเฉลยสูตร” เพื่อตรวจ</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="formulas-grid">
                    {note.formulaCards.map((fc) => (
                      <FormulaCard
                        key={fc.id}
                        formula={fc}
                        topicLabelTh={topic.titleTh}
                        isPinned={pinnedFormulaIds.includes(fc.id)}
                        onTogglePin={onToggleFormulaPin}
                        headingLevel="h3"
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {/* Concise interactive tab switcher for core concept notes */}
            {note.sections.length > 0 ? (
              <div className="brilliant-concept-drawer">
                <div className="brilliant-concept-tabs" role="tablist" aria-label="หัวข้อย่อยเนื้อหา">
                  {note.sections.map((sec, idx) => (
                    <button
                      key={sec.id}
                      type="button"
                      role="tab"
                      aria-selected={activeConceptIdx === idx}
                      className={`brilliant-concept-tab ${activeConceptIdx === idx ? 'is-active' : ''}`}
                      onClick={() => setActiveConceptIdx(idx)}
                    >
                      <span>หัวข้อ {idx + 1}</span>
                    </button>
                  ))}
                </div>
                <div className="brilliant-concept-panel">
                  <h3 className="brilliant-concept-panel__title">
                    <RichMathText text={note.sections[Math.min(activeConceptIdx, note.sections.length - 1)].headingTh} />
                  </h3>
                  {note.sections[Math.min(activeConceptIdx, note.sections.length - 1)].blocks.map((block, idx) =>
                    renderStageBlock(block, idx),
                  )}
                </div>
              </div>
            ) : null}
          </div>
        ),
      },
    ];

    if (note.workedExamples.length > 0) {
      list.push({
        id: 'examples',
        labelTh: '4. ตัวอย่าง',
        render: () => (
          <div className="brilliant-stage-body">
            <div className="brilliant-stage-tag-row">
              <Badge variant="cobalt" size="sm">
                ฝึกไล่วิธีทำทีละขั้น (เปิดดูทีละขั้นเพื่อคิดตาม)
              </Badge>
            </div>
            <h2 className="brilliant-card__heading">ตัวอย่างโจทย์แนวข้อสอบจริง</h2>
            {note.workedExamples.map((ex) => (
              <WorkedExampleStepper key={ex.id} example={ex} />
            ))}
          </div>
        ),
      });
    }

    if (note.conceptChecks.length > 0) {
      list.push({
        id: 'checks',
        labelTh: '5. เช็กเข้าใจ',
        render: () => (
          <div className="brilliant-stage-body">
            <div className="brilliant-stage-tag-row">
              <Badge variant="emerald" size="sm">
                ด่านทดสอบความเข้าใจก่อนผ่านบท
              </Badge>
            </div>
            <h2 className="brilliant-card__heading">ทดสอบความเข้าใจด้วยตัวเอง</h2>
            {note.conceptChecks.map((check) => (
              <ConceptCheckCard key={check.id} check={check} />
            ))}
          </div>
        ),
      });
    }

    list.push({
      id: 'finish',
      labelTh: 'สรุปผล',
      render: () => (
        <div className="brilliant-complete">
          <div className="brilliant-complete__icon" aria-hidden="true">
            <Award size={36} />
          </div>
          <h2 className="brilliant-complete__title">สรุปผลการเรียนบทย่อยนี้</h2>
          <p className="brilliant-complete__xp-summary tabular-nums">
            คุณสะสม XP จากด่านโต้ตอบได้ <strong>{earnedXp} / {maxXp} XP</strong>
          </p>
          <p className="brilliant-complete__desc">
            หัวข้อ <strong><RichMathText text={note.titleTh} /></strong> —{' '}
            {earnedXp >= 45
              ? 'ยอดเยี่ยมมาก! คุณผ่านด่านโต้ตอบหลักครบแล้ว พร้อมลุยคลังโจทย์ A-Level ต่อได้ทันที'
              : 'คุณสามารถย้อนกลับไปเก็บด่านที่ยังไม่ได้ทำ หรือฝึกทำโจทย์จริงต่อได้ทันที'}
          </p>
          <div className="brilliant-complete__actions">
            {!isCompleted ? (
              <Button
                variant="emerald"
                size="md"
                leftIcon={<CheckCircle2 size={17} aria-hidden="true" />}
                onClick={onToggleComplete}
              >
                บันทึกว่าเรียนจบบทย่อยนี้แล้ว
              </Button>
            ) : (
              <Badge variant="emerald" size="md">
                ✓ บันทึกสถานะเรียนจบเรียบร้อยแล้ว
              </Badge>
            )}
            <Link
              to={buildPracticePath({ topic: topic.id, subtopic: note.id })}
              className="btn btn--primary btn--md"
            >
              <ClipboardList size={16} aria-hidden="true" />
              <span>ลุยคลังโจทย์หัวข้อนี้</span>
            </Link>
            {topic.featuredLabId ? (
              <Link to={buildLabPath(topic.featuredLabId)} className="btn btn--secondary btn--md">
                <FlaskConical size={16} aria-hidden="true" />
                <span>เปิดแล็บเต็มรูปแบบ</span>
              </Link>
            ) : null}
            {nextNote ? (
              <Link
                to={`${buildNotePath(topic.id, nextNote.id)}?mode=interactive`}
                className="btn btn--ghost btn--md"
              >
                <span>
                  บทย่อยถัดไป: <RichMathText text={nextNote.titleTh} />
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      ),
    });

    return list;
  }, [
    note,
    topic,
    nextNote,
    isCompleted,
    pinnedFormulaIds,
    onToggleComplete,
    onToggleFormulaPin,
    intuition,
    intuitionChoice,
    intuitionSolved,
    discoverySolved,
    recallHidden,
    recallClaimed,
    activeConceptIdx,
    earnedXp,
    handleSelectIntuition,
    handleDiscoverySolved,
    handleClaimRecall,
  ]);

  const safeIdx = Math.min(stageIdx, stages.length - 1);
  const currentStage = stages[safeIdx];

  const isStageCompleted = (id: string): boolean => {
    if (id === 'visual-intuition') return intuitionSolved;
    if (id === 'discovery') return discoverySolved;
    if (id === 'active-recall-core') return recallClaimed;
    return false;
  };

  const goTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(stages.length - 1, nextIdx));
    setStageIdx(clamped);
    if (clamped === stages.length - 1 && !isCompleted && earnedXp >= 20) {
      onToggleComplete();
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="brilliant-player" data-testid="brilliant-lesson-player">
      {/* Compact Brilliant-style Segmented Progress Bar + Honest XP Counter */}
      <div className="brilliant-player__topbar">
        <div className="brilliant-segments" role="tablist" aria-label="ความคืบหน้าด่านการเรียนรู้">
          {stages.map((stage, idx) => {
            const isCurrent = idx === safeIdx;
            const isPassed = isStageCompleted(stage.id);
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`ด่านที่ ${idx + 1}: ${stage.labelTh}`}
                title={stage.labelTh}
                className={`brilliant-segment ${isCurrent ? 'is-current' : isPassed ? 'is-passed' : ''}`}
                onClick={() => goTo(idx)}
              />
            );
          })}
        </div>

        <div className="brilliant-player__meta">
          <span className="brilliant-xp tabular-nums" data-testid="brilliant-xp-badge">
            <Sparkles size={14} aria-hidden="true" />
            <span>{earnedXp} / {maxXp} XP</span>
          </span>
          <span className="brilliant-step-count tabular-nums">
            ด่าน {safeIdx + 1} / {stages.length} · {currentStage.labelTh}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onExitToReading}>
            สลับเป็นชีทสรุปรวม
          </button>
        </div>
      </div>

      {/* Focused Active Stage Canvas */}
      <div className="brilliant-stage-card">{currentStage.render()}</div>

      {/* Clean Bottom Stepper Bar */}
      <div className="brilliant-player__footer">
        <Button
          variant="secondary"
          size="md"
          disabled={safeIdx === 0}
          leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
          onClick={() => goTo(safeIdx - 1)}
        >
          ด่านก่อนหน้า
        </Button>

        <span className="brilliant-footer-label">{currentStage.labelTh}</span>

        {safeIdx < stages.length - 1 ? (
          <Button
            variant="primary"
            size="md"
            data-testid="brilliant-next-stage-btn"
            rightIcon={<ArrowRight size={16} aria-hidden="true" />}
            onClick={() => goTo(safeIdx + 1)}
          >
            {safeIdx === stages.length - 2
              ? 'สรุปผลบทเรียน'
              : currentStage.id === 'discovery' && !discoverySolved
                ? 'ข้ามด่านนี้ (ยังไม่ได้ XP)'
                : 'ไปด่านถัดไป'}
          </Button>
        ) : (
          <Button variant="secondary" size="md" onClick={onExitToReading}>
            อ่านชีทสรุปฉบับเต็ม
          </Button>
        )}
      </div>
    </div>
  );
}

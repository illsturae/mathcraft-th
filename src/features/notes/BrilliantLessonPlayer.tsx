import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  Sparkles,
} from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import type { CalloutVariant, NoteBlock, SubtopicNote, Topic } from '../../types';
import { buildLabPath, buildNotePath, buildPracticePath } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { FormulaCard } from '../../components/math/FormulaCard';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import { ConceptCheckCard } from './ConceptCheckCard';
import { GuidedMicroChallenge } from './GuidedMicroChallenge';
import { VisualProofCinema } from './VisualProofCinema';
import { WorkedExampleStepper } from './WorkedExampleStepper';
import './notes.css';

interface LessonStage {
  id: string;
  labelTh: string;
  xp: number;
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
 * Brilliant.org-Inspired Interactive Step-by-Step Course Player (`โหมดเรียนทีละด่าน`).
 * Transforms any IPST 2560 Revision Note into focused bite-sized interactive stages with
 * segmented progress tracking, XP momentum, 3Blue1Brown visual proof, guided discovery,
 * step-by-step worked examples, and inline concept checks.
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
  const [stageIdx, setStageIdx] = useState(0);
  const [visitedMax, setVisitedMax] = useState(0);
  const [discoveryBonus, setDiscoveryBonus] = useState(false);

  const stages = useMemo<LessonStage[]>(() => {
    const list: LessonStage[] = [
      {
        id: 'visual-intro',
        labelTh: 'แอนิเมชัน 3b1b',
        xp: 15,
        render: () => (
          <div className="editorial-stack">
            <div className="brilliant-card__intro">
              <Badge variant="cobalt" size="sm">
                ด่านที่ 1 · สร้างภาพจำก่อนจำสูตร
              </Badge>
              <h2 className="brilliant-card__heading">ดูภาพรวม &amp; แอนิเมชันพิสูจน์เชิงภาพ</h2>
              <ul className="note-objectives__list">
                {note.learningObjectivesTh.map((obj, idx) => (
                  <li key={idx}>
                    <RichMathText text={obj} />
                  </li>
                ))}
              </ul>
            </div>
            <VisualProofCinema topicId={topic.id} headingLevel="h3" />
          </div>
        ),
      },
      {
        id: 'discovery',
        labelTh: 'ภารกิจทดลอง',
        xp: 25,
        render: () => (
          <div className="editorial-stack">
            <Badge variant="amber" size="sm">
              ด่านทดลองด้วยมือ · ปรับกราฟเพื่อปลดล็อก (+25 XP)
            </Badge>
            <GuidedMicroChallenge
              topicId={topic.id}
              onSolved={() => setDiscoveryBonus(true)}
            />
          </div>
        ),
      },
    ];

    for (const sec of note.sections) {
      list.push({
        id: `sec-${sec.id}`,
        labelTh: sec.headingTh.slice(0, 22),
        xp: 10,
        render: () => (
          <div className="editorial-stack">
            <Badge variant="neutral" size="sm">
              แนวคิดหลักตาม สสวท. 2560
            </Badge>
            <h2 className="brilliant-card__heading">
              <RichMathText text={sec.headingTh} />
            </h2>
            {sec.blocks.map((block, idx) => renderStageBlock(block, idx))}
          </div>
        ),
      });
    }

    if (note.formulaCards.length > 0) {
      list.push({
        id: 'formulas',
        labelTh: 'สูตรสำคัญ',
        xp: 10,
        render: () => (
          <div className="editorial-stack">
            <Badge variant="cobalt" size="sm">
              สูตรต้องจำสำหรับห้องสอบ A-Level
            </Badge>
            <h2 className="brilliant-card__heading">สูตรสำคัญประจำหัวข้อนี้</h2>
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
          </div>
        ),
      });
    }

    if (note.workedExamples.length > 0) {
      list.push({
        id: 'examples',
        labelTh: 'ตัวอย่างทีละขั้น',
        xp: 15,
        render: () => (
          <div className="editorial-stack">
            <Badge variant="cobalt" size="sm">
              ฝึกไล่วิธีทำทีละขั้น
            </Badge>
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
        labelTh: 'เช็กความเข้าใจ',
        xp: 20,
        render: () => (
          <div className="editorial-stack">
            <Badge variant="emerald" size="sm">
              ด่านทดสอบความเข้าใจก่อนผ่านบท
            </Badge>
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
      labelTh: 'สรุปผ่านด่าน',
      xp: 25,
      render: () => (
        <div className="brilliant-complete">
          <div className="brilliant-complete__icon" aria-hidden="true">
            <Award size={36} />
          </div>
          <h2 className="brilliant-complete__title">ยอดเยี่ยม! คุณเรียนครบทุกด่านของบทย่อยนี้แล้ว</h2>
          <p className="brilliant-complete__desc">
            คุณได้ทั้งภาพจำเชิงเรขาคณิตแบบ 3Blue1Brown การทดลองด้วยตัวเอง และเกณฑ์สอบ สสวท. ของหัวข้อ{' '}
            <strong>{note.titleTh}</strong> พร้อมลุยคลังโจทย์ A-Level ต่อได้ทันที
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
                <span>บทย่อยถัดไป: {nextNote.titleTh}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      ),
    });

    return list;
  }, [note, topic, nextNote, isCompleted, pinnedFormulaIds, onToggleComplete, onToggleFormulaPin]);

  const safeIdx = Math.min(stageIdx, stages.length - 1);
  const currentStage = stages[safeIdx];
  const earnedXp = stages
    .slice(0, Math.min(visitedMax + 1, stages.length))
    .reduce((sum, s) => sum + s.xp, 0) + (discoveryBonus ? 15 : 0);

  const goTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(stages.length - 1, nextIdx));
    setStageIdx(clamped);
    setVisitedMax((prev) => Math.max(prev, clamped));
    if (clamped === stages.length - 1 && !isCompleted) {
      onToggleComplete();
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="brilliant-player" data-testid="brilliant-lesson-player">
      {/* Top Brilliant-style Segmented Progress Bar + XP Counter */}
      <div className="brilliant-player__topbar">
        <div className="brilliant-segments" role="tablist" aria-label="ความคืบหน้าด่านการเรียนรู้">
          {stages.map((stage, idx) => {
            const isCurrent = idx === safeIdx;
            const isPassed = idx < safeIdx || idx <= visitedMax;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`ด่านที่ ${idx + 1}: ${stage.labelTh}`}
                title={`ด่านที่ ${idx + 1}: ${stage.labelTh}`}
                className={`brilliant-segment ${isCurrent ? 'is-current' : isPassed ? 'is-passed' : ''}`}
                onClick={() => goTo(idx)}
              />
            );
          })}
        </div>

        <div className="brilliant-player__meta">
          <span className="brilliant-xp tabular-nums">
            <Sparkles size={14} aria-hidden="true" />
            <span>+{earnedXp} XP</span>
          </span>
          <span className="brilliant-step-count tabular-nums">
            ด่าน {safeIdx + 1} / {stages.length}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onExitToReading}>
            สลับเป็นชีทสรุปรวม
          </button>
        </div>
      </div>

      {/* Focused Active Stage Canvas */}
      <div className="brilliant-stage-card">{currentStage.render()}</div>

      {/* Sticky Bottom Stepper Bar */}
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
            {safeIdx === stages.length - 2 ? 'สรุปผ่านบทเรียน' : 'ไปด่านถัดไป'}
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

import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Layers,
} from 'lucide-react';
import type { CalloutVariant, NoteBlock } from '../../types';
import { ROUTES, buildNotePath, buildPracticePath } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import type { ComponentProps } from 'react';
import { Callout } from '../../components/ui/Callout';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormulaCard } from '../../components/math/FormulaCard';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import {
  getNoteByTopicAndId,
  getNotesByTopic,
  getTopicById,
  matchesExamTrack,
} from '../../data/curriculum';
import { useProgress } from '../../storage';
import { BrilliantLessonPlayer } from './BrilliantLessonPlayer';
import { ConceptCheckCard } from './ConceptCheckCard';
import { EmbeddedLabSlot } from './EmbeddedLabSlot';
import { GuidedMicroChallenge } from './GuidedMicroChallenge';
import { NoteToc } from './NoteToc';
import { VisualProofCinema } from './VisualProofCinema';
import { WorkedExampleStepper } from './WorkedExampleStepper';
import './notes.css';

function mapCalloutVariant(variant: CalloutVariant): ComponentProps<typeof Callout>['variant'] {
  switch (variant) {
    case 'examiner-tip':
      return 'tip';
    case 'definition':
      return 'definition';
    case 'curriculum-note':
      return 'ipst';
  }
}

function renderNoteBlock(block: NoteBlock, index: number) {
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
        <Callout key={index} variant={mapCalloutVariant(block.variant)} title={block.titleTh}>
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

/**
 * Interactive Guided Revision Note Page (`/notes/:topicId/:subtopicId`, F16).
 * Combines SaveMyExams Reading View, Brilliant.org Step-by-Step Course Mode,
 * and 3Blue1Brown-style Animated Visual Proofs across all 18 IPST 2560 subtopics.
 */
export function RevisionNotePage() {
  const { topicId = '', subtopicId = '' } = useParams<{ topicId: string; subtopicId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    store,
    setActiveTrack,
    toggleSubtopicComplete,
    toggleSubtopicBookmark,
    toggleFormulaPin,
  } = useProgress();
  const [discoverySolvedMap, setDiscoverySolvedMap] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'reading' | 'interactive'>(() =>
    searchParams.get('mode') === 'interactive' ? 'interactive' : 'reading',
  );

  useEffect(() => {
    setViewMode(searchParams.get('mode') === 'interactive' ? 'interactive' : 'reading');
  }, [searchParams, topicId, subtopicId]);

  const switchViewMode = (nextMode: 'reading' | 'interactive') => {
    setViewMode(nextMode);
    const nextParams = new URLSearchParams(searchParams);
    if (nextMode === 'interactive') {
      nextParams.set('mode', 'interactive');
    } else {
      nextParams.delete('mode');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const topic = getTopicById(topicId);
  const note = getNoteByTopicAndId(topicId, subtopicId);

  const siblingNotes = useMemo(() => (topic ? getNotesByTopic(topic.id) : []), [topic]);

  if (!topic || !note) {
    return (
      <div data-testid="note-not-found">
        <header className="page-header">
          <p className="page-eyebrow">สรุปเนื้อหา · ไม่พบหน้าที่ระบุ</p>
          <h1 data-testid="page-heading">ไม่พบสรุปเนื้อหาที่คุณต้องการ</h1>
        </header>
        <EmptyState
          icon={<Compass size={26} strokeWidth={1.85} />}
          title="ไม่พบบทย่อยหรือบทเรียนที่ระบุในระบบ"
          description="เส้นทางนี้อาจสะกดไม่ถูกต้อง คุณสามารถกลับไปเลือกบทเรียนทั้งหมดจากหน้าสรุปเนื้อหาได้ทันที"
          action={
            <Link to={ROUTES.NOTES} className="btn btn--primary btn--md">
              กลับไปหน้าสรุปเนื้อหาทั้งหมด
            </Link>
          }
        />
      </div>
    );
  }

  const isCompleted = store.completedSubtopics.includes(note.id);
  const isBookmarked = store.bookmarkedSubtopics.includes(note.id);
  const isDiscoverySolved = Boolean(discoverySolvedMap[note.id]);
  const isTrackMismatch = !matchesExamTrack(note.examTrack, store.activeTrack);

  const currentIdx = siblingNotes.findIndex((n) => n.id === note.id);
  const prevNote = currentIdx > 0 ? siblingNotes[currentIdx - 1] : null;
  const nextNote = currentIdx >= 0 && currentIdx < siblingNotes.length - 1 ? siblingNotes[currentIdx + 1] : null;

  const leadingTocItems: Array<{ id: string; labelTh: string }> = [
    { id: 'note-visual-proof', labelTh: 'แอนิเมชันพิสูจน์ 3b1b' },
  ];
  const extraTocItems: Array<{ id: string; labelTh: string }> = [
    { id: 'note-guided-discovery', labelTh: 'ภารกิจทดลองก่อนจำสูตร' },
  ];
  if (note.formulaCards.length > 0) extraTocItems.push({ id: 'note-formulas', labelTh: 'สูตรสำคัญประจำหัวข้อ' });
  if (note.workedExamples.length > 0) extraTocItems.push({ id: 'note-examples', labelTh: 'ตัวอย่างโจทย์ทีละขั้น' });
  if (note.conceptChecks.length > 0) extraTocItems.push({ id: 'note-checks', labelTh: 'เช็กความเข้าใจทันที' });
  if (note.embeddedLab) extraTocItems.push({ id: 'embedded-interactive-lab', labelTh: 'ห้องทดลองโต้ตอบ' });

  const scrollToTarget = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div data-testid={`note-subtopic-${note.id}`}>
      {isTrackMismatch ? (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Callout variant="warning" title="บทเรียนนี้อยู่ในสาย A-Level คณิตศาสตร์ประยุกต์ 1 (รหัส 61)">
            <p style={{ margin: '0 0 var(--space-3)' }}>
              ขณะนี้คุณเลือกสาย <strong>A-Level คณิตศาสตร์ประยุกต์ 2 (รหัส 62)</strong> ซึ่งไม่ออกสอบบทนี้
              คุณสามารถสลับกลับไปสายคณิต 1 หรือกลับไปดูบทเรียนในสายคณิต 2 ได้ทันที
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setActiveTrack('a-level-math1')}
              >
                สลับเป็นสายคณิต 1 (61)
              </Button>
              <Link to={ROUTES.NOTES} className="btn btn--secondary btn--sm">
                ดูบทเรียนสายคณิต 2
              </Link>
            </div>
          </Callout>
        </div>
      ) : null}

      <header className={`page-header${viewMode === 'interactive' ? ' page-header--compact-brilliant' : ''}`}>
        <div className="chapter-card__meta">
          <Badge variant="cobalt" size="sm">
            {topic.titleTh} · {topic.gradeLevel}
          </Badge>
          {note.examWeightBadgeTh ? (
            <Badge variant="amber" size="sm">
              {note.examWeightBadgeTh}
            </Badge>
          ) : null}
          {viewMode === 'reading' ? (
            <Badge variant="neutral" size="sm">
              <Clock size={12} aria-hidden="true" /> อ่านประมาณ {note.readTimeMin} นาที
            </Badge>
          ) : null}
        </div>

        <h1 data-testid="page-heading">
          <RichMathText text={note.titleTh} />
        </h1>
        {viewMode === 'reading' && note.titleEn ? <p className="page-eyebrow">{note.titleEn}</p> : null}

        {viewMode === 'reading' ? (
          <div className="note-actions-bar">
            <Button
              variant={isCompleted ? 'primary' : 'secondary'}
              size="sm"
              data-testid="note-complete-btn"
              aria-pressed={isCompleted}
              leftIcon={<CheckCircle2 size={16} aria-hidden="true" />}
              onClick={() => toggleSubtopicComplete(note.id)}
            >
              {isCompleted ? 'เรียนจบแล้ว ✓' : 'ทำเครื่องหมายว่าเรียนจบแล้ว'}
            </Button>

            <Button
              variant={isBookmarked ? 'primary' : 'secondary'}
              size="sm"
              data-testid="note-bookmark-btn"
              aria-pressed={isBookmarked}
              leftIcon={<Bookmark size={16} aria-hidden="true" />}
              onClick={() => toggleSubtopicBookmark(note.id)}
            >
              {isBookmarked ? 'บุ๊กมาร์กแล้ว' : 'บุ๊กมาร์กหน้านี้'}
            </Button>

            <Link
              to={buildPracticePath({ topic: topic.id, subtopic: note.id })}
              className="btn btn--ghost btn--sm"
            >
              <ClipboardList size={15} aria-hidden="true" />
              <span>ฝึกทำโจทย์หัวข้อนี้</span>
            </Link>
          </div>
        ) : null}

        {/* SaveMyExams Reading Mode <-> Brilliant Step-by-Step Interactive Mode Switcher */}
        <div className="note-mode-switch" role="tablist" aria-label="เลือกรูปแบบการเรียน">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'reading'}
            data-testid="note-mode-reading"
            className={`note-mode-switch__btn ${viewMode === 'reading' ? 'is-active' : ''}`}
            onClick={() => switchViewMode('reading')}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>โหมดชีทสรุปรวม (SaveMyExams View)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'interactive'}
            data-testid="note-mode-brilliant"
            className={`note-mode-switch__btn ${viewMode === 'interactive' ? 'is-active' : ''}`}
            onClick={() => switchViewMode('interactive')}
          >
            <Layers size={15} aria-hidden="true" />
            <span>โหมดเรียนทีละด่าน (Brilliant Interactive Mode)</span>
          </button>
        </div>

        {viewMode === 'reading' ? (
          <div className="lesson-journey" role="navigation" aria-label="ขั้นตอนการเรียนบทย่อยนี้">
            <button
              type="button"
              className="lesson-journey__step is-done"
              onClick={() => scrollToTarget('note-visual-proof')}
            >
              <span>1. แอนิเมชัน 3b1b</span>
            </button>
            <button
              type="button"
              className={`lesson-journey__step ${isDiscoverySolved ? 'is-done' : ''}`}
              onClick={() => scrollToTarget('note-guided-discovery')}
            >
              <span>2. ทดลองสด {isDiscoverySolved ? '✓' : ''}</span>
            </button>
            <button
              type="button"
              className="lesson-journey__step"
              onClick={() => scrollToTarget('note-examples')}
            >
              <span>3. ตัวอย่างทีละขั้น</span>
            </button>
            <button
              type="button"
              className={`lesson-journey__step ${isCompleted ? 'is-done' : ''}`}
              onClick={() => scrollToTarget('note-checks')}
            >
              <span>4. เช็กความเข้าใจ {isCompleted ? '✓' : ''}</span>
            </button>
          </div>
        ) : null}
      </header>

      {viewMode === 'interactive' ? (
        <BrilliantLessonPlayer
          key={note.id}
          topic={topic}
          note={note}
          nextNote={nextNote}
          isCompleted={isCompleted}
          pinnedFormulaIds={store.pinnedFormulaIds}
          onToggleComplete={() => toggleSubtopicComplete(note.id)}
          onToggleFormulaPin={toggleFormulaPin}
          onExitToReading={() => switchViewMode('reading')}
        />
      ) : (
        <div className="note-layout">
          <div className="note-main">
            <section className="note-objectives" aria-labelledby="note-objectives-heading">
              <h2 id="note-objectives-heading" className="note-objectives__title">
                สิ่งที่ต้องรู้ในบทนี้ (Learning Objectives)
              </h2>
              <ul className="note-objectives__list">
                {note.learningObjectivesTh.map((obj, idx) => (
                  <li key={idx}>
                    <RichMathText text={obj} />
                  </li>
                ))}
              </ul>
            </section>

            <VisualProofCinema key={`cinema-${note.id}`} topicId={topic.id} headingLevel="h2" />

            {note.sections.map((section, sectionIdx) => (
              <div key={section.id} className="editorial-stack">
                <section
                  id={section.id}
                  className="note-section"
                  aria-labelledby={`sec-heading-${section.id}`}
                >
                  <h2 id={`sec-heading-${section.id}`} className="note-section__heading">
                    <RichMathText text={section.headingTh} />
                  </h2>
                  {section.blocks.map((block, idx) => renderNoteBlock(block, idx))}
                </section>
                {sectionIdx === 0 ? (
                  <GuidedMicroChallenge
                    key={`guided-${note.id}`}
                    topicId={topic.id}
                    onSolved={() =>
                      setDiscoverySolvedMap((prev) => ({ ...prev, [note.id]: true }))
                    }
                  />
                ) : null}
              </div>
            ))}

          {note.formulaCards.length > 0 ? (
            <section id="note-formulas" className="editorial-stack" aria-labelledby="note-formulas-heading">
              <h2 id="note-formulas-heading" className="note-section__heading">
                สูตรสำคัญประจำหัวข้อ
              </h2>
              <div className="formulas-grid">
                {note.formulaCards.map((fc) => (
                  <FormulaCard
                    key={fc.id}
                    formula={fc}
                    topicLabelTh={topic.titleTh}
                    isPinned={store.pinnedFormulaIds.includes(fc.id)}
                    onTogglePin={toggleFormulaPin}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {note.workedExamples.length > 0 ? (
            <section id="note-examples" className="editorial-stack" aria-labelledby="note-examples-heading">
              <h2 id="note-examples-heading" className="note-section__heading">
                ตัวอย่างโจทย์และวิธีทำทีละขั้น
              </h2>
              {note.workedExamples.map((example) => (
                <WorkedExampleStepper key={example.id} example={example} />
              ))}
            </section>
          ) : null}

          {note.conceptChecks.length > 0 ? (
            <section id="note-checks" className="editorial-stack" aria-labelledby="note-checks-heading">
              <h2 id="note-checks-heading" className="note-section__heading">
                แบบเช็กความเข้าใจทันที
              </h2>
              {note.conceptChecks.map((check) => (
                <ConceptCheckCard key={check.id} check={check} />
              ))}
            </section>
          ) : null}

          {note.embeddedLab ? <EmbeddedLabSlot labRef={note.embeddedLab} /> : null}

          <nav className="note-footer-nav" aria-label="นำทางระหว่างบทย่อย">
            <div>
              {prevNote ? (
                <Link
                  to={buildNotePath(topic.id, prevNote.id)}
                  className="btn btn--secondary btn--sm"
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>
                    ก่อนหน้า: <RichMathText text={prevNote.titleTh} />
                  </span>
                </Link>
              ) : (
                <Link to={ROUTES.NOTES} className="btn btn--ghost btn--sm">
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>กลับไปรวมสรุปเนื้อหา</span>
                </Link>
              )}
            </div>

            <div>
              {nextNote ? (
                <Link
                  to={buildNotePath(topic.id, nextNote.id)}
                  className="btn btn--primary btn--sm"
                >
                  <span>
                    ถัดไป: <RichMathText text={nextNote.titleTh} />
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  to={buildPracticePath({ topic: topic.id })}
                  className="btn btn--primary btn--sm"
                >
                  <span>ฝึกทำโจทย์บทนี้ ({topic.titleTh})</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </div>
          </nav>
        </div>

        <NoteToc
          sections={note.sections}
          leadingItems={leadingTocItems}
          extraItems={extraTocItems}
        />
      </div>
      )}
    </div>
  );
}

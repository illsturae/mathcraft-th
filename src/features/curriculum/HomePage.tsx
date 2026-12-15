import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, ClipboardList, FlaskConical, PenTool, Sigma, Timer } from 'lucide-react';
import {
  ROUTES,
  buildLabPath,
  buildNotePath,
  buildPracticePath,
} from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { RichMathText } from '../../components/math/RichMathText';
import {
  ALL_FLASHCARDS,
  ALL_NOTES,
  ALL_QUESTIONS,
  STRANDS,
  getExamTrackById,
  getNotesByTopic,
  getTopicsForTrack,
  matchesExamTrack,
} from '../../data/curriculum';
import { computeTopicMastery } from '../../engine';
import { useProgress } from '../../storage';
import { HeroInteractiveHook } from './HeroInteractiveHook';
import { TcasScorePredictor } from './TcasScorePredictor';
import './curriculum.css';

const MASTERY_BADGE_VARIANT: Record<'green' | 'amber' | 'red' | 'unrated', 'emerald' | 'amber' | 'crimson' | 'neutral'> = {
  green: 'emerald',
  amber: 'amber',
  red: 'crimson',
  unrated: 'neutral',
};

/**
 * Flagship Home & Curriculum Hub (`/`).
 * Combines a Brilliant-style first-3-seconds interactive math hook, TCAS Target Faculty
 * Score Predictor, and SaveMyExams-style IPST 2560 mastery map across all 4 official strands.
 */
export function HomePage() {
  const { store } = useProgress();
  const activeTrack = getExamTrackById(store.activeTrack);

  const visibleTopics = useMemo(
    () => getTopicsForTrack(store.activeTrack),
    [store.activeTrack],
  );

  const visibleNotes = useMemo(
    () => ALL_NOTES.filter((note) => matchesExamTrack(note.examTrack, store.activeTrack)),
    [store.activeTrack],
  );

  const visibleQuestions = useMemo(
    () => ALL_QUESTIONS.filter((q) => matchesExamTrack(q.examTrack, store.activeTrack)),
    [store.activeTrack],
  );

  const visibleFlashcards = useMemo(
    () => ALL_FLASHCARDS.filter((c) => matchesExamTrack(c.examTrack, store.activeTrack)),
    [store.activeTrack],
  );

  const completedSet = useMemo(() => new Set(store.completedSubtopics), [store.completedSubtopics]);
  const completedInTrack = visibleNotes.filter((n) => completedSet.has(n.id)).length;
  const attemptedInTrack = visibleQuestions.filter(
    (q) =>
      store.questionAttempts[q.id] &&
      store.questionAttempts[q.id].lastStatus !== 'revealed_only',
  ).length;
  const activeMistakes = Object.values(store.mistakeNotebook).filter((m) => !m.resolved).length;

  const visibleStrands = useMemo(() => {
    const topicIds = new Set(visibleTopics.map((t) => t.id));
    return STRANDS.filter((s) => s.topicIds.some((tid) => topicIds.has(tid))).sort(
      (a, b) => a.order - b.order,
    );
  }, [visibleTopics]);

  return (
    <div data-testid="home-page">
      <header className="flagship-hero">
        <div className="flagship-hero__grid">
          <div className="flagship-hero__copy">
            <p className="flagship-hero__eyebrow">
              {activeTrack.curriculumBasisTh} · {activeTrack.titleTh}
            </p>
            <h1 data-testid="page-heading" className="flagship-hero__title">
              พิชิตคณิตศาสตร์ A-Level ด้วยแล็บโต้ตอบ วิธีลัดห้องสอบ และกระดาษคำตอบ OMR จริง
            </h1>
            <p className="flagship-hero__lead">{activeTrack.descriptionTh}</p>

            <ul className="flagship-hero__proofs" aria-label="จุดเด่นสำคัญของ MathCraft TH">
              <li>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>เรียนแบบโต้ตอบทีละขั้นสไตล์ Brilliant + แอนิเมชันพิสูจน์สูตร 60fps แบบ 3Blue1Brown ครบ 6 บท</span>
              </li>
              <li>
                <PenTool size={15} aria-hidden="true" />
                <span>เฉลยรหัสเกณฑ์คะแนน SaveMyExams [M1]/[A1] · วิธีลัด 30 วิ · กระดาษทด iPad / Apple Pencil</span>
              </li>
              <li>
                <Timer size={15} aria-hidden="true" />
                <span>จับเวลาเฉลี่ย 3 นาที/ข้อ และโหมดจำลองสอบ 90 นาทีพร้อมตาราง OMR 0000.00</span>
              </li>
            </ul>

            <div className="flagship-hero__actions">
              <Link
                to={`${buildNotePath('sets', 'sets-operations')}?mode=interactive`}
                className="btn btn--primary btn--md flagship-hero__cta-primary"
                data-testid="home-start-brilliant-cta"
              >
                <BookOpen size={16} strokeWidth={2} aria-hidden="true" />
                <span>เริ่มเรียน Brilliant</span>
              </Link>
              <Link to={ROUTES.PRACTICE} className="btn btn--md flagship-hero__cta-secondary">
                <ClipboardList size={16} strokeWidth={2} aria-hidden="true" />
                <span>คลังโจทย์ &amp; OMR</span>
              </Link>
              <Link to={ROUTES.LABS} className="btn btn--md flagship-hero__cta-ghost">
                <FlaskConical size={16} strokeWidth={2} aria-hidden="true" />
                <span>3b1b &amp; 6 แล็บ</span>
              </Link>
            </div>
          </div>

          <HeroInteractiveHook />
        </div>
      </header>

      <TcasScorePredictor />

      <section className="curriculum-stats-row" aria-label="สรุปความก้าวหน้าในสายสอบปัจจุบัน">
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">ชีทสรุปที่เรียนจบแล้ว</span>
          <span className="curriculum-stat-card__value">
            {completedInTrack} / {visibleNotes.length} บทย่อย
          </span>
        </div>
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">โจทย์คัดสรรที่ทำแล้ว</span>
          <span className="curriculum-stat-card__value">
            {attemptedInTrack} / {visibleQuestions.length} ข้อ
          </span>
        </div>
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">แฟลชการ์ดจำสูตร</span>
          <span className="curriculum-stat-card__value">{visibleFlashcards.length} การ์ด</span>
        </div>
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">ข้อผิดพลาดรอทบทวน</span>
          <span className="curriculum-stat-card__value">{activeMistakes} ข้อ</span>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="home-loop-heading">
        <div className="editorial-section__header">
          <h2 id="home-loop-heading" className="editorial-section__title">
            วงจรการฝึกฝนแบบ SaveMyExams × Brilliant × 3Blue1Brown
          </h2>
          <Link to={ROUTES.FORMULAS} className="btn btn--secondary btn--sm">
            <Sigma size={15} strokeWidth={2} aria-hidden="true" />
            <span>คลังสูตร A-Level</span>
          </Link>
        </div>

        <div className="editorial-grid--2">
          <Link
            to={`${buildNotePath('sets', 'sets-operations')}?mode=interactive`}
            className="card card--surface card--pad-md card--interactive study-step-card"
          >
            <span className="study-step-card__num tabular-nums">1</span>
            <h3 className="study-step-card__title">เรียนสรุปแบบ Brilliant Interactive หรือ SaveMyExams</h3>
            <p className="study-step-card__desc">
              สลับได้ทั้งโหมดเรียนทีละด่านพร้อมเช็กความเข้าใจ Active Recall และโหมดชีทสรุปครบ {visibleNotes.length} บทย่อย
            </p>
          </Link>

          <Link
            to={ROUTES.LABS}
            className="card card--surface card--pad-md card--interactive study-step-card"
          >
            <span className="study-step-card__num tabular-nums">2</span>
            <h3 className="study-step-card__title">ดูพิสูจน์สูตร 3Blue1Brown &amp; ทดลองใน 6 แล็บ SVG</h3>
            <p className="study-step-card__desc">
              เล่นแอนิเมชันพิสูจน์ที่มาของสูตร 60fps แล้วลงมือลากจุดยอด วงกลมหนึ่งหน่วย เวนน์ ภาคตัดกรวย โค้งปกติ และรีมันน์แบบสดๆ
            </p>
          </Link>

          <Link
            to={ROUTES.PRACTICE}
            className="card card--surface card--pad-md card--interactive study-step-card"
          >
            <span className="study-step-card__num tabular-nums">3</span>
            <h3 className="study-step-card__title">ฝึกโจทย์เกณฑ์ SaveMyExams [M1]/[A1] &amp; วิธีลัด 30 วิ</h3>
            <p className="study-step-card__desc">
              คลังโจทย์ ก/ข/ค และตาราง OMR 0000.00 พร้อมกระดาษทด iPad จับเวลา 3 นาที/ข้อ และวิเคราะห์กับดักช้อยส์หลอก
            </p>
          </Link>

          <Link
            to={ROUTES.MOCK}
            className="card card--surface card--pad-md card--interactive study-step-card"
          >
            <span className="study-step-card__num tabular-nums">4</span>
            <h3 className="study-step-card__title">จำลองสอบจับเวลาและเทียบเกณฑ์คณะ</h3>
            <p className="study-step-card__desc">
              สอบจับเวลา 90 นาที พร้อมข้อ 0 (ชุดข้อสอบ) ระบบปักธงทบทวน และคำนวณคะแนนคาดการณ์เทียบคณะในฝัน
            </p>
          </Link>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="home-curriculum-heading">
        <div className="editorial-section__header">
          <h2 id="home-curriculum-heading" className="editorial-section__title">
            {visibleTopics.length} บทแกนหลัก High-ROI · {activeTrack.shortTitleTh} (ครอบคลุม{' '}
            {visibleStrands.length} สาระ สสวท. 2560)
          </h2>
          <Link to={ROUTES.PROGRESS} className="btn btn--secondary btn--sm">
            <span>ดูวิเคราะห์จุดแข็ง-จุดอ่อน</span>
          </Link>
        </div>

        {visibleStrands.map((strand) => {
          const strandTopics = visibleTopics
            .filter((t) => t.strandId === strand.id)
            .sort((a, b) => a.order - b.order);

          const gridClass =
            strandTopics.length === 1
              ? 'chapter-grid--single'
              : strandTopics.length === 2
                ? 'chapter-grid--pair'
                : 'editorial-grid';

          return (
            <div key={strand.id} className="strand-section">
              <div className="strand-section__header">
                <h3 className="strand-section__title">{strand.titleTh}</h3>
                <span className="strand-section__weight">
                  น้ำหนักข้อสอบ MyTCAS:{' '}
                  {store.activeTrack === 'a-level-math2' && strand.aLevelMath2WeightTh
                    ? strand.aLevelMath2WeightTh
                    : strand.aLevelMath1WeightTh}
                </span>
              </div>

              <div className={gridClass}>
                {strandTopics.map((topic) => {
                  const notes = getNotesByTopic(topic.id);
                  const doneCount = notes.filter((n) => completedSet.has(n.id)).length;
                  const mastery = computeTopicMastery(
                    topic.id,
                    [...ALL_QUESTIONS],
                    store.questionAttempts,
                  );
                  const isWideSingle = strandTopics.length === 1;

                  return (
                    <Card
                      key={topic.id}
                      as="article"
                      variant="surface"
                      padding="md"
                      className={`chapter-card${isWideSingle ? ' chapter-card--wide' : ''}`}
                    >
                      <div className="chapter-card__main">
                        <div className="chapter-card__meta">
                          <Badge variant="cobalt" size="sm">
                            {topic.gradeLevel}
                          </Badge>
                          <Badge variant={MASTERY_BADGE_VARIANT[mastery.status]} size="sm">
                            {mastery.statusLabelTh}
                          </Badge>
                          {topic.isHighRoi ? (
                            <Badge variant="emerald" size="sm">
                              บทน่าเก็บ
                            </Badge>
                          ) : null}
                        </div>

                        <h4 className="chapter-card__title">{topic.titleTh}</h4>
                        <RichMathText
                          as="p"
                          text={topic.descriptionTh}
                          className="chapter-card__desc"
                        />
                      </div>

                      {isWideSingle ? (
                        <div className="chapter-card__subtopics-preview">
                          <span className="chapter-card__subtopics-label">
                            บทย่อยในบทนี้ ({notes.length} บทย่อย)
                          </span>
                          <div className="chapter-card__subtopic-pills">
                            {notes.map((n) => (
                              <Link
                                key={n.id}
                                to={buildNotePath(topic.id, n.id)}
                                className="chapter-card__subtopic-pill"
                              >
                                <RichMathText text={n.titleTh} />
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <div className="chapter-card__footer">
                        <ProgressBar
                          value={doneCount}
                          max={notes.length}
                          label={`อ่านสรุปแล้ว ${doneCount}/${notes.length} บทย่อย`}
                          showPercentage={false}
                        />

                        <div className="chapter-card__links">
                          {notes[0] ? (
                            <Link
                              to={buildNotePath(topic.id, notes[0].id)}
                              className="btn btn--primary btn--sm"
                            >
                              อ่านสรุป
                            </Link>
                          ) : null}
                          {topic.featuredLabId ? (
                            <Link
                              to={buildLabPath(topic.featuredLabId)}
                              className="btn btn--secondary btn--sm"
                            >
                              เปิดแล็บ
                            </Link>
                          ) : null}
                          <Link
                            to={buildPracticePath({ topic: topic.id })}
                            className="btn btn--secondary btn--sm"
                          >
                            ฝึกโจทย์
                          </Link>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

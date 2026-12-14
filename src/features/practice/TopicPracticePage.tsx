import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, FilterX } from 'lucide-react';
import type { Difficulty, QuestionStatusFilter, QuestionType, TopicId } from '../../types';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ALL_QUESTIONS, TOPICS } from '../../data/curriculum';
import { useProgress } from '../../storage';
import { ProceduralDrillPanel } from './ProceduralDrillPanel';
import { QuestionCard } from './QuestionCard';
import './practice.css';

const VALID_TOPICS = new Set<string>(TOPICS.map((t) => t.id));
const VALID_DIFFS = new Set<string>(['easy', 'medium', 'hard']);
const VALID_TYPES = new Set<string>(['mcq5', 'numeric_fill']);
const VALID_STATUSES = new Set<string>(['all', 'unattempted', 'wrong', 'bookmarked']);

/**
 * Topic Questions Bank (`/practice`, F18 & F19).
 * Multi-facet filterable 60-question bank (48 MCQ5 + 12 OMR Numeric) + Procedural Drills.
 */
export function TopicPracticePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { store } = useProgress();

  const rawTopic = searchParams.get('topic') ?? 'all';
  const rawSubtopic = searchParams.get('subtopic') ?? 'all';
  const rawDiff = searchParams.get('difficulty') ?? 'all';
  const rawType = searchParams.get('type') ?? 'all';
  const rawStatus = searchParams.get('status') ?? 'all';
  const rawQuestionId = searchParams.get('question') ?? '';

  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>(() =>
    VALID_TOPICS.has(rawTopic) ? (rawTopic as TopicId) : 'all',
  );
  const [subtopicFilter, setSubtopicFilter] = useState<string>(() => rawSubtopic || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>(() =>
    VALID_DIFFS.has(rawDiff) ? (rawDiff as Difficulty) : 'all',
  );
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'all'>(() =>
    VALID_TYPES.has(rawType) ? (rawType as QuestionType) : 'all',
  );
  const [statusFilter, setStatusFilter] = useState<QuestionStatusFilter>(() =>
    VALID_STATUSES.has(rawStatus) ? (rawStatus as QuestionStatusFilter) : 'all',
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Sync if URL query params change via deep links (e.g. from Notes or Progress)
  useEffect(() => {
    const nextTopic = VALID_TOPICS.has(rawTopic) ? (rawTopic as TopicId) : 'all';
    const nextDiff = VALID_DIFFS.has(rawDiff) ? (rawDiff as Difficulty) : 'all';
    const nextType = VALID_TYPES.has(rawType) ? (rawType as QuestionType) : 'all';
    const nextStatus = VALID_STATUSES.has(rawStatus) ? (rawStatus as QuestionStatusFilter) : 'all';
    setTopicFilter(nextTopic);
    setSubtopicFilter(rawSubtopic || 'all');
    setDifficultyFilter(nextDiff);
    setTypeFilter(nextType);
    setStatusFilter(nextStatus);
    setActiveIndex(0);
  }, [rawTopic, rawSubtopic, rawDiff, rawType, rawStatus]);

  const filteredQuestions = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (subtopicFilter !== 'all' && q.subtopicId !== subtopicFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;

      if (statusFilter !== 'all') {
        const rec = store.questionAttempts[q.id];
        const isBookmarked =
          store.bookmarkedQuestions.includes(q.id) || Boolean(rec?.bookmarked);
        if (statusFilter === 'unattempted') {
          if (rec && rec.lastStatus !== 'revealed_only') return false;
        } else if (statusFilter === 'wrong') {
          if (!rec || rec.lastStatus !== 'wrong') return false;
        } else if (statusFilter === 'bookmarked') {
          if (!isBookmarked) return false;
        }
      }
      return true;
    });
  }, [
    topicFilter,
    subtopicFilter,
    difficultyFilter,
    typeFilter,
    statusFilter,
    store.questionAttempts,
    store.bookmarkedQuestions,
  ]);

  // Jump directly to a specific `?question=<id>` when linked from Bookmarks
  useEffect(() => {
    if (!rawQuestionId) return;
    const idx = filteredQuestions.findIndex((q) => q.id === rawQuestionId);
    if (idx >= 0) {
      setActiveIndex(idx);
    }
  }, [rawQuestionId, filteredQuestions]);

  const safeIndex =
    filteredQuestions.length === 0 ? 0 : Math.min(activeIndex, filteredQuestions.length - 1);
  const activeQuestion = filteredQuestions[safeIndex] ?? null;

  const handleClearFilters = () => {
    setTopicFilter('all');
    setSubtopicFilter('all');
    setDifficultyFilter('all');
    setTypeFilter('all');
    setStatusFilter('all');
    setActiveIndex(0);
    setSearchParams({}, { replace: true });
  };

  const proceduralTopic: TopicId = topicFilter === 'all' ? 'sets' : topicFilter;
  const proceduralDifficulty: Difficulty = difficultyFilter === 'all' ? 'medium' : difficultyFilter;

  return (
    <div data-testid="practice-page">
      <header className="page-header">
        <p className="page-eyebrow">
          Topic Questions Bank · {ALL_QUESTIONS.length} ข้อคัดสรร (48 ปรนัย + 12 ระบายตัวเลข OMR)
        </p>
        <h1 data-testid="page-heading">คลังโจทย์แยกบท A-Level คณิตศาสตร์</h1>
        <p className="page-lead">
          ฝึกทำโจทย์แยกตามบทเรียน ระดับความยาก และรูปแบบข้อสอบจริง พร้อมแป้นคณิตศาสตร์
          กระดาษคำตอบ OMR 6 หลัก คำใบ้เป็นลำดับ และเฉลยพร้อมเกณฑ์คะแนน
        </p>
      </header>

      <section className="practice-filters" aria-label="ตัวกรองคลังโจทย์">
        <div className="practice-filter-field">
          <label htmlFor="filter-topic">บทเรียน</label>
          <select
            id="filter-topic"
            className="practice-select"
            data-testid="practice-filter-topic"
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value as TopicId | 'all');
              setSubtopicFilter('all');
              setActiveIndex(0);
            }}
          >
            <option value="all">ทุกบทเรียน (ทั้งหมด)</option>
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.titleTh}
              </option>
            ))}
          </select>
        </div>

        <div className="practice-filter-field">
          <label htmlFor="filter-difficulty">ระดับความยาก</label>
          <select
            id="filter-difficulty"
            className="practice-select"
            data-testid="practice-filter-difficulty"
            value={difficultyFilter}
            onChange={(e) => {
              setDifficultyFilter(e.target.value as Difficulty | 'all');
              setActiveIndex(0);
            }}
          >
            <option value="all">ทุกระดับความยาก</option>
            <option value="easy">ง่าย</option>
            <option value="medium">ปานกลาง</option>
            <option value="hard">ยาก</option>
          </select>
        </div>

        <div className="practice-filter-field">
          <label htmlFor="filter-type">รูปแบบข้อสอบ</label>
          <select
            id="filter-type"
            className="practice-select"
            data-testid="practice-filter-type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as QuestionType | 'all');
              setActiveIndex(0);
            }}
          >
            <option value="all">ทุกรูปแบบ</option>
            <option value="mcq5">ปรนัย 5 ตัวเลือก</option>
            <option value="numeric_fill">ระบายตัวเลข OMR</option>
          </select>
        </div>

        <div className="practice-filter-field">
          <label htmlFor="filter-status">สถานะการทำ</label>
          <select
            id="filter-status"
            className="practice-select"
            data-testid="practice-filter-status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as QuestionStatusFilter);
              setActiveIndex(0);
            }}
          >
            <option value="all">ทั้งหมด</option>
            <option value="unattempted">ยังไม่ทำ</option>
            <option value="wrong">ทำผิด</option>
            <option value="bookmarked">บุ๊กมาร์กไว้</option>
          </select>
        </div>

        <div className="practice-filter-field">
          <Button
            variant="secondary"
            size="md"
            data-testid="practice-clear-filters"
            leftIcon={<FilterX size={15} aria-hidden="true" />}
            onClick={handleClearFilters}
          >
            ล้างตัวกรอง
          </Button>
        </div>
      </section>

      {filteredQuestions.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={26} strokeWidth={1.85} />}
          title="ไม่พบโจทย์ที่ตรงกับตัวกรองที่เลือก"
          description="ยังไม่มีข้อสอบในสถานะหรือเงื่อนไขนี้ ลองกดล้างตัวกรองเพื่อดูคลังโจทย์ทั้งหมด 60 ข้อ"
          action={
            <Button variant="primary" size="md" onClick={handleClearFilters}>
              ล้างตัวกรองทั้งหมด
            </Button>
          }
        />
      ) : (
        <>
          <nav className="practice-stepper-wrap" aria-label="เลือกข้อสอบในชุดที่กรอง">
            {filteredQuestions.map((q, idx) => {
              const rec = store.questionAttempts[q.id];
              const statusClass =
                rec?.lastStatus === 'correct'
                  ? 'practice-stepper-btn--correct'
                  : rec?.lastStatus === 'wrong'
                    ? 'practice-stepper-btn--wrong'
                    : '';
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`practice-stepper-btn ${statusClass}`}
                  data-testid={`practice-stepper-${idx}`}
                  aria-current={idx === safeIndex ? 'step' : undefined}
                  aria-label={`ข้อที่ ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {idx + 1}
                </button>
              );
            })}
          </nav>

          {activeQuestion ? (
            <QuestionCard
              key={activeQuestion.id}
              question={activeQuestion}
              questionNumber={safeIndex + 1}
              mode="practice"
            />
          ) : null}
        </>
      )}

      <ProceduralDrillPanel topicId={proceduralTopic} difficulty={proceduralDifficulty} />
    </div>
  );
}

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, Pin } from 'lucide-react';
import { buildNotePath, buildPracticePath } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Tabs, type TabItem } from '../../components/ui/Tabs';
import { FormulaCard } from '../../components/math/FormulaCard';
import { RichMathText } from '../../components/math/RichMathText';
import {
  ALL_FORMULAS,
  ALL_NOTES,
  ALL_QUESTIONS,
  getTopicById,
} from '../../data/curriculum';
import { useProgress } from '../../storage';
import './progress.css';

/**
 * Unified Bookmarks Hub rendered on `/progress` (F24):
 * - Tab 1 (`bookmarks-tab-notes`): Bookmarked Revision Notes
 * - Tab 2 (`bookmarks-tab-formulas`): Pinned Formulas
 * - Tab 3 (`bookmarks-tab-questions`): Bookmarked Questions
 */
export function BookmarksHubSection() {
  const {
    store,
    toggleSubtopicBookmark,
    toggleFormulaPin,
    toggleQuestionBookmark,
  } = useProgress();

  const bookmarkedNotes = useMemo(() => {
    const ids = new Set(store.bookmarkedSubtopics);
    return ALL_NOTES.filter((n) => ids.has(n.id));
  }, [store.bookmarkedSubtopics]);

  const pinnedFormulas = useMemo(() => {
    const ids = new Set(store.pinnedFormulaIds);
    return ALL_FORMULAS.filter((f) => ids.has(f.id));
  }, [store.pinnedFormulaIds]);

  const bookmarkedQuestions = useMemo(() => {
    const ids = new Set(store.bookmarkedQuestions);
    for (const [qid, rec] of Object.entries(store.questionAttempts)) {
      if (rec.bookmarked) ids.add(qid);
    }
    return ALL_QUESTIONS.filter((q) => ids.has(q.id));
  }, [store.bookmarkedQuestions, store.questionAttempts]);

  const tabItems: TabItem[] = [
    {
      id: 'notes',
      testId: 'bookmarks-tab-notes',
      label: `สรุปเนื้อหา (${bookmarkedNotes.length})`,
      content:
        bookmarkedNotes.length === 0 ? (
          <EmptyState
            icon={<Bookmark size={22} strokeWidth={1.85} />}
            title="ยังไม่มีสรุปเนื้อหาที่บุ๊กมาร์กไว้"
            description="กดปุ่มบุ๊กมาร์กบนหน้าสรุปเนื้อหาที่ต้องการเก็บไว้อ่านทบทวนภายหลัง"
          />
        ) : (
          <ul className="bookmarks-list">
            {bookmarkedNotes.map((note) => {
              const topic = getTopicById(note.topicId);
              return (
                <li key={note.id} className="bookmark-row">
                  <div>
                    <Badge variant="cobalt" size="sm">
                      {topic?.titleTh ?? note.topicId}
                    </Badge>
                    <p style={{ margin: '6px 0 0', fontWeight: 600 }}>
                      <RichMathText text={note.titleTh} />
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    <Link
                      to={buildNotePath(note.topicId, note.id)}
                      className="btn btn--primary btn--sm"
                    >
                      <span>เปิดอ่าน</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSubtopicBookmark(note.id)}
                    >
                      ลบออก
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ),
    },
    {
      id: 'formulas',
      testId: 'bookmarks-tab-formulas',
      label: `สูตรที่ปักหมุด (${pinnedFormulas.length})`,
      content:
        pinnedFormulas.length === 0 ? (
          <EmptyState
            icon={<Pin size={22} strokeWidth={1.85} />}
            title="ยังไม่มีสูตรที่ปักหมุดไว้"
            description="ปักหมุดสูตรสำคัญจากคลังสูตรหรือหน้าสรุปเนื้อหา เพื่อรวบรวมไว้ทบทวนก่อนสอบ"
          />
        ) : (
          <div className="formulas-grid">
            {pinnedFormulas.map((fc) => (
              <FormulaCard
                key={fc.id}
                formula={fc}
                topicLabelTh={getTopicById(fc.topicId)?.titleTh}
                isPinned={true}
                onTogglePin={toggleFormulaPin}
              />
            ))}
          </div>
        ),
    },
    {
      id: 'questions',
      testId: 'bookmarks-tab-questions',
      label: `โจทย์ที่บุ๊กมาร์ก (${bookmarkedQuestions.length})`,
      content:
        bookmarkedQuestions.length === 0 ? (
          <EmptyState
            icon={<Bookmark size={22} strokeWidth={1.85} />}
            title="ยังไม่มีโจทย์ที่บุ๊กมาร์กไว้"
            description="กดปุ่มบุ๊กมาร์กบนโจทย์ที่น่าสนใจในคลังโจทย์แยกบท เพื่อกลับมาทบทวนได้รวดเร็ว"
          />
        ) : (
          <ul className="bookmarks-list">
            {bookmarkedQuestions.map((q) => {
              const topic = getTopicById(q.topicId);
              const practiceHref = `${buildPracticePath({ topic: q.topicId })}&question=${encodeURIComponent(q.id)}`;
              return (
                <li
                  key={q.id}
                  className="bookmark-row"
                  data-testid={`bookmark-question-${q.id}`}
                >
                  <div style={{ flex: '1 1 280px', minWidth: 0 }}>
                    <Badge variant="cobalt" size="sm">
                      {topic?.titleTh ?? q.topicId}
                    </Badge>
                    <div style={{ marginTop: '6px' }}>
                      <RichMathText text={q.stemTh} className="note-prose-p" />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexShrink: 0 }}>
                    <Link to={practiceHref} className="btn btn--primary btn--sm">
                      เปิดฝึกโจทย์ข้อนี้
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleQuestionBookmark(q.id)}
                    >
                      ลบออก
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ),
    },
  ];

  return (
    <section className="editorial-section" aria-labelledby="bookmarks-hub-heading">
      <h2 id="bookmarks-hub-heading" className="editorial-section__title">
        ศูนย์รวมบุ๊กมาร์กและสูตรที่ปักหมุด
      </h2>
      <Tabs items={tabItems} defaultActiveId="notes" ariaLabel="หมวดหมู่บุ๊กมาร์ก" />
    </section>
  );
}

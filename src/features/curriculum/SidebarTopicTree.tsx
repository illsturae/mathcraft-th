import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { TopicId } from '../../types';
import { buildNotePath } from '../../app/routes';
import { RichMathText } from '../../components/math/RichMathText';
import {
  ALL_QUESTIONS,
  STRANDS,
  getNotesByTopic,
  getTopicsForTrack,
} from '../../data/curriculum';
import { computeTopicMastery } from '../../engine';
import { useProgress } from '../../storage';
import './curriculum.css';

export interface SidebarTopicTreeProps {
  onSelectSubtopic?: () => void;
}

/**
 * 3-Level IPST 2560 Curriculum Topic Tree (Strand -> Chapter -> Subtopic).
 * Dynamically scopes to active exam track (`a-level-math1` = 6 chapters / 18 notes;
 * `a-level-math2` = 3 chapters / 9 notes) with completion & mastery indicators.
 */
export function SidebarTopicTree({ onSelectSubtopic }: SidebarTopicTreeProps) {
  const { store } = useProgress();
  const location = useLocation();

  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});

  // Auto-expand the active topic when deep-linked directly to `/notes/:topicId/:subtopicId`
  useEffect(() => {
    const match = location.pathname.match(/^\/notes\/([^/]+)\/([^/]+)$/);
    if (match) {
      const activeTopicId = decodeURIComponent(match[1]);
      setExpandedTopics((prev) => (prev[activeTopicId] ? prev : { ...prev, [activeTopicId]: true }));
    }
  }, [location.pathname]);

  const visibleTopics = useMemo(
    () => getTopicsForTrack(store.activeTrack),
    [store.activeTrack],
  );

  const visibleTopicIds = useMemo(
    () => new Set<TopicId>(visibleTopics.map((t) => t.id)),
    [visibleTopics],
  );

  const visibleStrands = useMemo(
    () =>
      STRANDS.filter((strand) => strand.topicIds.some((tid) => visibleTopicIds.has(tid))).sort(
        (a, b) => a.order - b.order,
      ),
    [visibleTopicIds],
  );

  const completedSet = useMemo(
    () => new Set(store.completedSubtopics),
    [store.completedSubtopics],
  );

  const toggleTopic = (topicId: TopicId) => {
    setExpandedTopics((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  return (
    <nav className="topic-tree" aria-label="สารบัญบทเรียนตามสาระ สสวท. 2560">
      <p className="topic-tree__heading">สารบัญบทเรียน (สสวท. 2560)</p>

      {visibleStrands.map((strand) => {
        const strandTopics = visibleTopics
          .filter((topic) => topic.strandId === strand.id)
          .sort((a, b) => a.order - b.order);

        return (
          <div key={strand.id} className="topic-tree__strand">
            <div className="topic-tree__strand-title">{strand.titleTh}</div>
            <ul className="topic-tree__chapters">
              {strandTopics.map((topic) => {
                const isExpanded = Boolean(expandedTopics[topic.id]);
                const subtopics = getNotesByTopic(topic.id);
                const doneCount = subtopics.filter((note) => completedSet.has(note.id)).length;
                const mastery = computeTopicMastery(
                  topic.id,
                  [...ALL_QUESTIONS],
                  store.questionAttempts,
                );

                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      className="topic-tree__chapter-btn"
                      data-testid={`sidebar-topic-${topic.id}`}
                      aria-expanded={isExpanded}
                      onClick={() => toggleTopic(topic.id)}
                    >
                      <span className="topic-tree__chapter-left">
                        {isExpanded ? (
                          <ChevronDown size={15} strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <ChevronRight size={15} strokeWidth={2} aria-hidden="true" />
                        )}
                        <span className="topic-tree__chapter-title">{topic.titleTh}</span>
                      </span>
                      <span className="topic-tree__chapter-meta">
                        <span
                          className={`topic-tree__dot topic-tree__dot--${mastery.status}`}
                          title={mastery.statusLabelTh}
                          aria-hidden="true"
                        />
                        <span>
                          {doneCount}/{subtopics.length}
                        </span>
                      </span>
                    </button>

                    {isExpanded ? (
                      <ul className="topic-tree__subtopics">
                        {subtopics.map((note) => {
                          const targetPath = buildNotePath(topic.id, note.id);
                          const isActive = location.pathname === targetPath;
                          const isDone = completedSet.has(note.id);
                          return (
                            <li key={note.id}>
                              <Link
                                to={targetPath}
                                data-testid={`sidebar-subtopic-${note.id}`}
                                data-completed={isDone ? 'true' : 'false'}
                                className={`topic-tree__subtopic-link${isActive ? ' is-active' : ''}`}
                                aria-current={isActive ? 'page' : undefined}
                                onClick={onSelectSubtopic}
                              >
                                <RichMathText text={note.titleTh} />
                                {isDone ? (
                                  <span
                                    className="topic-tree__check"
                                    aria-label="เรียนจบแล้ว"
                                  >
                                    ✓
                                  </span>
                                ) : null}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pin, Printer } from 'lucide-react';
import type { TopicId } from '../../types';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormulaCard } from '../../components/math/FormulaCard';
import { ALL_FORMULAS, TOPICS, getTopicById } from '../../data/curriculum';
import { useProgress } from '../../storage';
import './notes.css';

type FormulaTab = 'all' | 'pinned';

/**
 * Printable Formula Cheat Sheet (`/formulas`, F17).
 * Supports chapter filtering, Pinned formulas tab with persistence, and clean `@media print` output.
 */
export function FormulaSheetPage() {
  const [searchParams] = useSearchParams();
  const { store, toggleFormulaPin } = useProgress();

  const initialTab: FormulaTab = searchParams.get('tab') === 'pinned' ? 'pinned' : 'all';
  const rawTopic = searchParams.get('topic') ?? 'all';
  const initialTopic: TopicId | 'all' = TOPICS.some((t) => t.id === rawTopic)
    ? (rawTopic as TopicId)
    : 'all';

  const [activeTab, setActiveTab] = useState<FormulaTab>(initialTab);
  const [selectedTopic, setSelectedTopic] = useState<TopicId | 'all'>(initialTopic);

  const pinnedSet = useMemo(() => new Set(store.pinnedFormulaIds), [store.pinnedFormulaIds]);

  const filteredFormulas = useMemo(() => {
    return ALL_FORMULAS.filter((fc) => {
      if (activeTab === 'pinned' && !pinnedSet.has(fc.id)) return false;
      if (selectedTopic !== 'all' && fc.topicId !== selectedTopic) return false;
      return true;
    });
  }, [activeTab, pinnedSet, selectedTopic]);

  const sectionHeadingTh =
    activeTab === 'pinned'
      ? `สูตรที่ปักหมุดไว้ (${filteredFormulas.length} สูตร)`
      : selectedTopic === 'all'
        ? `สูตรสำคัญครบทั้ง 6 บท (${filteredFormulas.length} สูตร)`
        : `สูตรประจำบท: ${getTopicById(selectedTopic)?.titleTh ?? ''} (${filteredFormulas.length} สูตร)`;

  return (
    <div data-testid="formulas-page">
      <header className="page-header">
        <p className="page-eyebrow">Formula Reference Sheet · มาตรฐาน สสวท. 2560 · พร้อมโหมดพิมพ์</p>
        <h1 data-testid="page-heading">คลังสูตร A-Level คณิตศาสตร์</h1>
        <p className="page-lead">
          รวมสูตรสำคัญ นิยาม และเงื่อนไขที่ห้ามลืมสำหรับห้องสอบจริง (A-Level ไม่แจกใบสูตร)
          ปักหมุดสูตรที่ต้องทบทวนบ่อยหรือกดพิมพ์เป็นชีทสรุปได้ทันที
        </p>
      </header>

      <div className="formulas-toolbar">
        <div className="formulas-toolbar__left">
          <div className="formulas-tabs" role="tablist" aria-label="มุมมองคลังสูตร">
            <button
              type="button"
              role="tab"
              className="formulas-tab-btn"
              aria-selected={activeTab === 'all'}
              onClick={() => setActiveTab('all')}
            >
              ทั้งหมด ({ALL_FORMULAS.length})
            </button>
            <button
              type="button"
              role="tab"
              className="formulas-tab-btn"
              aria-selected={activeTab === 'pinned'}
              onClick={() => setActiveTab('pinned')}
            >
              สูตรที่ปักหมุด ({store.pinnedFormulaIds.length})
            </button>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span className="track-picker__label">กรองตามบทเรียน</span>
            <select
              className="formulas-select"
              aria-label="กรองสูตรตามบทเรียน"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value as TopicId | 'all')}
            >
              <option value="all">ทุกบทเรียน (ทั้งหมด)</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.titleTh}
                </option>
              ))}
            </select>
          </label>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Printer size={15} aria-hidden="true" />}
          onClick={() => window.print()}
        >
          พิมพ์ชีทสรุปสูตร
        </Button>
      </div>

      <section aria-labelledby="formulas-list-heading">
        <h2 id="formulas-list-heading" className="editorial-section__title" style={{ marginBottom: 'var(--space-4)' }}>
          {sectionHeadingTh}
        </h2>

        {filteredFormulas.length === 0 ? (
          <EmptyState
            icon={<Pin size={24} strokeWidth={1.85} />}
            title={
              activeTab === 'pinned'
                ? 'ยังไม่มีสูตรที่ปักหมุดไว้'
                : 'ไม่พบสูตรที่ตรงกับตัวกรองที่เลือก'
            }
            description={
              activeTab === 'pinned'
                ? 'กดปุ่ม "ปักหมุด" บนการ์ดสูตรที่คุณต้องการเน้นทบทวน เพื่อรวมไว้ในแท็บนี้'
                : 'ลองเปลี่ยนตัวกรองบทเรียนกลับเป็น "ทั้งหมด"'
            }
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setActiveTab('all');
                  setSelectedTopic('all');
                }}
              >
                ดูสูตรทั้งหมด
              </Button>
            }
          />
        ) : (
          <div className="formulas-grid">
            {filteredFormulas.map((fc) => (
              <FormulaCard
                key={fc.id}
                formula={fc}
                topicLabelTh={getTopicById(fc.topicId)?.titleTh}
                isPinned={pinnedSet.has(fc.id)}
                onTogglePin={toggleFormulaPin}
                headingLevel="h3"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

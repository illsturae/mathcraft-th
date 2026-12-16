import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flame, Pin, Printer } from 'lucide-react';
import type { TopicId } from '../../types';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormulaCard } from '../../components/math/FormulaCard';
import { MathFormula } from '../../components/math/MathFormula';
import { ALL_FORMULAS, TOPICS, getTopicById } from '../../data/curriculum';
import { useProgress } from '../../storage';
import './notes.css';

type FormulaTab = 'all' | 'pinned' | 'cram7';

/**
 * Curated Top 10 Highest-ROI A-Level Formulas across all 6 chapters
 * for the 7-Day Pre-Exam Cram Mode (zero mutation to `ALL_FORMULAS`).
 */
export const CRAM7_HIGH_ROI_FORMULA_IDS: readonly string[] = [
  'sets-inclusion-exclusion-3',
  'quad-vertex-formula',
  'quad-discriminant-vieta',
  'trig-double-angle',
  'trig-cosine-law',
  'conics-ellipse-hyperbola',
  'stats-quartile-outlier',
  'stats-normal-z',
  'calc-derivative-tangent',
  'calc-definite-integral',
] as const;

const CRAM7_ID_SET = new Set<string>(CRAM7_HIGH_ROI_FORMULA_IDS);

/**
 * Printable Formula Cheat Sheet (`/formulas`, F17) + 7-Day Pre-Exam High-ROI Cram Mode.
 * Supports chapter filtering, Pinned formulas tab, 7-Day Cram tab, and clean `@media print` output.
 */
export function FormulaSheetPage() {
  const [searchParams] = useSearchParams();
  const { store, toggleFormulaPin } = useProgress();

  const rawTab = searchParams.get('tab');
  const initialTab: FormulaTab =
    rawTab === 'pinned' ? 'pinned' : rawTab === 'cram7' ? 'cram7' : 'all';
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
      if (activeTab === 'cram7' && !CRAM7_ID_SET.has(fc.id)) return false;
      if (selectedTopic !== 'all' && fc.topicId !== selectedTopic) return false;
      return true;
    });
  }, [activeTab, pinnedSet, selectedTopic]);

  const sectionHeadingTh =
    activeTab === 'pinned'
      ? `สูตรที่ปักหมุดไว้ (${filteredFormulas.length} สูตร)`
      : activeTab === 'cram7'
        ? selectedTopic === 'all'
          ? `โค้งสุดท้าย 7 วัน: 10 สูตร High-ROI ออกสอบทุกปีครบ 6 บท (${filteredFormulas.length} สูตร)`
          : `โค้งสุดท้าย 7 วัน · ${getTopicById(selectedTopic)?.titleTh ?? ''} (${filteredFormulas.length} สูตร)`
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
          ปักหมุดสูตรที่ต้องทบทวนบ่อย สลับเข้าโหมดโค้งสุดท้าย 7 วัน หรือกดพิมพ์เป็นชีทสรุปได้ทันที
        </p>
      </header>

      <div className="formulas-toolbar">
        <div className="formulas-toolbar__left">
          <div className="formulas-tabs" role="tablist" aria-label="มุมมองคลังสูตร">
            <button
              type="button"
              role="tab"
              className="formulas-tab-btn"
              data-testid="formulas-tab-all"
              aria-selected={activeTab === 'all'}
              onClick={() => setActiveTab('all')}
            >
              ทั้งหมด ({ALL_FORMULAS.length})
            </button>
            <button
              type="button"
              role="tab"
              className="formulas-tab-btn"
              data-testid="formulas-tab-pinned"
              aria-selected={activeTab === 'pinned'}
              onClick={() => setActiveTab('pinned')}
            >
              สูตรที่ปักหมุด ({store.pinnedFormulaIds.length})
            </button>
            <button
              type="button"
              role="tab"
              className="formulas-tab-btn formulas-tab-btn--cram"
              data-testid="formulas-tab-cram7"
              aria-selected={activeTab === 'cram7'}
              onClick={() => setActiveTab('cram7')}
            >
              <Flame size={14} aria-hidden="true" />
              <span>โค้งสุดท้าย 7 วัน (10 สูตรออกทุกปี)</span>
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

      {activeTab === 'cram7' ? (
        <Callout
          variant="tip"
          title="กติกาจำสูตร 7 วันสุดท้ายก่อนเข้าห้องสอบ A-Level"
          className="formulas-cram-callout"
          data-testid="formulas-cram7-callout"
        >
          <ul className="formulas-cram-rules">
            <li>
              <strong>วันที่ 1–2 (เช็กความแม่นยำเงื่อนไข):</strong> ท่องให้คล่องทั้งตัวสูตรและเงื่อนไขขอบเขต เช่น
              ตำแหน่งควอร์ไทล์แบบ สสวท. 2560 (<MathFormula latex="p_r = \frac{r(n+1)}{4}" />) และเงื่อนไข{' '}
              <MathFormula latex="a > 0" />
            </li>
            <li>
              <strong>วันที่ 3–5 (เขียนจากความจำ 10 นาที/เช้า):</strong> ปิดหน้าจอแล้วลองเขียน 10 สูตรนี้ลงกระดาษเปล่าให้ครบทั้ง 6 บท
              หากสูตรไหนติดขัดให้กด “ปักหมุด” ไว้ทบทวนซ้ำก่อนนอน
            </li>
            <li>
              <strong>วันที่ 6–7 (จำลองจับเวลาจริง):</strong> งดอัดเนื้อหาใหม่ ทวนเฉพาะ 10 สูตรแกนหลักนี้ควบคู่กับ Mini-Mock
              เพื่อดึงความมั่นใจและลดอาการตื่นสนามสอบ
            </li>
          </ul>
        </Callout>
      ) : null}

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

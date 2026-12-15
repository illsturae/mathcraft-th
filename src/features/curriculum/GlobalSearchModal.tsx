import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import type { SearchResultKind } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { RichMathText } from '../../components/math/RichMathText';
import { ALL_NOTES, SEARCH_CORPUS } from '../../data/curriculum';
import { LAB_CATALOG } from '../interactives';
import { buildLabPath, buildNotePath, ROUTES } from '../../app/routes';
import { searchCurriculum } from '../../engine';
import './curriculum.css';

export interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const KIND_LABELS: Record<SearchResultKind, { labelTh: string; variant: 'cobalt' | 'emerald' | 'amber' | 'neutral' }> = {
  topic: { labelTh: 'บทเรียน', variant: 'cobalt' },
  note: { labelTh: 'สรุปเนื้อหา', variant: 'cobalt' },
  formula: { labelTh: 'คลังสูตร', variant: 'amber' },
  lab: { labelTh: 'แล็บโต้ตอบ', variant: 'emerald' },
  question: { labelTh: 'คลังโจทย์', variant: 'neutral' },
};

const QUICK_SUGGESTIONS = [
  {
    id: 'suggest-sets',
    kind: 'note' as const,
    titleTh: ALL_NOTES[0].titleTh,
    snippetTh: 'บทที่ 1 เซต — สับเซต พาวเวอร์เซต และการดำเนินการพื้นฐาน',
    route: buildNotePath('sets', ALL_NOTES[0].id),
  },
  {
    id: 'suggest-quad',
    kind: 'note' as const,
    titleTh: 'รูปมาตรฐาน รูปจุดยอด และพาราโบลา',
    snippetTh: 'บทที่ 2 ฟังก์ชันกำลังสอง — จุดยอด $(h, k)$ และดิสคริมิแนนต์',
    route: buildNotePath('functions-quadratic', 'quadratic-vertex-form'),
  },
  {
    id: 'suggest-calc',
    kind: 'note' as const,
    titleTh: 'อนุพันธ์ (ดิฟ) เส้นสัมผัส และค่าสุดขีดสัมพัทธ์',
    snippetTh: 'บทที่ 6 แคลคูลัสเบื้องต้น — ความชันและจุดวิกฤต',
    route: buildNotePath('calculus', 'derivatives-tangent'),
  },
  {
    id: 'suggest-lab-sets',
    kind: 'lab' as const,
    titleTh: LAB_CATALOG[0].titleTh,
    snippetTh: 'ทดลองแผนภาพเวนน์ 2–3 เซต และกฎเดอมอร์แกน',
    route: buildLabPath('lab-sets'),
  },
  {
    id: 'suggest-formulas',
    kind: 'formula' as const,
    titleTh: 'คลังสูตร A-Level คณิตศาสตร์ (พิมพ์ได้)',
    snippetTh: 'รวมสูตรสำคัญ สสวท. 2560 ครบทั้ง 6 บท',
    route: ROUTES.FORMULAS,
  },
];

/**
 * Bilingual Global Instant Search Modal (`Ctrl/Cmd+K`, F17).
 * Uses M2's Thai unspaced substring + bilingual synonym search engine (`searchCurriculum`).
 */
export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  const trimmed = query.trim();

  const results = useMemo(() => {
    if (!trimmed) return [];
    return searchCurriculum(trimmed, SEARCH_CORPUS).slice(0, 18);
  }, [trimmed]);

  const handleSelect = (route: string) => {
    onClose();
    setQuery('');
    navigate(route);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="ค้นหาเนื้อหา สูตร แล็บ และคลังโจทย์"
      description="รองรับคำค้นภาษาไทยและอังกฤษ เช่น ดิฟ, อนุพันธ์, เวนน์, asymptote, พาราโบลา หรือ ค่ามาตรฐาน Z"
      size="lg"
      testId="global-search-modal"
    >
      <div className="global-search__field">
        <Search size={18} strokeWidth={2} className="global-search__icon" aria-hidden="true" />
        <input
          type="search"
          className="global-search__input"
          data-testid="global-search-input"
          data-autofocus=""
          placeholder="พิมพ์คำค้น เช่น ดิฟ, พาราโบลา, เวนน์, asymptote, ค่ามาตรฐาน..."
          aria-label="ค้นหาเนื้อหาและสูตรคณิตศาสตร์"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div
        className="global-search__results"
        data-testid="global-search-results"
        role="region"
        aria-label="ผลการค้นหา"
      >
        {trimmed.length === 0 ? (
          QUICK_SUGGESTIONS.map((item) => {
            const meta = KIND_LABELS[item.kind];
            return (
              <button
                key={item.id}
                type="button"
                className="global-search__item"
                onClick={() => handleSelect(item.route)}
              >
                <div className="global-search__item-head">
                  <span className="global-search__item-title">
                    <RichMathText text={item.titleTh} />
                  </span>
                  <Badge variant={meta.variant} size="sm">
                    {meta.labelTh}
                  </Badge>
                </div>
                <span className="global-search__item-snippet">
                  <RichMathText text={item.snippetTh} />
                </span>
              </button>
            );
          })
        ) : results.length === 0 ? (
          <div className="global-search__empty">
            ไม่พบเนื้อหาที่ตรงกับคำค้นหา — ลองค้นหาด้วยคำอื่น เช่น ดิฟ, อนุพันธ์, พาราโบลา,
            เวนน์, asymptote หรือ ค่ามาตรฐาน
          </div>
        ) : (
          results.map((item) => {
            const meta = KIND_LABELS[item.kind];
            return (
              <button
                key={`${item.kind}-${item.id}`}
                type="button"
                className="global-search__item"
                onClick={() => handleSelect(item.route)}
              >
                <div className="global-search__item-head">
                  <span className="global-search__item-title">
                    <RichMathText text={item.titleTh} />
                  </span>
                  <Badge variant={meta.variant} size="sm">
                    {meta.labelTh}
                  </Badge>
                </div>
                <span className="global-search__item-snippet">
                  <RichMathText text={item.snippetTh} />
                </span>
              </button>
            );
          })
        )}
      </div>
    </Modal>
  );
}

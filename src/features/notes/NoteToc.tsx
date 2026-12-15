import type { NoteSection } from '../../types';
import { RichMathText } from '../../components/math/RichMathText';
import './notes.css';

export interface NoteTocProps {
  sections: readonly NoteSection[];
  leadingItems?: Array<{ id: string; labelTh: string }>;
  extraItems?: Array<{ id: string; labelTh: string }>;
}

/**
 * HashRouter-safe sticky Table of Contents.
 * Uses `<button>` + `scrollIntoView()` (never raw `<a href="#id">` links).
 */
export function NoteToc({ sections, leadingItems = [], extraItems = [] }: NoteTocProps) {
  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="note-toc" aria-label="สารบัญหัวข้อในหน้านี้">
      <p className="note-toc__title">สารบัญในหน้านี้</p>
      <ul className="note-toc__list">
        {leadingItems.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="note-toc__btn"
              data-testid={`note-toc-btn-${item.id}`}
              onClick={() => scrollToSection(item.id)}
            >
              <RichMathText text={item.labelTh} />
            </button>
          </li>
        ))}
        {sections.map((section) => (
          <li key={section.id}>
            <button
              type="button"
              className="note-toc__btn"
              data-testid={`note-toc-btn-${section.id}`}
              onClick={() => scrollToSection(section.id)}
            >
              <RichMathText text={section.headingTh} />
            </button>
          </li>
        ))}
        {extraItems.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="note-toc__btn"
              data-testid={`note-toc-btn-${item.id}`}
              onClick={() => scrollToSection(item.id)}
            >
              <RichMathText text={item.labelTh} />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

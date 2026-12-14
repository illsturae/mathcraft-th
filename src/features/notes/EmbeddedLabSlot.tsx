import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import type { EmbeddedLabRef } from '../../types';
import { buildLabPath } from '../../app/routes';
import { RichMathText } from '../../components/math/RichMathText';
import { getLabComponent } from '../interactives';
import './notes.css';

export interface EmbeddedLabSlotProps {
  labRef: EmbeddedLabRef;
}

/**
 * Renders a live M3 Interactive SVG Math Lab directly inside a Revision Note
 * in compact mode, alongside a full-screen deep-link CTA.
 */
export function EmbeddedLabSlot({ labRef }: EmbeddedLabSlotProps) {
  const LabComponent = getLabComponent(labRef.labId);

  return (
    <section
      id="embedded-interactive-lab"
      className="embedded-lab-slot"
      aria-labelledby="embedded-lab-heading"
    >
      <div className="embedded-lab-slot__header">
        <div>
          <h2 id="embedded-lab-heading" className="note-section__heading" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            ทดลองในห้องแล็บโต้ตอบ
          </h2>
          <RichMathText as="p" text={labRef.captionTh} className="embedded-lab-slot__caption" />
        </div>
        <Link
          to={buildLabPath(labRef.labId, labRef.presetId)}
          className="btn btn--secondary btn--sm"
        >
          <span>เปิดห้องแล็บเต็มจอ</span>
          <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <LabComponent initialPresetId={labRef.presetId} compact={true} />
    </section>
  );
}

import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Film, FlaskConical, PenTool } from 'lucide-react';
import type { LabId, TopicId } from '../../types';
import { ROUTES, buildLabPath, buildPracticePath } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { VisualProofCinema } from '../notes/VisualProofCinema';
import { LAB_CATALOG, getLabComponent, getLabDefinition, isLabId } from './InteractiveRegistry';
import './interactives.css';

type GalleryTrackFilter = 'all' | 'math1' | 'math2';

const CINEMA_CHAPTER_OPTIONS: ReadonlyArray<{ topicId: TopicId; labelTh: string }> = [
  { topicId: 'calculus', labelTh: 'แคลคูลัส (x² → 2x)' },
  { topicId: 'functions-quadratic', labelTh: 'กำลังสองสมบูรณ์' },
  { topicId: 'trig', labelTh: 'คลี่วงกลม sin θ' },
  { topicId: 'sets', labelTh: 'เวนน์ & เดอมอร์แกน' },
  { topicId: 'conics', labelTh: 'เชือกโฟกัสวงรี' },
  { topicId: 'statistics', labelTh: 'โค้งปกติ 68-95-99.7%' },
];

/** Clean geometric mini-SVG preview thumbnails for Gallery cards (pure CSS tokens, zero glow). */
function LabMiniPreview({ labId }: { labId: LabId }) {
  switch (labId) {
    case 'lab-sets':
      return (
        <svg viewBox="0 0 200 96" aria-hidden="true">
          <rect
            x="10"
            y="8"
            width="180"
            height="80"
            rx="4"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <circle cx="80" cy="48" r="28" fill="var(--graph-curve-1)" fillOpacity="0.18" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <circle cx="120" cy="48" r="28" fill="var(--graph-curve-4)" fillOpacity="0.22" stroke="var(--ink-primary)" strokeWidth="1.6" />
        </svg>
      );
    case 'lab-quadratic':
      return (
        <svg viewBox="0 0 200 96" aria-hidden="true">
          <line x1="16" y1="74" x2="184" y2="74" stroke="var(--graph-axis)" strokeWidth="1.2" />
          <line x1="100" y1="10" x2="100" y2="86" stroke="var(--graph-axis)" strokeWidth="1.2" />
          <line x1="112" y1="12" x2="112" y2="84" stroke="var(--graph-axis)" strokeWidth="1.2" strokeDasharray="4 3" />
          <path d="M 48 16 Q 112 106 176 16" fill="none" stroke="var(--graph-curve-1)" strokeWidth="2.4" />
          <circle cx="112" cy="61" r="4.5" fill="var(--accent-cobalt)" stroke="var(--bg-surface)" strokeWidth="1.5" />
        </svg>
      );
    case 'lab-trig':
      return (
        <svg viewBox="0 0 200 96" aria-hidden="true">
          <circle cx="48" cy="48" r="28" fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
          <line x1="48" y1="48" x2="72" y2="34" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <line x1="72" y1="48" x2="72" y2="34" stroke="var(--graph-curve-1)" strokeWidth="2.2" />
          <circle cx="72" cy="34" r="4" fill="var(--accent-cobalt)" />
          <line x1="92" y1="48" x2="188" y2="48" stroke="var(--graph-axis)" strokeWidth="1.2" />
          <path
            d="M 92 48 C 108 12, 124 12, 140 48 C 156 84, 172 84, 188 48"
            fill="none"
            stroke="var(--graph-curve-1)"
            strokeWidth="2.2"
          />
          <path
            d="M 92 20 C 108 20, 124 76, 140 76 C 156 76, 172 20, 188 20"
            fill="none"
            stroke="var(--graph-curve-2)"
            strokeWidth="1.8"
          />
        </svg>
      );
    case 'lab-conics':
      return (
        <svg viewBox="0 0 200 96" aria-hidden="true">
          <line x1="16" y1="48" x2="184" y2="48" stroke="var(--graph-axis)" strokeWidth="1.2" />
          <line x1="100" y1="10" x2="100" y2="86" stroke="var(--graph-axis)" strokeWidth="1.2" />
          <ellipse cx="100" cy="48" rx="64" ry="30" fill="none" stroke="var(--graph-curve-1)" strokeWidth="2.3" />
          <line x1="56" y1="48" x2="136" y2="23" stroke="var(--graph-curve-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="144" y1="48" x2="136" y2="23" stroke="var(--graph-curve-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx="56" cy="48" r="3.5" fill="var(--graph-curve-3)" />
          <circle cx="144" cy="48" r="3.5" fill="var(--graph-curve-3)" />
        </svg>
      );
    case 'lab-stats':
      return (
        <svg viewBox="0 0 200 96" aria-hidden="true">
          <line x1="16" y1="78" x2="184" y2="78" stroke="var(--graph-axis)" strokeWidth="1.2" />
          <path
            d="M 24 78 C 56 78, 72 16, 100 16 C 128 16, 144 78, 176 78 Z"
            fill="var(--accent-cobalt)"
            fillOpacity="0.2"
          />
          <path
            d="M 24 78 C 56 78, 72 16, 100 16 C 128 16, 144 78, 176 78"
            fill="none"
            stroke="var(--graph-curve-1)"
            strokeWidth="2.2"
          />
          <line x1="100" y1="16" x2="100" y2="78" stroke="var(--graph-axis)" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
      );
    case 'lab-calculus':
      return (
        <svg viewBox="0 0 200 96" aria-hidden="true">
          <line x1="16" y1="74" x2="184" y2="74" stroke="var(--graph-axis)" strokeWidth="1.2" />
          <rect x="44" y="54" width="22" height="20" fill="var(--graph-curve-4)" fillOpacity="0.25" stroke="var(--graph-curve-4)" strokeWidth="1" />
          <rect x="66" y="42" width="22" height="32" fill="var(--graph-curve-4)" fillOpacity="0.25" stroke="var(--graph-curve-4)" strokeWidth="1" />
          <rect x="88" y="28" width="22" height="46" fill="var(--graph-curve-4)" fillOpacity="0.25" stroke="var(--graph-curve-4)" strokeWidth="1" />
          <rect x="110" y="18" width="22" height="56" fill="var(--graph-curve-4)" fillOpacity="0.25" stroke="var(--graph-curve-4)" strokeWidth="1" />
          <path d="M 28 70 Q 100 44 166 12" fill="none" stroke="var(--graph-curve-1)" strokeWidth="2.3" />
          <line x1="94" y1="48" x2="168" y2="10" stroke="var(--graph-curve-2)" strokeWidth="1.8" />
        </svg>
      );
  }
}

/**
 * Interactive Math Labs Gallery (`/labs`) and Focused Lab Detail View (`/labs/:labId`, F08).
 * Supports `?preset=<presetId>` deep linking, track filtering, sibling lab switching,
 * and graceful Thai `<EmptyState>` recovery on invalid `:labId` routes.
 */
export function InteractiveLabsPage() {
  const { labId } = useParams<{ labId?: string }>();
  const [searchParams] = useSearchParams();
  const [trackFilter, setTrackFilter] = useState<GalleryTrackFilter>('all');
  const [cinemaTopic, setCinemaTopic] = useState<TopicId>('calculus');

  // 1. Focused Lab Detail Route (`/labs/:labId`)
  if (labId !== undefined) {
    if (!isLabId(labId)) {
      return (
        <div className="labs-page" data-testid="lab-not-found">
          <header className="page-header">
            <span className="page-eyebrow">ห้องทดลองโต้ตอบ</span>
            <h1 data-testid="page-heading">ไม่พบห้องทดลองที่ระบุ</h1>
          </header>

          <EmptyState
            icon={<FlaskConical size={26} strokeWidth={1.8} />}
            title="ไม่มีห้องทดลองคณิตศาสตร์ที่ตรงกับลิงก์นี้"
            description="คุณอาจพิมพ์ชื่อเส้นทางผิด หรือเลือกเปิดห้องทดลองทั้ง 6 บทเรียนได้จากหน้าคลังห้องทดลอง"
            action={
              <Link to={ROUTES.LABS} className="btn btn--primary btn--md">
                กลับไปดูห้องทดลองทั้ง 6 บท
              </Link>
            }
          />
        </div>
      );
    }

    const definition = getLabDefinition(labId)!;
    const LabComponent = getLabComponent(labId);
    const presetParam = searchParams.get('preset') ?? undefined;

    return (
      <div className="labs-page" data-testid="lab-detail-page">
        <div className="labs-detail-nav">
          <Link to={ROUTES.LABS} className="labs-back-link" data-testid="lab-back-to-gallery">
            <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
            <span>กลับไปห้องทดลองทั้งหมด</span>
          </Link>

          <Link
            to={buildPracticePath({ topic: definition.topicId })}
            className="btn btn--secondary btn--md"
          >
            <PenTool size={16} strokeWidth={2} aria-hidden="true" />
            <span>ฝึกทำโจทย์บทนี้</span>
          </Link>
        </div>

        <header className="page-header">
          <span className="page-eyebrow">
            ห้องทดลองโต้ตอบ · {definition.gradeLevel} ·{' '}
            {definition.examTrack === 'both' ? 'A-Level คณิต 1 & 2' : 'A-Level คณิต 1'}
          </span>
          <h1 data-testid="page-heading">{definition.titleTh}</h1>
          <p className="page-lead">{definition.shortDescriptionTh}</p>
        </header>

        <nav className="labs-switcher" aria-label="สลับห้องทดลองอื่น">
          {LAB_CATALOG.map((item) => (
            <Link
              key={item.id}
              to={buildLabPath(item.id)}
              className="labs-switcher__link"
              data-testid={`lab-switcher-${item.id}`}
              aria-current={item.id === definition.id ? 'page' : undefined}
            >
              {item.titleTh.replace(/^ห้องทดลอง/, '')}
            </Link>
          ))}
        </nav>

        <LabComponent
          key={`${definition.id}:${presetParam ?? ''}`}
          initialPresetId={presetParam}
          compact={false}
        />
      </div>
    );
  }

  // 2. Labs Gallery Route (`/labs`)
  const visibleLabs = LAB_CATALOG.filter((lab) => {
    if (trackFilter === 'all') return true;
    if (trackFilter === 'math1') return lab.examTrack === 'math1' || lab.examTrack === 'both';
    return lab.examTrack === 'math2' || lab.examTrack === 'both';
  });

  const math2Count = LAB_CATALOG.filter(
    (lab) => lab.examTrack === 'math2' || lab.examTrack === 'both',
  ).length;

  return (
    <div className="labs-page" data-testid="labs-gallery-page">
      <header className="page-header">
        <span className="page-eyebrow">Interactive Mathematical Labs · สสวท. 2560</span>
        <h1 data-testid="page-heading">ห้องทดลองคณิตศาสตร์โต้ตอบ</h1>
        <p className="page-lead">
          เรียนรู้คณิตศาสตร์ ม.ปลาย และเตรียมสอบ A-Level ผ่านห้องทดลองกราฟ SVG โต้ตอบได้ทั้ง 6 บท
          ปรับค่าพารามิเตอร์ ลากจุดบนกราฟ และเห็นการเปลี่ยนแปลงของสูตรแบบเรียลไทม์
        </p>
      </header>

      <div className="labs-filter-bar">
        <div className="lab-segmented" role="group" aria-label="กรองห้องทดลองตามวิชาสอบ A-Level">
          <button
            type="button"
            className="lab-segmented__btn"
            data-testid="labs-filter-all"
            aria-pressed={trackFilter === 'all'}
            onClick={() => setTrackFilter('all')}
          >
            ทั้งหมด ({LAB_CATALOG.length})
          </button>
          <button
            type="button"
            className="lab-segmented__btn"
            data-testid="labs-filter-math1"
            aria-pressed={trackFilter === 'math1'}
            onClick={() => setTrackFilter('math1')}
          >
            A-Level คณิต 1 ({LAB_CATALOG.length})
          </button>
          <button
            type="button"
            className="lab-segmented__btn"
            data-testid="labs-filter-math2"
            aria-pressed={trackFilter === 'math2'}
            onClick={() => setTrackFilter('math2')}
          >
            A-Level คณิต 2 ({math2Count})
          </button>
        </div>
      </div>

      <section className="labs-gallery-grid" aria-label="รายการห้องทดลองคณิตศาสตร์">
        {visibleLabs.map((lab) => (
          <Card
            key={lab.id}
            as="article"
            variant="surface"
            padding="md"
            interactive
            className="labs-card"
            data-testid={`lab-gallery-card-${lab.id}`}
          >
            <div className="labs-card__preview">
              <LabMiniPreview labId={lab.id} />
            </div>

            <div className="labs-card__badges">
              <Badge variant="neutral" size="sm">
                {lab.gradeLevel}
              </Badge>
              <Badge variant={lab.examTrack === 'both' ? 'emerald' : 'cobalt'} size="sm">
                {lab.examTrack === 'both' ? 'คณิต 1 & 2' : 'คณิต 1'}
              </Badge>
            </div>

            <div>
              <h2 className="labs-card__title">{lab.titleTh}</h2>
              <p className="labs-card__en">{lab.titleEn}</p>
            </div>

            <p className="labs-card__desc">{lab.shortDescriptionTh}</p>

            <ul className="labs-card__highlights">
              {lab.highlightsTh.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>

            <div className="labs-card__footer">
              <Link
                to={buildLabPath(lab.id)}
                className="btn btn--primary btn--md"
                data-testid={`lab-gallery-open-${lab.id}`}
              >
                <span>เปิดห้องทดลอง</span>
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>

              {lab.presets[0] ? (
                <Link
                  to={buildLabPath(lab.id, lab.presets[0].id)}
                  className="btn btn--ghost btn--md"
                >
                  ตัวอย่าง: {lab.presets[0].labelTh}
                </Link>
              ) : null}
            </div>
          </Card>
        ))}
      </section>

      <section
        className="labs-cinema-showcase"
        data-testid="labs-cinema-showcase"
        aria-labelledby="labs-cinema-heading"
      >
        <div className="labs-cinema-showcase__header">
          <span className="labs-cinema-showcase__eyebrow">
            <Film size={15} aria-hidden="true" />
            <span>3Blue1Brown Visual Proof Cinema · แอนิเมชันพิสูจน์ที่มาของสูตร 60fps</span>
          </span>
          <h2 id="labs-cinema-heading" className="labs-cinema-showcase__title">
            โรงภาพยนตร์พิสูจน์สูตรเชิงภาพ (เลือกชมครบทั้ง 6 บท)
          </h2>
          <p className="labs-cinema-showcase__lead">
            เห็นที่มาของสูตรคณิตศาสตร์ ม.ปลาย ด้วยตาก่อนลงมือปรับกราฟจริง — กดเล่น ลากแถบเวลา หรือกระโดดไปยังแต่ละฉากได้ทันที
          </p>
        </div>

        <div className="labs-cinema-tabs" role="group" aria-label="เลือกบทสำหรับแอนิเมชันพิสูจน์สูตร">
          {CINEMA_CHAPTER_OPTIONS.map((item) => (
            <button
              key={item.topicId}
              type="button"
              className="lab-preset-chip"
              data-testid={`labs-cinema-tab-${item.topicId}`}
              aria-pressed={cinemaTopic === item.topicId}
              onClick={() => setCinemaTopic(item.topicId)}
            >
              {item.labelTh}
            </button>
          ))}
        </div>

        <VisualProofCinema topicId={cinemaTopic} headingLevel="h3" />
      </section>
    </div>
  );
}

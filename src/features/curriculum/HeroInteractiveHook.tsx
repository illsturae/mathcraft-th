import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { buildLabPath } from '../../app/routes';
import { MathFormula } from '../../components/math/MathFormula';

interface HeroChallenge {
  id: 'tangent' | 'two-roots';
  titleTh: string;
  goalTh: string;
  targetK: number;
  initialK: number;
  successTh: string;
}

const CHALLENGES: readonly HeroChallenge[] = [
  {
    id: 'tangent',
    titleTh: 'ภารกิจที่ 1: รากซ้ำ',
    goalTh: 'ปรับค่า k ให้พาราโบลาแตะแกน x พอดี (Δ = 0)',
    targetK: 0,
    initialK: -3,
    successTh: 'ถูกต้อง! เมื่อ k = 0 จุดยอด (1, 0) แตะแกน x พอดี ทำให้ Δ = 0 (รากจริงซ้ำ 1 ค่า)',
  },
  {
    id: 'two-roots',
    titleTh: 'ภารกิจที่ 2: 2 รากจริง',
    goalTh: 'ปรับค่า k ให้กราฟตัดแกน x ที่ x = −1 และ x = 3',
    targetK: -4,
    initialK: 1,
    successTh: 'เป๊ะเลย! เมื่อ k = −4 จะได้ (x − 1)² = 4 ⇒ x = −1 หรือ x = 3 ทันทีโดยไม่ต้องกระจายสมการ',
  },
];

/**
 * First-3-Seconds Interactive Math Hook right inside the Flagship Hero.
 * Gives visitors an immediate Brilliant-style tactile "aha!" moment above the fold.
 */
export function HeroInteractiveHook() {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = CHALLENGES[challengeIdx];
  const [k, setK] = useState<number>(challenge.initialK);

  const a = 1;
  const h = 1;
  // f(x) = (x - 1)^2 + k = x^2 - 2x + (1 + k) => Δ = 4 - 4(1 + k) = -4k
  const disc = -4 * k;
  const isSolved = Math.abs(k - challenge.targetK) < 1e-6;

  const switchChallenge = (nextIdx: number) => {
    setChallengeIdx(nextIdx);
    setK(CHALLENGES[nextIdx].initialK);
  };

  // Coordinate mapping for crisp responsive SVG
  const W = 380;
  const H = 200;
  const xMin = -4.5;
  const xMax = 6.5;
  const yMin = -5.5;
  const yMax = 5.5;
  const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
  const sy = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;

  const pts: string[] = [];
  for (let x = xMin; x <= xMax; x += 0.12) {
    const y = a * (x - h) * (x - h) + k;
    if (y >= yMin - 2 && y <= yMax + 2) {
      pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
    }
  }

  const roots: number[] =
    disc > 1e-6
      ? [h - Math.sqrt(-k), h + Math.sqrt(-k)]
      : Math.abs(disc) < 1e-6
        ? [h]
        : [];

  const kLatex = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
  const eqLatex = `f(x) = (x - 1)^2${kLatex}`;

  return (
    <div className="hero-hook" data-testid="hero-interactive-hook">
      <div className="hero-hook__top">
        <div className="hero-hook__eyebrow">
          <Sparkles size={14} aria-hidden="true" />
          <span>ลองทดลองคณิตศาสตร์แบบโต้ตอบ (3 วินาที)</span>
        </div>
        <div className="hero-hook__tabs" role="tablist" aria-label="เลือกภารกิจทดลอง">
          {CHALLENGES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === challengeIdx}
              className={`hero-hook__tab ${idx === challengeIdx ? 'is-active' : ''}`}
              onClick={() => switchChallenge(idx)}
            >
              {item.titleTh}
            </button>
          ))}
        </div>
      </div>

      <p className="hero-hook__prompt">{challenge.goalTh}</p>

      <div className="hero-hook__canvas-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="hero-hook__svg"
          role="img"
          aria-label={`กราฟพาราโบลา f(x) = (x - 1)^2 + (${k})`}
        >
          {/* Subtle coordinate grid */}
          {[-3, -2, -1, 1, 2, 3, 4, 5].map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={sx(gx)}
              y1={0}
              x2={sx(gx)}
              y2={H}
              stroke="rgba(250, 248, 244, 0.08)"
              strokeWidth="1"
            />
          ))}
          {[-4, -2, 2, 4].map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={0}
              y1={sy(gy)}
              x2={W}
              y2={sy(gy)}
              stroke="rgba(250, 248, 244, 0.08)"
              strokeWidth="1"
            />
          ))}
          {/* Axes */}
          <line x1={0} y1={sy(0)} x2={W} y2={sy(0)} stroke="rgba(250, 248, 244, 0.4)" strokeWidth="1.5" />
          <line x1={sx(0)} y1={0} x2={sx(0)} y2={H} stroke="rgba(250, 248, 244, 0.4)" strokeWidth="1.5" />
          {/* Axis of symmetry */}
          <line
            x1={sx(h)}
            y1={0}
            x2={sx(h)}
            y2={H}
            stroke="rgba(253, 230, 138, 0.45)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          {/* Parabola curve */}
          <polyline
            fill="none"
            stroke={isSolved ? '#34D399' : '#93C5FD'}
            strokeWidth="3"
            strokeLinecap="round"
            points={pts.join(' ')}
          />
          {/* x-intercepts */}
          {roots.map((rx, idx) => (
            <g key={`root-${idx}`}>
              <circle cx={sx(rx)} cy={sy(0)} r="5" fill="#34D399" stroke="#101B32" strokeWidth="2" />
              <text
                x={sx(rx)}
                y={sy(0) + 18}
                fill="#FAF8F4"
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
              >
                {Number.isInteger(rx) ? rx : rx.toFixed(1)}
              </text>
            </g>
          ))}
          {/* Vertex point */}
          <circle cx={sx(h)} cy={sy(k)} r="6" fill="#F59E0B" stroke="#101B32" strokeWidth="2" />
          <text
            x={sx(h)}
            y={Math.min(H - 8, sy(k) + 20)}
            fill="#FDE68A"
            fontSize="12"
            fontWeight="700"
            textAnchor="middle"
          >
            ({h}, {k})
          </text>
          <text x={W - 16} y={sy(0) - 6} fill="#CBD5E1" fontSize="12">
            x
          </text>
          <text x={sx(0) + 8} y={14} fill="#CBD5E1" fontSize="12">
            y
          </text>
        </svg>
      </div>

      <div className="hero-hook__controls">
        <div className="hero-hook__formula-row">
          <span className="hero-hook__math-chip">
            <MathFormula latex={eqLatex} />
          </span>
          <span className="hero-hook__disc tabular-nums">
            Δ = <strong>{disc}</strong>
          </span>
        </div>

        <label className="hero-hook__slider-label">
          <span>เลื่อนค่า k (ระยะเลื่อนแกน y)</span>
          <strong className="tabular-nums">k = {k}</strong>
        </label>
        <input
          type="range"
          min={-5}
          max={4}
          step={0.5}
          value={k}
          aria-label="ปรับค่า k ของพาราโบลาตัวอย่าง"
          className="hero-hook__slider"
          onChange={(e) => setK(Number(e.target.value))}
        />
      </div>

      {isSolved ? (
        <div className="hero-hook__solved" role="status">
          <div className="hero-hook__solved-text">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{challenge.successTh}</span>
          </div>
          <Link to={buildLabPath('lab-quadratic')} className="hero-hook__lab-link">
            <span>เปิดแล็บเต็มรูปแบบ</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="hero-hook__hint-row">
          <span>
            {roots.length === 2
              ? `ตัดแกน x ที่ ${roots.map((r) => r.toFixed(1)).join(' และ ')}`
              : roots.length === 1
                ? 'สัมผัสแกน x พอดี 1 จุด (Δ = 0)'
                : 'กราฟลอยเหนือแกน x — ยังไม่มีจุดตัดแกน x'}
          </span>
          <Link to={buildLabPath('lab-quadratic')} className="hero-hook__lab-link">
            <span>ลองทั้ง 6 แล็บ</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import type { LabId, TopicId } from '../../types';
import { buildLabPath } from '../../app/routes';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import './notes.css';

const TOPIC_TO_LAB: Record<TopicId, LabId> = {
  sets: 'lab-sets',
  'functions-quadratic': 'lab-quadratic',
  trig: 'lab-trig',
  conics: 'lab-conics',
  statistics: 'lab-stats',
  calculus: 'lab-calculus',
};

// Standard normal CDF approximation (Abramowitz & Stegun) for live Z-curve discovery
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.39894228 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.35656378 + t * (1.78147794 + t * (-1.82125598 + t * 1.33027443))));
  return z >= 0 ? 1 - p : p;
}

export interface GuidedMicroChallengeProps {
  topicId: TopicId;
  onSolved?: () => void;
}

/**
 * Brilliant-style Inline Guided Discovery Checkpoint (`ภารกิจทดลองก่อนจำสูตร`).
 * Lets students manipulate a chapter-specific SVG visual right inside the Revision Note
 * before memorizing formulas.
 */
export function GuidedMicroChallenge({ topicId, onSolved }: GuidedMicroChallengeProps) {
  // Per-topic interactive state
  const [vennSelected, setVennSelected] = useState<string[]>([]);
  const [quadA, setQuadA] = useState<number>(1);
  const [quadK, setQuadK] = useState<number>(-1);
  const [trigDeg, setTrigDeg] = useState<number>(30);
  const [conicB, setConicB] = useState<number>(4);
  const [statZ, setStatZ] = useState<number>(0);
  const [calcX0, setCalcX0] = useState<number>(0);
  const [notifiedSolved, setNotifiedSolved] = useState<boolean>(false);

  const checkSolved = (): boolean => {
    switch (topicId) {
      case 'sets':
        return vennSelected.length === 1 && vennSelected[0] === 'outside';
      case 'functions-quadratic':
        return quadA < 0 && quadK === 3;
      case 'trig':
        return trigDeg === 150;
      case 'conics':
        return conicB === 3;
      case 'statistics':
        return Math.abs(statZ - 1.0) < 1e-6;
      case 'calculus':
        return Math.abs(calcX0 - 2.0) < 1e-6;
    }
  };

  const isSolved = checkSolved();

  useEffect(() => {
    if (isSolved && !notifiedSolved) {
      setNotifiedSolved(true);
      onSolved?.();
    }
  }, [isSolved, notifiedSolved, onSolved]);

  const handleReset = () => {
    setVennSelected([]);
    setQuadA(1);
    setQuadK(-1);
    setTrigDeg(30);
    setConicB(4);
    setStatZ(0);
    setCalcX0(0);
    setNotifiedSolved(false);
  };

  const renderInteractiveBody = () => {
    if (topicId === 'sets') {
      const toggleRegion = (reg: string) => {
        setVennSelected((prev) =>
          prev.includes(reg) ? prev.filter((r) => r !== reg) : [...prev, reg],
        );
      };
      const regions = [
        { id: 'onlyA', label: 'เฉพาะ A' },
        { id: 'both', label: 'A ∩ B' },
        { id: 'onlyB', label: 'เฉพาะ B' },
        { id: 'outside', label: 'นอกวง A และ B' },
      ];
      return (
        <div className="guided-discovery__grid">
          <svg viewBox="0 0 340 185" className="guided-discovery__svg" role="img" aria-label="แผนภาพเวนน์ทดลองเลือกบริเวณ">
            <rect
              x="8"
              y="8"
              width="324"
              height="169"
              rx="10"
              fill={vennSelected.includes('outside') ? '#BFDBFE' : '#FAF8F4'}
              stroke="#8A8173"
              strokeWidth="1.5"
              style={{ cursor: 'pointer' }}
              onClick={() => toggleRegion('outside')}
            />
            <circle
              cx="128"
              cy="95"
              r="56"
              fill={vennSelected.includes('onlyA') ? '#93C5FD' : '#FFFFFF'}
              fillOpacity="0.82"
              stroke="#1D4ED8"
              strokeWidth="2.2"
              style={{ cursor: 'pointer' }}
              onClick={() => toggleRegion('onlyA')}
            />
            <circle
              cx="212"
              cy="95"
              r="56"
              fill={vennSelected.includes('onlyB') ? '#93C5FD' : '#FFFFFF'}
              fillOpacity="0.82"
              stroke="#047857"
              strokeWidth="2.2"
              style={{ cursor: 'pointer' }}
              onClick={() => toggleRegion('onlyB')}
            />
            {vennSelected.includes('both') ? (
              <ellipse cx="170" cy="95" rx="14" ry="36" fill="#3B82F6" fillOpacity="0.65" />
            ) : null}
            <text x="20" y="26" fill="#42526E" fontSize="12" fontWeight="700">U</text>
            <text x="104" y="99" fill="#14213D" fontSize="11.5" fontWeight="700" textAnchor="middle">A − B</text>
            <text
              x="170"
              y="99"
              fill="#14213D"
              fontSize="10.5"
              fontWeight="700"
              textAnchor="middle"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth="3"
            >
              A∩B
            </text>
            <text x="236" y="99" fill="#14213D" fontSize="11.5" fontWeight="700" textAnchor="middle">B − A</text>
            <text x="278" y="166" fill="#42526E" fontSize="11.5" fontWeight="600" textAnchor="middle">นอก A ∪ B</text>
          </svg>

          <div className="guided-discovery__controls">
            <RichMathText
              as="p"
              text="ภารกิจ: คลิกเลือกบริเวณที่ตรงกับกฎเดอมอร์แกน $(A \cup B)' = A' \cap B'$ เพียงบริเวณเดียว"
              className="guided-discovery__prompt"
            />
            <div className="guided-discovery__chips">
              {regions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={vennSelected.includes(r.id)}
                  className={`guided-discovery__chip ${vennSelected.includes(r.id) ? 'is-active' : ''}`}
                  onClick={() => toggleRegion(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (topicId === 'functions-quadratic') {
      const W = 340, H = 185, xMin = -3, xMax = 7, yMin = -4, yMax = 6;
      const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
      const sy = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;
      const pts: string[] = [];
      for (let x = xMin; x <= xMax; x += 0.14) {
        const y = quadA * (x - 2) * (x - 2) + quadK;
        if (y >= yMin - 2 && y <= yMax + 2) pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
      }
      return (
        <div className="guided-discovery__grid">
          <svg viewBox={`0 0 ${W} ${H}`} className="guided-discovery__svg" role="img" aria-label="กราฟพาราโบลาทดลอง">
            <line x1="0" y1={sy(0)} x2={W} y2={sy(0)} stroke="#475569" strokeWidth="1.2" />
            <line x1={sx(0)} y1="0" x2={sx(0)} y2={H} stroke="#475569" strokeWidth="1.2" />
            <polyline fill="none" stroke="#1D4ED8" strokeWidth="2.8" points={pts.join(' ')} />
            <circle cx={sx(2)} cy={sy(quadK)} r="5.5" fill="#C2410C" />
            <text x={sx(2) + 8} y={Math.max(16, sy(quadK) - 8)} fill="#14213D" fontSize="12" fontWeight="700">
              จุดยอด (2, {quadK})
            </text>
          </svg>
          <div className="guided-discovery__controls">
            <RichMathText
              as="p"
              text="ภารกิจ: ปรับ $a$ และ $k$ ของ $f(x) = a(x - 2)^2 + k$ ให้เป็นพาราโบลาคว่ำที่มีค่าสูงสุดเท่ากับ $3$"
              className="guided-discovery__prompt"
            />
            <label className="guided-discovery__slider">
              <span>ค่า a: <strong className="tabular-nums">{quadA}</strong> ({quadA > 0 ? 'หงาย' : 'คว่ำ'})</span>
              <input
                type="range"
                min={-2}
                max={2}
                step={1}
                value={quadA}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setQuadA(v === 0 ? -1 : v);
                }}
              />
            </label>
            <label className="guided-discovery__slider">
              <span>ค่า k: <strong className="tabular-nums">{quadK}</strong></span>
              <input
                type="range"
                min={-3}
                max={5}
                step={1}
                value={quadK}
                onChange={(e) => setQuadK(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      );
    }

    if (topicId === 'trig') {
      const rad = (trigDeg * Math.PI) / 180;
      const cx = 170, cy = 92, r = 68;
      const px = cx + r * Math.cos(rad);
      const py = cy - r * Math.sin(rad);
      return (
        <div className="guided-discovery__grid">
          <svg viewBox="0 0 340 185" className="guided-discovery__svg" role="img" aria-label="วงกลมหนึ่งหน่วยทดลอง">
            <line x1="20" y1={cy} x2="320" y2={cy} stroke="#475569" strokeWidth="1.2" />
            <line x1={cx} y1="12" x2={cx} y2="174" stroke="#475569" strokeWidth="1.2" />
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#8A8173" strokeWidth="1.8" />
            <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#1D4ED8" strokeWidth="3" />
            <line x1={px} y1={cy} x2={px} y2={py} stroke="#B91C1C" strokeWidth="3" />
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#14213D" strokeWidth="2" />
            <circle cx={px} cy={py} r="5.5" fill="#1D4ED8" />
            <text x="16" y="26" fill="#42526E" fontSize="12" fontWeight="600">
              cos = {Math.cos(rad).toFixed(2)} · sin = {Math.sin(rad).toFixed(2)}
            </text>
          </svg>
          <div className="guided-discovery__controls">
            <RichMathText
              as="p"
              text="ภารกิจ: หมุนมุม $\theta$ ไปยัง $150^\circ$ ในจตุภาคที่ 2 เพื่อสังเกตว่า $\cos\theta < 0$ แต่ $\sin\theta > 0$"
              className="guided-discovery__prompt"
            />
            <label className="guided-discovery__slider">
              <span>มุม θ: <strong className="tabular-nums">{trigDeg}°</strong></span>
              <input
                type="range"
                min={0}
                max={360}
                step={15}
                value={trigDeg}
                onChange={(e) => setTrigDeg(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      );
    }

    if (topicId === 'conics') {
      const a = 5;
      const c = Math.sqrt(Math.max(0, a * a - conicB * conicB));
      const cx = 170, cy = 92, scale = 22;
      return (
        <div className="guided-discovery__grid">
          <svg viewBox="0 0 340 185" className="guided-discovery__svg" role="img" aria-label="วงรีและโฟกัสทดลอง">
            <line x1="20" y1={cy} x2="320" y2={cy} stroke="#475569" strokeWidth="1.2" />
            <line x1={cx} y1="12" x2={cx} y2="174" stroke="#475569" strokeWidth="1.2" />
            <ellipse
              cx={cx}
              cy={cy}
              rx={a * scale}
              ry={conicB * scale}
              fill="rgba(29, 78, 216, 0.08)"
              stroke="#1D4ED8"
              strokeWidth="2.5"
            />
            <circle cx={cx - c * scale} cy={cy} r="5" fill="#C2410C" />
            <circle cx={cx + c * scale} cy={cy} r="5" fill="#C2410C" />
            <text x="16" y="26" fill="#14213D" fontSize="12" fontWeight="700">
              a = 5, b = {conicB} ⇒ c = {c.toFixed(2)}
            </text>
          </svg>
          <div className="guided-discovery__controls">
            <RichMathText
              as="p"
              text="ภารกิจ: ปรับครึ่งแกนโท $b$ ของวงรี $\frac{x^2}{25} + \frac{y^2}{b^2} = 1$ จนได้ระยะโฟกัส $c = 4$ พอดี"
              className="guided-discovery__prompt"
            />
            <label className="guided-discovery__slider">
              <span>ครึ่งแกนโท b: <strong className="tabular-nums">{conicB}</strong></span>
              <input
                type="range"
                min={1}
                max={4.5}
                step={0.5}
                value={conicB}
                onChange={(e) => setConicB(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      );
    }

    if (topicId === 'statistics') {
      const W = 340, H = 185;
      const sx = (z: number) => ((z + 3.2) / 6.4) * (W - 24) + 12;
      const sy = (val: number) => H - 28 - val * 320;
      const curvePts: string[] = [];
      const shadePts: string[] = [`${sx(-3.2).toFixed(1)},${sy(0).toFixed(1)}`];
      for (let z = -3.2; z <= 3.2; z += 0.1) {
        const y = 0.39894228 * Math.exp((-z * z) / 2);
        const pt = `${sx(z).toFixed(1)},${sy(y).toFixed(1)}`;
        curvePts.push(pt);
        if (z <= statZ + 1e-6) shadePts.push(pt);
      }
      shadePts.push(`${sx(statZ).toFixed(1)},${sy(0).toFixed(1)}`);
      const area = normalCdf(statZ);

      return (
        <div className="guided-discovery__grid">
          <svg viewBox={`0 0 ${W} ${H}`} className="guided-discovery__svg" role="img" aria-label="โค้งปกติมาตรฐานทดลอง">
            <polygon points={shadePts.join(' ')} fill="rgba(29, 78, 216, 0.25)" />
            <polyline fill="none" stroke="#1D4ED8" strokeWidth="2.6" points={curvePts.join(' ')} />
            <line x1="12" y1={sy(0)} x2={W - 12} y2={sy(0)} stroke="#475569" strokeWidth="1.4" />
            <line x1={sx(statZ)} y1="18" x2={sx(statZ)} y2={sy(0)} stroke="#C2410C" strokeWidth="2" strokeDasharray="4 3" />
            <text x="16" y="24" fill="#14213D" fontSize="12" fontWeight="700">
              P(Z ≤ {statZ.toFixed(1)}) ≈ {area.toFixed(4)}
            </text>
          </svg>
          <div className="guided-discovery__controls">
            <RichMathText
              as="p"
              text="ภารกิจ: เลื่อนค่ามาตรฐาน $Z$ ไปที่ $+1.0$ เพื่อดูพื้นที่สะสมใต้โค้งปกติมาตรฐาน $\Phi(1.0) \approx 0.8413$"
              className="guided-discovery__prompt"
            />
            <label className="guided-discovery__slider">
              <span>ค่ามาตรฐาน Z: <strong className="tabular-nums">{statZ.toFixed(1)}</strong></span>
              <input
                type="range"
                min={-2.5}
                max={2.5}
                step={0.5}
                value={statZ}
                onChange={(e) => setStatZ(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      );
    }

    // Calculus: f(x) = x^2 - 4x + 5, vertex at (2, 1), f'(x) = 2x - 4
    const W = 340, H = 185, xMin = -1, xMax = 5, yMin = -0.5, yMax = 6.5;
    const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
    const sy = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;
    const f = (x: number) => x * x - 4 * x + 5;
    const slope = 2 * calcX0 - 4;
    const y0 = f(calcX0);
    const pts: string[] = [];
    for (let x = xMin; x <= xMax; x += 0.1) {
      const y = f(x);
      if (y <= yMax + 2) pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
    }
    const tx1 = calcX0 - 1.1;
    const tx2 = calcX0 + 1.1;

    return (
      <div className="guided-discovery__grid">
        <svg viewBox={`0 0 ${W} ${H}`} className="guided-discovery__svg" role="img" aria-label="กราฟเส้นสัมผัสและอนุพันธ์ทดลอง">
          <line x1="0" y1={sy(0)} x2={W} y2={sy(0)} stroke="#475569" strokeWidth="1.2" />
          <line x1={sx(0)} y1="0" x2={sx(0)} y2={H} stroke="#475569" strokeWidth="1.2" />
          <polyline fill="none" stroke="#1D4ED8" strokeWidth="2.8" points={pts.join(' ')} />
          <line
            x1={sx(tx1)}
            y1={sy(y0 + slope * (tx1 - calcX0))}
            x2={sx(tx2)}
            y2={sy(y0 + slope * (tx2 - calcX0))}
            stroke={isSolved ? '#047857' : '#B91C1C'}
            strokeWidth="2.5"
          />
          <circle cx={sx(calcX0)} cy={sy(y0)} r="5.5" fill={isSolved ? '#047857' : '#B91C1C'} />
          <g transform="translate(154, 8)">
            <rect
              x="0"
              y="0"
              width="174"
              height="24"
              rx="12"
              fill="#FFFFFF"
              fillOpacity="0.92"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
            <text x="87" y="16" fill="#14213D" fontSize="11.5" fontWeight="700" textAnchor="middle">
              ความชัน f&prime;({calcX0.toFixed(1)}) = {slope.toFixed(1)}
            </text>
          </g>
        </svg>
        <div className="guided-discovery__controls">
          <RichMathText
            as="p"
            text="ภารกิจ: เลื่อนจุด $x_0$ บน $f(x) = x^2 - 4x + 5$ ไปยังจุดต่ำสุดสัมพัทธ์ที่เส้นสัมผัสเป็นแนวนอน ($f'(x_0) = 0$)"
            className="guided-discovery__prompt"
          />
          <label className="guided-discovery__slider">
            <span>จุดสัมผัส x₀: <strong className="tabular-nums">{calcX0.toFixed(1)}</strong></span>
            <input
              type="range"
              min={0}
              max={4}
              step={0.5}
              value={calcX0}
              onChange={(e) => setCalcX0(Number(e.target.value))}
            />
          </label>
          <MathFormula latex={`f'(${calcX0.toFixed(1)}) = 2(${calcX0.toFixed(1)}) - 4 = ${slope.toFixed(1)}`} />
        </div>
      </div>
    );
  };

  return (
    <section
      id="note-guided-discovery"
      className={`guided-discovery ${isSolved ? 'is-solved' : ''}`}
      aria-labelledby="guided-discovery-heading"
      data-testid="note-guided-discovery"
    >
      <div className="guided-discovery__header">
        <div className="guided-discovery__title-group">
          <Compass size={17} aria-hidden="true" />
          <h2 id="guided-discovery-heading" className="guided-discovery__title">
            ภารกิจทดลองก่อนจำสูตร (Interactive Discovery)
          </h2>
        </div>
        <button type="button" className="guided-discovery__reset" onClick={handleReset}>
          <RotateCcw size={13} aria-hidden="true" />
          <span>รีเซ็ต</span>
        </button>
      </div>

      {renderInteractiveBody()}

      <div className="guided-discovery__footer">
        {isSolved ? (
          <div className="guided-discovery__success" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>ปลดล็อกความเข้าใจเชิงภาพแล้ว! สูตรด้านล่างจะจำได้แม่นขึ้นโดยไม่ต้องท่องจำ</span>
          </div>
        ) : (
          <span className="guided-discovery__hint">
            {topicId === 'sets'
              ? 'คลิกเลือกบริเวณบนแผนภาพเวนน์หรือปุ่มด้านบนให้ตรงเงื่อนไขเพื่อปลดล็อกจุดเช็กพอยต์นี้'
              : 'เลื่อนแถบปรับค่าด้านบนจนเงื่อนไขภารกิจเป็นจริงเพื่อปลดล็อกจุดเช็กพอยต์นี้'}
          </span>
        )}
        <Link to={buildLabPath(TOPIC_TO_LAB[topicId])} className="btn btn--ghost btn--sm">
          <span>เปิดแล็บเต็มรูปแบบ</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

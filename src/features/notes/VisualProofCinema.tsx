import { useEffect, useMemo, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import type { TopicId } from '../../types';
import { MathFormula } from '../../components/math/MathFormula';
import './notes.css';

interface ProofSceneMeta {
  titleTh: string;
  captionTh: string;
  latex: string;
  /** Normalized start progress [0, 1]. */
  startT: number;
}

interface ChapterProofConfig {
  topicId: TopicId;
  headlineTh: string;
  subtitleTh: string;
  durationMs: number;
  scenes: readonly ProofSceneMeta[];
}

const CHAPTER_PROOFS: Record<TopicId, ChapterProofConfig> = {
  calculus: {
    topicId: 'calculus',
    headlineTh: 'พิสูจน์เชิงภาพแบบ 3Blue1Brown: ทำไมอนุพันธ์ของ x² จึงเท่ากับ 2x',
    subtitleTh: 'มอง x² เป็นพื้นที่สี่เหลี่ยมจัตุรัส แล้วลองขยับด้านเพิ่มอีกนิดเดียว (dx) — ไม่ต้องท่องสูตร!',
    durationMs: 11000,
    scenes: [
      {
        titleTh: '1. มอง x² เป็นพื้นที่สี่เหลี่ยม',
        captionTh: 'เริ่มจากสี่เหลี่ยมจัตุรัสยาวด้านละ x จะมีพื้นที่เท่ากับ x² พอดี',
        latex: 'f(x) = x^2',
        startT: 0,
      },
      {
        titleTh: '2. ขยับด้านเพิ่มเล็กน้อย dx',
        captionTh: 'เมื่อเพิ่มความยาวด้านอีก dx จะเกิดแถบสีทอง 2 แถบ (พื้นที่แถบละ x·dx) และมุมสีแดงเล็กจิ๋ว dx²',
        latex: 'df = 2x\\,dx + (dx)^2',
        startT: 0.25,
      },
      {
        titleTh: '3. บีบ dx เข้าใกล้ 0',
        captionTh: 'สังเกตตอน dx เล็กลงเรื่อยๆ มุมสีแดง (dx)² หดเร็วกว่าแถบสีทองจนแทบหายไปเป็น 0!',
        latex: '\\frac{df}{dx} = 2x + dx',
        startT: 0.55,
      },
      {
        titleTh: '4. สรุปสูตรอนุพันธ์ทันที',
        captionTh: 'เมื่อ dx → 0 อัตราการเปลี่ยนแปลงต่อหน่วยจึงเหลือเพียงสองแถบสีทอง = 2x เป๊ะๆ',
        latex: '\\lim_{dx \\to 0}\\frac{d(x^2)}{dx} = 2x',
        startT: 0.82,
      },
    ],
  },
  'functions-quadratic': {
    topicId: 'functions-quadratic',
    headlineTh: 'พิสูจน์เชิงภาพแบบ 3Blue1Brown: ทำเป็นกำลังสองสมบูรณ์ด้วยรูปสี่เหลี่ยม',
    subtitleTh: 'เห็นด้วยตาว่าทำไมเราต้องบวก (b/2)² เข้าไปเพื่อเติมมุมสี่เหลี่ยมให้เต็ม',
    durationMs: 11000,
    scenes: [
      {
        titleTh: '1. เริ่มจาก x² + 6x',
        captionTh: 'วางสี่เหลี่ยม x² คู่กับสี่เหลี่ยมผืนผ้ากว้าง 6 ยาว x (พื้นที่รวม x² + 6x)',
        latex: 'x^2 + 6x',
        startT: 0,
      },
      {
        titleTh: '2. ผ่าครึ่ง 6x ออกเป็น 2 แถบเท่ากัน',
        captionTh: 'แบ่งแถบ 6x ออกเป็นแถบละ 3x แล้วหมุนหนึ่งแถบมาประกบด้านล่างของ x²',
        latex: 'x^2 + 3x + 3x',
        startT: 0.28,
      },
      {
        titleTh: '3. เติมมุมสีทอง 3² = 9 ให้เต็มจัตุรัส',
        captionTh: 'ช่องว่างมุมขวาล่างคือสี่เหลี่ยมจัตุรัส 3 × 3 = 9 พอดี — เติมเข้าไปและลบออกเพื่อคงค่าเดิม',
        latex: 'x^2 + 6x + 9 - 9',
        startT: 0.58,
      },
      {
        titleTh: '4. ได้รูปจุดยอด (x + 3)² − 9 ทันที',
        captionTh: 'อ่านจุดยอด (−3, −9) ได้ทันทีโดยไม่ต้องจำสูตรแยกเลย!',
        latex: 'x^2 + 6x = (x + 3)^2 - 9',
        startT: 0.82,
      },
    ],
  },
  trig: {
    topicId: 'trig',
    headlineTh: 'พิสูจน์เชิงภาพแบบ 3Blue1Brown: คลี่วงกลมหนึ่งหน่วยเป็นกราฟคลื่น sin θ',
    subtitleTh: 'ความสูงสีแดงของจุดหมุนบนวงกลมหนึ่งหน่วย คือเส้นกราฟ y = sin(θ) ที่คลี่ออกมาตามเวลา',
    durationMs: 12000,
    scenes: [
      {
        titleTh: '1. มุม 0° → 90° (จตุภาค 1)',
        captionTh: 'จุดสีทองเริ่มหมุนทวนเข็มจาก (1, 0) ความสูง sin θ พุ่งขึ้นจาก 0 จนแตะจุดสูงสุด +1 ที่ π/2',
        latex: '\\sin\\theta = y,\\quad \\cos\\theta = x',
        startT: 0,
      },
      {
        titleTh: '2. มุม 90° → 180° (จตุภาค 2)',
        captionTh: 'ความสูง sin θ ยังเป็นบวกแต่ลดลงสู่ 0 ขณะที่ฐาน cos θ พลิกเป็นลบทางซ้าย',
        latex: '\\sin(\\pi - \\theta) = \\sin\\theta',
        startT: 0.25,
      },
      {
        titleTh: '3. มุม 180° → 270° (จตุภาค 3)',
        captionTh: 'จุดลงต่ำกว่าแกน x ทั้ง sin θ และ cos θ ติดลบ คลื่นดิ่งลงสู่จุดต่ำสุด −1',
        latex: '\\sin^2\\theta + \\cos^2\\theta = 1',
        startT: 0.5,
      },
      {
        titleTh: '4. ครบรอบ 360° = 2π เรเดียน',
        captionTh: 'หมุนครบ 1 รอบได้คลื่นไซน์ 1 คาบสมบูรณ์ — จึงอธิบายว่าทำไมคาบของ sin x เท่ากับ 2π',
        latex: '\\sin(\\theta + 2\\pi) = \\sin\\theta',
        startT: 0.75,
      },
    ],
  },
  sets: {
    topicId: 'sets',
    headlineTh: 'พิสูจน์เชิงภาพแบบ 3Blue1Brown: ทำไมต้องลบ n(A ∩ B) และกฎเดอมอร์แกน',
    subtitleTh: 'ดูวงเซต A และ B ซ้อนทับกันเพื่อเห็นบริเวณที่ถูกนับเบิ้ล 2 ครั้งด้วยตาเปล่า',
    durationMs: 11000,
    scenes: [
      {
        titleTh: '1. แยกเซต A และ B ออกจากกัน',
        captionTh: 'ถ้า A กับ B ไม่ซ้อนกันเลย จำนวนสมาชิกรวมก็แค่นำ n(A) + n(B) ตรงๆ',
        latex: 'n(A) + n(B)',
        startT: 0,
      },
      {
        titleTh: '2. เลื่อนมาซ้อนทับกัน (เกิดส่วนซ้ำสีทอง)',
        captionTh: 'เมื่อมีส่วนซ้ำ A ∩ B การบวก n(A) + n(B) ทำให้พื้นที่สีทองตรงกลางถูกนับเบิ้ล 2 รอบ!',
        latex: 'n(A) + n(B) = n(A \\cup B) + n(A \\cap B)',
        startT: 0.28,
      },
      {
        titleTh: '3. ดึงชั้นที่นับเบิ้ลออก 1 ครั้ง',
        captionTh: 'จึงต้องหัก n(A ∩ B) ออกหนึ่งครั้ง เพื่อให้ทุกบริเวณถูกนับพอดี 1 รอบ',
        latex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B)',
        startT: 0.58,
      },
      {
        titleTh: '4. กลับสีเอกภพ → กฎเดอมอร์แกน',
        captionTh: 'พื้นที่นอกวง A ∪ B (สีเขียวด้านนอก) คือบริเวณที่ไม่อยู่ใน A และไม่อยู่ใน B พร้อมกัน',
        latex: "(A \\cup B)' = A' \\cap B'",
        startT: 0.82,
      },
    ],
  },
  conics: {
    topicId: 'conics',
    headlineTh: 'พิสูจน์เชิงภาพแบบ 3Blue1Brown: เส้นเชือกโฟกัสของวงรี (d₁ + d₂ = 2a)',
    subtitleTh: 'ไม่ว่าจุด P จะวิ่งไปตรงไหนบนวงรี ผลบวกระยะทางจากโฟกัส F₁ และ F₂ จะคงที่เท่ากับ 2a เสมอ',
    durationMs: 12000,
    scenes: [
      {
        titleTh: '1. ปักหมุดโฟกัส F₁ และ F₂',
        captionTh: 'วางโฟกัสสองจุดห่างจากจุดศูนย์กลางข้างละ c หน่วย แล้วขึงเชือกยาวรวม 2a',
        latex: 'F_1(-c, 0),\\; F_2(c, 0)',
        startT: 0,
      },
      {
        titleTh: '2. กวาดจุด P รอบวงรี (d₁ หด, d₂ ยืด)',
        captionTh: 'สังเกตแถบความยาวสีฟ้า d₁ กับสีทอง d₂ แม้แต่ละเส้นจะเปลี่ยน แต่ผลบวก d₁ + d₂ คงที่เป๊ะ!',
        latex: 'd_1 + d_2 = 2a = 10.00',
        startT: 0.25,
      },
      {
        titleTh: '3. จุดยอดบนแกนโทเผยสามเหลี่ยมพีทาโกรัส',
        captionTh: 'เมื่อ P ขึ้นไปอยู่บนสุด d₁ = d₂ = a เกิดสามเหลี่ยมมุมฉากด้าน a, b, c ทันที',
        latex: 'a^2 = b^2 + c^2',
        startT: 0.58,
      },
      {
        titleTh: '4. ย้ายข้างได้สูตรโฟกัสวงรี c² = a² − b²',
        captionTh: 'นี่คือเหตุผลเชิงเรขาคณิตว่าทำไมวงรีต้องใช้เครื่องหมายลบ (a² − b²) ไม่สับสนกับไฮเพอร์โบลาอีกต่อไป',
        latex: 'c^2 = a^2 - b^2',
        startT: 0.82,
      },
    ],
  },
  statistics: {
    topicId: 'statistics',
    headlineTh: 'พิสูจน์เชิงภาพแบบ 3Blue1Brown: กฎพื้นที่ 68–95–99.7% ใต้โค้งปกติมาตรฐาน',
    subtitleTh: 'ดูพื้นที่ความน่าจะเป็นกวาดออกจากค่าเฉลี่ย Z = 0 ออกไปทีละ ±1σ, ±2σ, ±3σ แบบสดๆ',
    durationMs: 11000,
    scenes: [
      {
        titleTh: '1. แปลงข้อมูลสู่มาตรฐาน Z = 0',
        captionTh: 'ทุกการแจกแจงปกติสามารถย่อ-ขยายด้วย Z = (X − μ)/σ ให้สมมาตรรอบ Z = 0 ได้เสมอ',
        latex: 'Z = \\frac{X - \\mu}{\\sigma}',
        startT: 0,
      },
      {
        titleTh: '2. ช่วง ±1σ ครอบคลุม 68.27%',
        captionTh: 'ข้อมูลเกือบ 2 ใน 3 กระจุกตัวอยู่ในระยะ ±1 ส่วนเบี่ยงเบนมาตรฐานรอบค่าเฉลี่ย',
        latex: 'P(-1 \\le Z \\le 1) \\approx 0.6827',
        startT: 0.26,
      },
      {
        titleTh: '3. ช่วง ±2σ ครอบคลุม 95.45%',
        captionTh: 'ขยายออกไปเป็น ±2σ จะครอบคลุมพื้นที่เกือบทั้งหมด 95.45% (เหลือหางสองข้างรวมแค่ ~4.5%)',
        latex: 'P(-2 \\le Z \\le 2) \\approx 0.9545',
        startT: 0.56,
      },
      {
        titleTh: '4. ช่วง ±3σ ครอบคลุม 99.73%',
        captionTh: 'ข้อมูลที่หลุดเกิน ±3σ พบน้อยกว่า 0.3% — ใช้ประเมินคำตอบโจทย์ Z-table ได้ในพริบตา!',
        latex: 'P(-3 \\le Z \\le 3) \\approx 0.9973',
        startT: 0.82,
      },
    ],
  },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOut(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function normalCdfApprox(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.39894228 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.35656378 + t * (1.78147794 + t * (-1.82125598 + t * 1.33027443))));
  return z >= 0 ? 1 - p : p;
}

function renderProofSvg(topicId: TopicId, progress: number) {
  const t = clamp01(progress);

  if (topicId === 'calculus') {
    // Geometric Power Rule for x^2: square side x grows by dx, then dx shrinks toward 0
    const grow = t < 0.45 ? easeInOut((t - 0.1) / 0.3) : 1;
    const shrink = t > 0.5 ? easeInOut((t - 0.5) / 0.42) : 0;
    const dxPx = Math.max(3, (46 * grow) * (1 - 0.92 * shrink));
    const dxVal = Number((dxPx / 110).toFixed(3));
    const base = 132;
    const x0 = 56;
    const y0 = 32;
    const cornerRatio = (dxVal * dxVal) / Math.max(1e-6, 2 * 1.0 * dxVal + dxVal * dxVal);

    return (
      <svg viewBox="0 0 540 245" className="cinema-svg" role="img" aria-label="แอนิเมชันพิสูจน์อนุพันธ์ x กำลัง 2 เชิงเรขาคณิต">
        {/* Main x^2 square */}
        <rect x={x0} y={y0} width={base} height={base} fill="rgba(88, 196, 221, 0.16)" stroke="#58C4DD" strokeWidth="2.4" />
        <text x={x0 + base / 2} y={y0 + base / 2 + 6} fill="#58C4DD" fontSize="22" fontWeight="700" textAnchor="middle">
          x²
        </text>
        <text x={x0 + base / 2} y={y0 - 10} fill="#94A3B8" fontSize="13" fontWeight="600" textAnchor="middle">
          x
        </text>
        <text x={x0 - 16} y={y0 + base / 2 + 5} fill="#94A3B8" fontSize="13" fontWeight="600" textAnchor="middle">
          x
        </text>

        {/* Right x*dx strip */}
        {grow > 0.02 ? (
          <g>
            <rect
              x={x0 + base}
              y={y0}
              width={dxPx}
              height={base}
              fill="rgba(244, 208, 63, 0.34)"
              stroke="#F4D03F"
              strokeWidth="2"
            />
            <rect
              x={x0}
              y={y0 + base}
              width={base}
              height={dxPx}
              fill="rgba(244, 208, 63, 0.34)"
              stroke="#F4D03F"
              strokeWidth="2"
            />
            <rect
              x={x0 + base}
              y={y0 + base}
              width={dxPx}
              height={dxPx}
              fill="rgba(252, 98, 85, 0.72)"
              stroke="#FC6255"
              strokeWidth="2"
            />
            {dxPx > 14 ? (
              <>
                <text x={x0 + base + dxPx / 2} y={y0 - 10} fill="#F4D03F" fontSize="13" fontWeight="700" textAnchor="middle">
                  dx
                </text>
                <text x={x0 - 18} y={y0 + base + dxPx / 2 + 4} fill="#F4D03F" fontSize="13" fontWeight="700" textAnchor="middle">
                  dx
                </text>
              </>
            ) : null}
          </g>
        ) : null}

        {/* Right side live color-coded readout panel */}
        <g transform="translate(275, 28)">
          <rect x="0" y="0" width="242" height="186" rx="10" fill="rgba(19, 27, 48, 0.9)" stroke="rgba(241, 245, 249, 0.14)" />
          <text x="16" y="28" fill="#F1F5F9" fontSize="13" fontWeight="700">
            วิเคราะห์พื้นที่ที่เพิ่มขึ้น (df)
          </text>
          <text x="16" y="56" fill="#58C4DD" fontSize="13" fontWeight="600">
            ■ พื้นที่เดิม = x²
          </text>
          <text x="16" y="84" fill="#F4D03F" fontSize="13" fontWeight="600">
            ■ 2 แถบข้าง = 2x · dx
          </text>
          <text x="16" y="112" fill="#FC6255" fontSize="13" fontWeight="600">
            ■ มุมจิ๋ว = (dx)² ({(cornerRatio * 100).toFixed(1)}%)
          </text>
          <line x1="16" y1="128" x2="226" y2="128" stroke="rgba(241,245,249,0.16)" />
          <text x="16" y="152" fill="#94A3B8" fontSize="12">
            ขนาด dx ปัจจุบัน = {dxVal.toFixed(3)}
          </text>
          <text x="16" y="174" fill="#83C167" fontSize="14" fontWeight="700">
            df / dx ≈ {(2 + dxVal).toFixed(3)} → 2x
          </text>
        </g>
      </svg>
    );
  }

  if (topicId === 'functions-quadratic') {
    // Completing the square: x^2 + 6x -> split 6x into 3x + 3x -> drop in 3^2 = 9 corner
    const splitP = easeInOut((t - 0.18) / 0.32);
    const cornerP = easeInOut((t - 0.56) / 0.28);
    const s = 112;
    const w = 44;
    const x0 = 60;
    const y0 = 32;

    // Second 3x strip moves smoothly from right-side (x0 + s + w, y0) to bottom (x0, y0 + s)
    const strip2X = x0 + (s + w) * (1 - splitP);
    const strip2Y = y0 + s * splitP;
    const strip2W = w + (s - w) * splitP;
    const strip2H = s - (s - w) * splitP;

    return (
      <svg viewBox="0 0 540 245" className="cinema-svg" role="img" aria-label="แอนิเมชันทำเป็นกำลังสองสมบูรณ์">
        {/* x^2 square */}
        <rect x={x0} y={y0} width={s} height={s} fill="rgba(88, 196, 221, 0.2)" stroke="#58C4DD" strokeWidth="2.4" />
        <text x={x0 + s / 2} y={y0 + s / 2 + 6} fill="#58C4DD" fontSize="20" fontWeight="700" textAnchor="middle">
          x²
        </text>
        <text x={x0 + s / 2} y={y0 - 10} fill="#94A3B8" fontSize="12" textAnchor="middle">x</text>

        {/* First 3x strip */}
        <rect x={x0 + s} y={y0} width={w} height={s} fill="rgba(131, 193, 103, 0.24)" stroke="#83C167" strokeWidth="2" />
        <text x={x0 + s + w / 2} y={y0 + s / 2 + 5} fill="#83C167" fontSize="14" fontWeight="700" textAnchor="middle">
          3x
        </text>
        <text x={x0 + s + w / 2} y={y0 - 10} fill="#83C167" fontSize="12" fontWeight="700" textAnchor="middle">3</text>

        {/* Second 3x strip morphing to bottom */}
        <rect
          x={strip2X}
          y={strip2Y}
          width={strip2W}
          height={strip2H}
          fill="rgba(131, 193, 103, 0.24)"
          stroke="#83C167"
          strokeWidth="2"
        />
        <text
          x={strip2X + strip2W / 2}
          y={strip2Y + strip2H / 2 + 5}
          fill="#83C167"
          fontSize="14"
          fontWeight="700"
          textAnchor="middle"
        >
          3x
        </text>

        {/* Missing golden 3x3 = 9 corner flying in */}
        {cornerP > 0.02 ? (
          <g transform={`translate(${(1 - cornerP) * 70}, ${(1 - cornerP) * 24})`} opacity={cornerP}>
            <rect
              x={x0 + s}
              y={y0 + s}
              width={w}
              height={w}
              fill="rgba(244, 208, 63, 0.36)"
              stroke="#F4D03F"
              strokeWidth="2.4"
            />
            <text x={x0 + s + w / 2} y={y0 + s + w / 2 + 5} fill="#F4D03F" fontSize="15" fontWeight="700" textAnchor="middle">
              +9
            </text>
          </g>
        ) : splitP > 0.7 ? (
          <rect
            x={x0 + s}
            y={y0 + s}
            width={w}
            height={w}
            fill="none"
            stroke="#F4D03F"
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />
        ) : null}

        {/* Right explanation box */}
        <g transform="translate(285, 34)">
          <rect x="0" y="0" width="232" height="174" rx="10" fill="rgba(19, 27, 48, 0.9)" stroke="rgba(241, 245, 249, 0.14)" />
          <text x="16" y="30" fill="#F1F5F9" fontSize="13" fontWeight="700">
            เรขาคณิตกำลังสองสมบูรณ์
          </text>
          <text x="16" y="60" fill="#58C4DD" fontSize="13">ด้านเดิม = x (พื้นที่ x²)</text>
          <text x="16" y="88" fill="#83C167" fontSize="13">ผ่าครึ่ง 6x = 3x + 3x</text>
          <text x="16" y="116" fill="#F4D03F" fontSize="13" fontWeight="700">
            เติมมุม (b/2)² = 3² = 9
          </text>
          <text x="16" y="150" fill="#F1F5F9" fontSize="14" fontWeight="700">
            = (x + 3)² − 9
          </text>
        </g>
      </svg>
    );
  }

  if (topicId === 'trig') {
    // 3b1b Unit Circle unrolling into live sine & cosine waves
    const deg = t * 360;
    const rad = (deg * Math.PI) / 180;
    const cx = 112;
    const cy = 122;
    const r = 76;
    const px = cx + r * Math.cos(rad);
    const py = cy - r * Math.sin(rad);
    const wx0 = 236;
    const ww = 274;

    const fullPts: string[] = [];
    const tracedPts: string[] = [];
    for (let d = 0; d <= 360; d += 4) {
      const x = wx0 + (d / 360) * ww;
      const y = cy - r * Math.sin((d * Math.PI) / 180);
      const pt = `${x.toFixed(1)},${y.toFixed(1)}`;
      fullPts.push(pt);
      if (d <= deg + 1) tracedPts.push(pt);
    }
    const wxCur = wx0 + (deg / 360) * ww;

    return (
      <svg viewBox="0 0 540 245" className="cinema-svg" role="img" aria-label="แอนิเมชันคลี่วงกลมหนึ่งหน่วยเป็นกราฟคลื่นไซน์">
        {/* Circle axes */}
        <line x1="22" y1={cy} x2="204" y2={cy} stroke="rgba(241,245,249,0.28)" strokeWidth="1.2" />
        <line x1={cx} y1="26" x2={cx} y2="218" stroke="rgba(241,245,249,0.28)" strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(241,245,249,0.35)" strokeWidth="2" />

        {/* Right triangle legs: cos cyan, sin coral */}
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#58C4DD" strokeWidth="3.2" />
        <line x1={px} y1={cy} x2={px} y2={py} stroke="#FC6255" strokeWidth="3.2" />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#F4D03F" strokeWidth="2.4" />
        <circle cx={px} cy={py} r="6" fill="#F4D03F" stroke="#0B1020" strokeWidth="2" />

        {/* Projection bridge line */}
        <line x1={px} y1={py} x2={wxCur} y2={py} stroke="#FC6255" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.85" />

        {/* Wave axes */}
        <line x1={wx0} y1={cy} x2={wx0 + ww + 12} y2={cy} stroke="rgba(241,245,249,0.28)" strokeWidth="1.2" />
        <line x1={wx0} y1="26" x2={wx0} y2="218" stroke="rgba(241,245,249,0.28)" strokeWidth="1.2" />
        <polyline fill="none" stroke="rgba(252,98,85,0.22)" strokeWidth="2" points={fullPts.join(' ')} />
        {tracedPts.length > 1 ? (
          <polyline fill="none" stroke="#FC6255" strokeWidth="3.2" strokeLinecap="round" points={tracedPts.join(' ')} />
        ) : null}
        <circle cx={wxCur} cy={py} r="5.5" fill="#FC6255" stroke="#0B1020" strokeWidth="2" />

        <text x={cx} y="234" fill="#94A3B8" fontSize="12" textAnchor="middle">
          θ = {Math.round(deg)}° · cos={Math.cos(rad).toFixed(2)}
        </text>
        <text x={wx0 + ww / 2} y="234" fill="#FC6255" fontSize="12" fontWeight="700" textAnchor="middle">
          sin({Math.round(deg)}°) = {Math.sin(rad).toFixed(2)}
        </text>
      </svg>
    );
  }

  if (topicId === 'sets') {
    // Circles start separated (distance 188 > 2r=140) and slide cleanly into strong overlap (distance 80)
    const mergeP = easeInOut((t - 0.05) / 0.28);
    const liftP = t > 0.55 && t < 0.8 ? easeInOut((t - 0.55) / 0.2) : 0;
    const demorgan = t >= 0.8;
    const cxA = 176 + 54 * mergeP;
    const cxB = 364 - 54 * mergeP;
    const cy = 122;
    const r = 70;
    const isOverlapping = cxB - cxA < r * 2 - 4;

    return (
      <svg viewBox="0 0 540 245" className="cinema-svg" role="img" aria-label="แอนิเมชันรวมเข้าตัดออกและกฎเดอมอร์แกน">
        <defs>
          <clipPath id="cinema-set-a">
            <circle cx={cxA} cy={cy} r={r} />
          </clipPath>
        </defs>
        <rect
          x="18"
          y="16"
          width="504"
          height="213"
          rx="12"
          fill={demorgan ? 'rgba(131, 193, 103, 0.26)' : 'rgba(19, 27, 48, 0.7)'}
          stroke={demorgan ? '#83C167' : 'rgba(241, 245, 249, 0.18)'}
          strokeWidth="2"
        />
        <text x="32" y="38" fill="#94A3B8" fontSize="13" fontWeight="700">U</text>

        <circle
          cx={cxA}
          cy={cy}
          r={r}
          fill={demorgan ? '#0B1020' : 'rgba(88, 196, 221, 0.34)'}
          stroke="#58C4DD"
          strokeWidth="2.6"
        />
        <circle
          cx={cxB}
          cy={cy}
          r={r}
          fill={demorgan ? '#0B1020' : 'rgba(131, 193, 103, 0.32)'}
          stroke="#83C167"
          strokeWidth="2.6"
        />

        {!demorgan && isOverlapping ? (
          <g clipPath="url(#cinema-set-a)">
            <circle cx={cxB} cy={cy} r={r} fill="rgba(244, 208, 63, 0.68)" />
          </g>
        ) : null}

        {!demorgan && isOverlapping && liftP <= 0.05 ? (
          <text x="270" y={cy + 5} fill="#0B1020" fontSize="12" fontWeight="800" textAnchor="middle">
            A ∩ B (×2)
          </text>
        ) : null}

        {/* Lifted duplicate intersection badge */}
        {liftP > 0.05 ? (
          <g transform={`translate(270, ${cy - 44 * liftP})`} opacity={liftP}>
            <rect x="-56" y="-16" width="112" height="32" rx="16" fill="#0B1020" stroke="#FC6255" strokeWidth="2" />
            <text x="0" y="5" fill="#FC6255" fontSize="12" fontWeight="700" textAnchor="middle">
              − n(A ∩ B)
            </text>
          </g>
        ) : null}

        <text x={cxA - 28} y={cy + 6} fill="#F1F5F9" fontSize="16" fontWeight="700" textAnchor="middle">A</text>
        <text x={cxB + 28} y={cy + 6} fill="#F1F5F9" fontSize="16" fontWeight="700" textAnchor="middle">B</text>
        {demorgan ? (
          <text x="448" y="212" fill="#83C167" fontSize="13" fontWeight="700" textAnchor="middle">
            (A ∪ B)&prime; = A&prime; ∩ B&prime;
          </text>
        ) : null}
      </svg>
    );
  }

  if (topicId === 'conics') {
    // Pin-and-string ellipse locus: a = 5, b = 3, c = 4 => d1 + d2 = 10 ALWAYS
    const cx = 270;
    const cy = 122;
    const scale = 30;
    const a = 5;
    const b = 3;
    const c = 4;
    const angle = t < 0.72 ? (t / 0.72) * Math.PI * 1.5 : Math.PI * 0.5;
    const px = a * Math.cos(angle);
    const py = b * Math.sin(angle);
    const d1 = Math.hypot(px + c, py);
    const d2 = Math.hypot(px - c, py);
    const sx = (x: number) => cx + x * scale;
    const sy = (y: number) => cy - y * scale;

    return (
      <svg viewBox="0 0 540 245" className="cinema-svg" role="img" aria-label="แอนิเมชันเส้นเชือกโฟกัสของวงรี">
        <line x1="40" y1={cy} x2="500" y2={cy} stroke="rgba(241,245,249,0.22)" strokeWidth="1.2" />
        <line x1={cx} y1="18" x2={cx} y2="226" stroke="rgba(241,245,249,0.22)" strokeWidth="1.2" />
        <ellipse
          cx={cx}
          cy={cy}
          rx={a * scale}
          ry={b * scale}
          fill="rgba(88, 196, 221, 0.08)"
          stroke="#58C4DD"
          strokeWidth="2.4"
        />

        {/* Right triangle when resting at top vertex */}
        {t >= 0.72 ? (
          <polygon
            points={`${sx(0)},${sy(0)} ${sx(c)},${sy(0)} ${sx(0)},${sy(b)}`}
            fill="rgba(244, 208, 63, 0.22)"
            stroke="#F4D03F"
            strokeWidth="2"
          />
        ) : null}

        {/* String segments d1 & d2 */}
        <line x1={sx(-c)} y1={sy(0)} x2={sx(px)} y2={sy(py)} stroke="#58C4DD" strokeWidth="2.8" />
        <line x1={sx(c)} y1={sy(0)} x2={sx(px)} y2={sy(py)} stroke="#F4D03F" strokeWidth="2.8" />

        {/* Foci */}
        <circle cx={sx(-c)} cy={sy(0)} r="5.5" fill="#FC6255" />
        <circle cx={sx(c)} cy={sy(0)} r="5.5" fill="#FC6255" />
        <text x={sx(-c)} y={sy(0) + 18} fill="#FC6255" fontSize="12" fontWeight="700" textAnchor="middle">F₁(−4, 0)</text>
        <text x={sx(c)} y={sy(0) + 18} fill="#FC6255" fontSize="12" fontWeight="700" textAnchor="middle">F₂(4, 0)</text>

        {/* Moving point P */}
        <circle cx={sx(px)} cy={sy(py)} r="6" fill="#83C167" stroke="#0B1020" strokeWidth="2" />

        {/* Constant sum live bar */}
        <text x="20" y="28" fill="#58C4DD" fontSize="12" fontWeight="700">d₁ = {d1.toFixed(2)}</text>
        <text x="115" y="28" fill="#F4D03F" fontSize="12" fontWeight="700">d₂ = {d2.toFixed(2)}</text>
        <text x="220" y="28" fill="#83C167" fontSize="13" fontWeight="700">
          d₁ + d₂ = {(d1 + d2).toFixed(2)} = 2a (คงที่!)
        </text>
      </svg>
    );
  }

  // Statistics: Standard Normal Curve sweeping from Z = 0 outward to ±3σ
  const zSpan = t < 0.15 ? 0 : Math.min(3, ((t - 0.15) / 0.78) * 3);
  const W = 540;
  const H = 245;
  const sx = (z: number) => 34 + ((z + 3.6) / 7.2) * (W - 68);
  const sy = (val: number) => H - 38 - val * 410;
  const curvePts: string[] = [];
  const shadePts: string[] = [];

  if (zSpan > 0.02) {
    shadePts.push(`${sx(-zSpan).toFixed(1)},${sy(0).toFixed(1)}`);
  }
  for (let z = -3.6; z <= 3.6; z += 0.08) {
    const y = 0.39894228 * Math.exp((-z * z) / 2);
    const pt = `${sx(z).toFixed(1)},${sy(y).toFixed(1)}`;
    curvePts.push(pt);
    if (zSpan > 0.02 && z >= -zSpan && z <= zSpan) {
      shadePts.push(pt);
    }
  }
  if (zSpan > 0.02) {
    shadePts.push(`${sx(zSpan).toFixed(1)},${sy(0).toFixed(1)}`);
  }
  const probPct = zSpan > 0.02 ? (normalCdfApprox(zSpan) - normalCdfApprox(-zSpan)) * 100 : 0;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cinema-svg" role="img" aria-label="แอนิเมชันพื้นที่ใต้เส้นโค้งปกติมาตรฐาน">
      {shadePts.length > 2 ? (
        <polygon points={shadePts.join(' ')} fill="rgba(88, 196, 221, 0.32)" />
      ) : null}
      <polyline fill="none" stroke="#58C4DD" strokeWidth="3" points={curvePts.join(' ')} />
      <line x1="24" y1={sy(0)} x2={W - 24} y2={sy(0)} stroke="rgba(241,245,249,0.35)" strokeWidth="1.5" />
      {[-3, -2, -1, 0, 1, 2, 3].map((tick) => (
        <g key={tick}>
          <line x1={sx(tick)} y1={sy(0) - 4} x2={sx(tick)} y2={sy(0) + 4} stroke="#94A3B8" strokeWidth="1.2" />
          <text x={sx(tick)} y={sy(0) + 20} fill="#94A3B8" fontSize="12" textAnchor="middle">
            {tick === 0 ? '0' : `${tick > 0 ? '+' : ''}${tick}σ`}
          </text>
        </g>
      ))}
      {zSpan > 0.02 ? (
        <>
          <line x1={sx(-zSpan)} y1="26" x2={sx(-zSpan)} y2={sy(0)} stroke="#F4D03F" strokeWidth="2" strokeDasharray="4 3" />
          <line x1={sx(zSpan)} y1="26" x2={sx(zSpan)} y2={sy(0)} stroke="#F4D03F" strokeWidth="2" strokeDasharray="4 3" />
        </>
      ) : null}
      <text x={W / 2} y="28" fill="#F4D03F" fontSize="14" fontWeight="700" textAnchor="middle">
        P(−{zSpan.toFixed(2)} ≤ Z ≤ +{zSpan.toFixed(2)}) = {probPct.toFixed(2)}%
      </text>
    </svg>
  );
}

export interface VisualProofCinemaProps {
  topicId: TopicId;
  headingLevel?: 'h2' | 'h3';
}

/**
 * 3Blue1Brown / Manim-Inspired Animated Visual Proof Player (`โรงภาพยนตร์พิสูจน์สูตร 3b1b`).
 * Features smooth 60fps SVG animations, scrubber timeline, 4 synchronized chapters,
 * color-coded KaTeX equations, and Thai visual intuition captions.
 */
export function VisualProofCinema({ topicId, headingLevel = 'h2' }: VisualProofCinemaProps) {
  const config = CHAPTER_PROOFS[topicId];
  const [progress, setProgress] = useState<number>(0.32);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    setProgress(0.32);
    setPlaying(false);
    lastFrameRef.current = null;
  }, [topicId]);

  useEffect(() => {
    if (!playing) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = now - lastFrameRef.current;
        setProgress((prev) => {
          const next = prev + (dt * speed) / config.durationMs;
          if (next >= 1) {
            setPlaying(false);
            return 1;
          }
          return next;
        });
      }
      lastFrameRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, speed, config.durationMs]);

  const activeSceneIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < config.scenes.length; i += 1) {
      if (progress >= config.scenes[i].startT - 0.001) idx = i;
    }
    return idx;
  }, [config.scenes, progress]);

  const activeScene = config.scenes[activeSceneIdx];
  const HeadingTag = headingLevel;

  const handleTogglePlay = () => {
    if (progress >= 0.99) {
      setProgress(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const jumpToScene = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(config.scenes.length - 1, idx));
    setPlaying(false);
    setProgress(config.scenes[safeIdx].startT + 0.04);
  };

  return (
    <section
      id="note-visual-proof"
      className="visual-cinema"
      data-testid={`visual-proof-cinema-${topicId}`}
      aria-label={config.headlineTh}
    >
      <header className="visual-cinema__header">
        <div>
          <span className="visual-cinema__eyebrow">
            <Film size={14} aria-hidden="true" />
            <span>3Blue1Brown-Style Visual Proof · แอนิเมชันพิสูจน์ความเข้าใจ</span>
          </span>
          <HeadingTag className="visual-cinema__title">{config.headlineTh}</HeadingTag>
          <p className="visual-cinema__subtitle">{config.subtitleTh}</p>
        </div>
      </header>

      <div className="visual-cinema__stage">
        {renderProofSvg(topicId, progress)}

        <div className="visual-cinema__caption-bar">
          <div className="visual-cinema__eq">
            <MathFormula latex={activeScene.latex} />
          </div>
          <p className="visual-cinema__caption">{activeScene.captionTh}</p>
        </div>
      </div>

      {/* Transport controls + scrubber */}
      <div className="visual-cinema__controls">
        <div className="visual-cinema__buttons">
          <button
            type="button"
            className="cinema-btn cinema-btn--primary"
            data-testid="cinema-play-toggle"
            onClick={handleTogglePlay}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{playing ? 'หยุดชั่วคราว' : progress >= 0.99 ? 'เล่นซ้ำ' : 'เล่นแอนิเมชัน'}</span>
          </button>

          <button
            type="button"
            className="cinema-btn"
            aria-label="ฉากก่อนหน้า"
            onClick={() => jumpToScene(activeSceneIdx - 1)}
          >
            <SkipBack size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="cinema-btn"
            aria-label="ฉากถัดไป"
            onClick={() => jumpToScene(activeSceneIdx + 1)}
          >
            <SkipForward size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="cinema-btn"
            aria-label="รีเซ็ตแอนิเมชัน"
            onClick={() => {
              setPlaying(false);
              setProgress(0);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="cinema-btn tabular-nums"
            aria-label="ปรับความเร็วแอนิเมชัน"
            onClick={() => setSpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 0.5 : 1))}
          >
            {speed}×
          </button>
        </div>

        <label className="visual-cinema__scrubber">
          <span className="sr-only">เลื่อนเวลาแอนิเมชันพิสูจน์สูตร</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(progress * 100)}
            onChange={(e) => {
              setPlaying(false);
              setProgress(Number(e.target.value) / 100);
            }}
          />
          <span className="tabular-nums">{Math.round(progress * 100)}%</span>
        </label>
      </div>

      {/* 4 Synchronized Scene Chapters */}
      <div className="visual-cinema__scenes" role="tablist" aria-label="เลือกฉากพิสูจน์">
        {config.scenes.map((scene, idx) => (
          <button
            key={scene.titleTh}
            type="button"
            role="tab"
            aria-selected={idx === activeSceneIdx}
            className={`visual-cinema__scene-btn ${idx === activeSceneIdx ? 'is-active' : ''}`}
            onClick={() => jumpToScene(idx)}
          >
            {scene.titleTh}
          </button>
        ))}
      </div>
    </section>
  );
}

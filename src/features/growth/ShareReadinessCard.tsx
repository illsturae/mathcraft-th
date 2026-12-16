import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Flame,
  Share2,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ALL_NOTES, ALL_QUESTIONS, TOPICS, getTopicById } from '../../data/curriculum';
import {
  computeAllTopicsMastery,
  computeOverallReadiness,
  recommendHighRoiTopics,
} from '../../engine';
import {
  computeGrowthLevel,
  useOptionalGrowth,
  useProgress,
  type DiagnosticResultSnapshot,
} from '../../storage';
import { TOPIC_SHORT_LABELS_TH } from './diagnosticBank';
import { getFacultyGoalById, loadSavedFacultyId } from './facultyGoals';
import './growth.css';

const SHARE_SITE_URL = 'https://kritsong.github.io/mathcraft-th/';

export interface ShareReadinessCardProps {
  /** Heading level matching the parent page's sequential outline (`h2` or `h3`). */
  headingLevel?: 'h2' | 'h3';
  /** Optional fresh diagnostic snapshot when mounted inside DiagnosticQuizPage results. */
  diagnosticOverride?: DiagnosticResultSnapshot | null;
}

interface ReadinessSnapshot {
  facultyLabelTh: string;
  facultySublabelTh: string;
  targetScore: number;
  predictedScore: number;
  streakDays: number;
  xpTotal: number;
  level: number;
  strongestChapterTh: string;
  nextFocusChapterTh: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function generateReadinessPngDataUrl(data: ReadinessSnapshot): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;

  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    return null;
  }
  if (!ctx) return null;

  const fontStack = '"IBM Plex Sans Thai", "Sarabun", system-ui, sans-serif';

  // Background: Oxford Navy Editorial
  ctx.fillStyle = '#14213D';
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle editorial border frame
  ctx.strokeStyle = 'rgba(250, 248, 244, 0.18)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 44, 44, 992, 1262, 28);
  ctx.stroke();

  // Top scholarly gold accent bar
  ctx.fillStyle = '#D97706';
  drawRoundedRect(ctx, 88, 86, 904, 10, 5);
  ctx.fill();

  // Brand header
  ctx.fillStyle = '#FDE68A';
  ctx.font = `700 28px ${fontStack}`;
  ctx.fillText('TCAS A-LEVEL READINESS CARD', 88, 152);

  ctx.fillStyle = '#FAF8F4';
  ctx.font = `700 54px ${fontStack}`;
  ctx.fillText('MathCraft TH', 88, 224);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `500 30px ${fontStack}`;
  ctx.fillText(`เป้าหมาย: ${data.facultyLabelTh} (${data.facultySublabelTh})`, 88, 282);

  // Main Score Card
  ctx.fillStyle = '#1B2C4F';
  drawRoundedRect(ctx, 88, 336, 904, 370, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 30px ${fontStack}`;
  ctx.fillText('คะแนนคาดการณ์ A-Level คณิตศาสตร์', 136, 404);

  ctx.fillStyle = '#FAF8F4';
  ctx.font = `700 132px ${fontStack}`;
  ctx.fillText(`${data.predictedScore}`, 136, 548);

  const scoreWidth = ctx.measureText(`${data.predictedScore}`).width;
  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 46px ${fontStack}`;
  ctx.fillText('/ 100 คะแนน', 152 + scoreWidth, 544);

  const gap = Math.max(0, data.targetScore - data.predictedScore);
  ctx.fillStyle = gap === 0 ? '#A7F3D0' : '#FDE68A';
  ctx.font = `700 30px ${fontStack}`;
  ctx.fillText(
    gap === 0
      ? `ถึงเป้าคณะ ${data.targetScore}+ แล้ว!`
      : `อีก ${gap} คะแนน ถึงเกณฑ์เป้าคณะ ${data.targetScore}+`,
    136,
    610,
  );

  // Progress bar inside score card
  ctx.fillStyle = '#101B32';
  drawRoundedRect(ctx, 136, 642, 808, 24, 12);
  ctx.fill();

  const fillWidth = Math.max(24, Math.round((Math.min(100, data.predictedScore) / 100) * 808));
  ctx.fillStyle = '#D97706';
  drawRoundedRect(ctx, 136, 642, fillWidth, 24, 12);
  ctx.fill();

  // Streak & XP Row
  ctx.fillStyle = '#1B2C4F';
  drawRoundedRect(ctx, 88, 742, 434, 156, 20);
  ctx.fill();
  ctx.fillStyle = '#FDE68A';
  ctx.font = `700 28px ${fontStack}`;
  ctx.fillText('สตรีคการฝึกต่อเนื่อง', 124, 798);
  ctx.fillStyle = '#FAF8F4';
  ctx.font = `700 48px ${fontStack}`;
  ctx.fillText(`${data.streakDays} วันติด`, 124, 862);

  ctx.fillStyle = '#1B2C4F';
  drawRoundedRect(ctx, 558, 742, 434, 156, 20);
  ctx.fill();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 28px ${fontStack}`;
  ctx.fillText(`ประสบการณ์สะสม (เลเวล ${data.level})`, 594, 798);
  ctx.fillStyle = '#FAF8F4';
  ctx.font = `700 48px ${fontStack}`;
  ctx.fillText(`${data.xpTotal} XP`, 594, 862);

  // Strongest & Next Focus Chapters
  ctx.fillStyle = '#101B32';
  drawRoundedRect(ctx, 88, 934, 904, 126, 20);
  ctx.fill();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText('บทที่แกร่งที่สุด', 124, 984);
  ctx.fillStyle = '#FAF8F4';
  ctx.font = `700 36px ${fontStack}`;
  ctx.fillText(data.strongestChapterTh, 124, 1034);

  ctx.fillStyle = '#101B32';
  drawRoundedRect(ctx, 88, 1084, 904, 126, 20);
  ctx.fill();
  ctx.fillStyle = '#FDE68A';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText('บทโฟกัสถัดไป (High-ROI)', 124, 1134);
  ctx.fillStyle = '#FAF8F4';
  ctx.font = `700 36px ${fontStack}`;
  ctx.fillText(data.nextFocusChapterTh, 124, 1184);

  // Footer
  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 26px ${fontStack}`;
  ctx.fillText('MathCraft TH · mathcraft-th', 88, 1268);
  ctx.fillStyle = '#FDE68A';
  ctx.font = `600 24px ${fontStack}`;
  ctx.fillText('kritsong.github.io/mathcraft-th', 606, 1268);

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

/**
 * Shareable TCAS Readiness Card (`แชร์การ์ดความพร้อม TCAS`) for Thai Studygram & LINE sharing.
 * 100% offline HTML5 Canvas PNG export + clipboard copy with clean fallbacks.
 */
export function ShareReadinessCard({
  headingLevel = 'h2',
  diagnosticOverride,
}: ShareReadinessCardProps) {
  const headingId = useId();
  const { store: progressStore } = useProgress();
  const growth = useOptionalGrowth();
  const [copied, setCopied] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const downloadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
    };
  }, []);

  const snapshot = useMemo<ReadinessSnapshot>(() => {
    const diag = diagnosticOverride ?? growth?.store.diagnosticResult ?? null;
    const goal = getFacultyGoalById(diag?.facultyGoalId ?? loadSavedFacultyId());

    const topicIds = TOPICS.map((t) => t.id);
    const summaries = computeAllTopicsMastery(
      topicIds,
      [...ALL_QUESTIONS],
      progressStore.questionAttempts,
    );
    const readiness = computeOverallReadiness(summaries);
    const noteCoverage =
      ALL_NOTES.length > 0 ? progressStore.completedSubtopics.length / ALL_NOTES.length : 0;
    const latestMock = progressStore.mockExamHistory[0];

    let predictedScore: number;
    if (diagnosticOverride) {
      predictedScore = diagnosticOverride.calibratedScore;
    } else if (latestMock) {
      const mockPct = latestMock.maxScore > 0 ? (latestMock.score / latestMock.maxScore) * 100 : 0;
      const practiceBlend =
        readiness.totalAttempted > 0 ? readiness.overallAccuracyPct : mockPct;
      predictedScore = Math.round(mockPct * 0.65 + practiceBlend * 0.25 + noteCoverage * 10);
    } else if (readiness.totalAttempted >= 3) {
      const coverageBonus = Math.min(18, Math.round(noteCoverage * 18));
      const practiceScore = Math.round(readiness.overallAccuracyPct * 0.78);
      predictedScore = Math.min(98, Math.max(12, practiceScore + coverageBonus));
    } else if (diag) {
      predictedScore = diag.calibratedScore;
    } else {
      predictedScore = Math.round(
        goal.nationalMean + noteCoverage * 12 + readiness.totalCorrect * 2,
      );
    }

    let strongestChapterTh = 'ยังไม่ได้วัดระดับ (เริ่มทดสอบ 3 นาที)';
    let nextFocusChapterTh = 'ฟังก์ชันกำลังสองและพาราโบลา';

    if (diag && diag.chapterScores.length > 0 && (diagnosticOverride || readiness.totalAttempted < 3)) {
      const sorted = [...diag.chapterScores].sort((a, b) => b.accuracyPct - a.accuracyPct);
      const best = sorted[0];
      const worst = diag.weakestTopicIds[0] ?? sorted[sorted.length - 1]?.topicId;
      if (best) {
        strongestChapterTh = getTopicById(best.topicId)?.titleTh ?? TOPIC_SHORT_LABELS_TH[best.topicId];
      }
      if (worst) {
        nextFocusChapterTh = getTopicById(worst)?.titleTh ?? TOPIC_SHORT_LABELS_TH[worst];
      }
    } else {
      const attemptedSummaries = summaries.filter((s) => s.attemptedCount > 0);
      if (attemptedSummaries.length > 0) {
        const best = [...attemptedSummaries].sort(
          (a, b) => (b.weightedScorePct ?? b.accuracyPct) - (a.weightedScorePct ?? a.accuracyPct),
        )[0];
        if (best) {
          strongestChapterTh = getTopicById(best.topicId)?.titleTh ?? TOPIC_SHORT_LABELS_TH[best.topicId];
        }
      }
      const recs = recommendHighRoiTopics([...TOPICS], summaries, 1);
      if (recs[0]) {
        nextFocusChapterTh = getTopicById(recs[0].topicId)?.titleTh ?? TOPIC_SHORT_LABELS_TH[recs[0].topicId];
      }
    }

    const streakDays = growth?.store.streakDays ?? 0;
    const xpTotal = growth?.store.xpTotal ?? 0;

    return {
      facultyLabelTh: goal.labelTh,
      facultySublabelTh: goal.sublabelTh,
      targetScore: goal.targetScore,
      predictedScore: Math.min(100, Math.max(0, predictedScore)),
      streakDays,
      xpTotal,
      level: computeGrowthLevel(xpTotal),
      strongestChapterTh,
      nextFocusChapterTh,
    };
  }, [
    diagnosticOverride,
    growth?.store.diagnosticResult,
    growth?.store.streakDays,
    growth?.store.xpTotal,
    progressStore.completedSubtopics.length,
    progressStore.mockExamHistory,
    progressStore.questionAttempts,
  ]);

  const gapToTarget = Math.max(0, snapshot.targetScore - snapshot.predictedScore);

  const shareText = useMemo(() => {
    const gapLine =
      gapToTarget === 0
        ? `ถึงเป้า ${snapshot.targetScore}+ แล้ว!`
        : `อีก ${gapToTarget} คะแนนถึงเป้า ${snapshot.targetScore}+`;
    return [
      '📊 อัปเดตความพร้อม A-Level คณิตศาสตร์ (MathCraft TH)',
      `🎯 เป้าหมาย: ${snapshot.facultyLabelTh} (${gapLine})`,
      `📈 คะแนนคาดการณ์: ${snapshot.predictedScore}/100 คะแนน`,
      `🔥 สตรีค: ${snapshot.streakDays} วันติด | ⚡ ${snapshot.xpTotal} XP (เลเวล ${snapshot.level})`,
      `✅ บทที่แกร่งที่สุด: ${snapshot.strongestChapterTh}`,
      `🚀 บทโฟกัสถัดไป: ${snapshot.nextFocusChapterTh}`,
      `ฝึกคณิต A-Level ฟรี + วัดระดับ 3 นาทีได้ที่ ${SHARE_SITE_URL}`,
    ].join('\n');
  }, [gapToTarget, snapshot]);

  const handleCopyText = async () => {
    let didCopy = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand?.('copy');
        document.body.removeChild(ta);
      } catch {
        // Ignore restricted clipboard environments
      }
    }

    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadPng = () => {
    const dataUrl = generateReadinessPngDataUrl(snapshot);
    if (dataUrl && typeof document !== 'undefined') {
      try {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = 'mathcraft-tcas-readiness.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch {
        // Safe fallback in restricted/jsdom environments
      }
    }

    setDownloadStatus('บันทึกการ์ด IG Story (PNG) เรียบร้อย ✓');
    if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
    downloadTimerRef.current = window.setTimeout(() => setDownloadStatus(null), 3500);
  };

  const HeadingTag = headingLevel;

  return (
    <section
      className="share-readiness-section"
      data-testid="share-readiness-card"
      aria-labelledby={headingId}
    >
      <div className="share-readiness-section__header">
        <div>
          <p className="share-readiness-section__eyebrow">
            <Share2 size={14} aria-hidden="true" />
            <span>แชร์การ์ดความพร้อม TCAS · ส่งอวดเพื่อน Studygram / LINE หรือส่งให้ผู้ปกครอง</span>
          </p>
          <HeadingTag id={headingId} className="share-readiness-section__title">
            การ์ดสรุปความพร้อม A-Level ของคุณ
          </HeadingTag>
        </div>
      </div>

      <div className="share-readiness-layout">
        {/* Live Oxford Navy Editorial Preview Card */}
        <div className="share-readiness-preview" aria-label="ตัวอย่างการ์ดความพร้อม TCAS">
          <div className="share-readiness-preview__top-bar" aria-hidden="true" />
          <div className="share-readiness-preview__header">
            <span className="share-readiness-preview__brand">MathCraft TH · mathcraft-th</span>
            <span className="share-readiness-preview__faculty">
              <Target size={13} aria-hidden="true" />
              <span>{snapshot.facultyLabelTh}</span>
            </span>
          </div>

          <div className="share-readiness-preview__score-row">
            <div>
              <span className="share-readiness-preview__score-label">คะแนนคาดการณ์ A-Level</span>
              <div className="share-readiness-preview__score-val tabular-nums">
                {snapshot.predictedScore}
                <span> / 100</span>
              </div>
            </div>

            <div className="share-readiness-preview__chips">
              <span className="share-preview-chip share-preview-chip--streak tabular-nums">
                <Flame size={13} aria-hidden="true" />
                <span>{snapshot.streakDays} วัน</span>
              </span>
              <span className="share-preview-chip share-preview-chip--xp tabular-nums">
                <Zap size={13} aria-hidden="true" />
                <span>{snapshot.xpTotal} XP</span>
              </span>
            </div>
          </div>

          <div className="share-readiness-preview__bar" aria-hidden="true">
            <div
              className="share-readiness-preview__bar-fill"
              style={{ width: `${Math.max(6, snapshot.predictedScore)}%` }}
            />
          </div>
          <p className="share-readiness-preview__goal-note tabular-nums">
            <TrendingUp size={13} aria-hidden="true" />
            <span>
              {gapToTarget === 0
                ? `ถึงเกณฑ์เป้าหมาย ${snapshot.targetScore}+ แล้ว!`
                : `เป้าคณะ ${snapshot.targetScore}+ · เหลือเก็บเพิ่มอีก ${gapToTarget} คะแนน`}
            </span>
          </p>

          <div className="share-readiness-preview__chapters">
            <div className="share-preview-chapter">
              <span className="share-preview-chapter__label share-preview-chapter__label--good">
                บทที่แกร่งที่สุด
              </span>
              <span className="share-preview-chapter__name">{snapshot.strongestChapterTh}</span>
            </div>
            <div className="share-preview-chapter">
              <span className="share-preview-chapter__label share-preview-chapter__label--focus">
                บทโฟกัสถัดไป
              </span>
              <span className="share-preview-chapter__name">{snapshot.nextFocusChapterTh}</span>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="share-readiness-actions">
          <p className="share-readiness-actions__desc">
            ดาวน์โหลดภาพแนวตั้งขนาด 1080×1350 พิกเซลสำหรับลง IG Story / Studygram
            หรือคัดลอกข้อความสรุปผลส่งเข้ากลุ่มเพื่อนติวใน LINE และผู้ปกครองได้ในคลิกเดียว
          </p>

          <div className="share-readiness-actions__buttons">
            <Button
              type="button"
              variant="primary"
              size="md"
              data-testid="share-download-png-btn"
              leftIcon={<Download size={16} aria-hidden="true" />}
              onClick={handleDownloadPng}
            >
              ดาวน์โหลดการ์ด IG Story (PNG)
            </Button>

            <Button
              type="button"
              variant={copied ? 'emerald' : 'secondary'}
              size="md"
              data-testid="share-copy-text-btn"
              data-copied={copied ? 'true' : 'false'}
              leftIcon={
                copied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )
              }
              onClick={handleCopyText}
            >
              {copied ? 'คัดลอกแล้ว' : 'คัดลอกข้อความแชร์ LINE / Studygram'}
            </Button>
          </div>

          {downloadStatus ? (
            <p className="share-readiness-actions__status" role="status">
              {downloadStatus}
            </p>
          ) : null}

          <p className="share-readiness-actions__footnote">
            สร้างภาพบนเครื่องของคุณแบบออฟไลน์ 100% ไม่ส่งข้อมูลส่วนตัวออกภายนอก
          </p>
        </div>
      </div>
    </section>
  );
}

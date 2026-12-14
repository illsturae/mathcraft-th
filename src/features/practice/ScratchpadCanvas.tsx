import { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Grid3X3, PenTool, RotateCcw, Trash2 } from 'lucide-react';
import './practice.css';

interface StrokePoint {
  x: number;
  y: number;
  p: number;
}

interface Stroke {
  tool: 'pen' | 'eraser';
  color: string;
  size: number;
  points: StrokePoint[];
}

// Preserve rough work per question across the current browser session (bounded LRU-style cache)
const SESSION_STROKES = new Map<string, Stroke[]>();
const MAX_CACHED_QUESTIONS = 60;

const INK_COLORS = [
  { id: 'navy', labelTh: 'หมึกกรมท่า', value: '#14213D' },
  { id: 'cobalt', labelTh: 'น้ำเงิน', value: '#1D4ED8' },
  { id: 'crimson', labelTh: 'แดงตรวจทาน', value: '#B91C1C' },
] as const;

export interface ScratchpadCanvasProps {
  questionId: string;
}

/**
 * Built-in Digital Math Scratchpad (`กระดาษทดดิจิทัล`) supporting Mouse, Touch & Apple Pencil.
 * Uses Pointer Events with `touch-action: none`, pressure-aware strokes, dot-grid paper,
 * non-destructive eraser, undo, and per-question session memory.
 */
export function ScratchpadCanvas({ questionId }: ScratchpadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const strokesRef = useRef<Stroke[]>(SESSION_STROKES.get(questionId) ?? []);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].value);
  const [strokeWidth, setStrokeWidth] = useState<number>(2.4);
  const [dotGrid, setDotGrid] = useState<boolean>(true);
  const [strokeCount, setStrokeCount] = useState<number>(strokesRef.current.length);

  const saveSessionStrokes = useCallback(
    (next: Stroke[]) => {
      strokesRef.current = next;
      setStrokeCount(next.length);
      if (SESSION_STROKES.size >= MAX_CACHED_QUESTIONS && !SESSION_STROKES.has(questionId)) {
        const firstKey = SESSION_STROKES.keys().next().value;
        if (firstKey) SESSION_STROKES.delete(firstKey);
      }
      SESSION_STROKES.set(questionId, next);
    },
    [questionId],
  );

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawList = activeStrokeRef.current
      ? [...strokesRef.current, activeStrokeRef.current]
      : strokesRef.current;

    for (const stroke of drawList) {
      if (stroke.points.length === 0) continue;
      ctx.save();
      if (stroke.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = stroke.size * 5;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size;
      }

      ctx.beginPath();
      const first = stroke.points[0];
      ctx.moveTo(first.x, first.y);
      if (stroke.points.length === 1) {
        ctx.lineTo(first.x + 0.1, first.y + 0.1);
      } else {
        for (let i = 1; i < stroke.points.length; i++) {
          const prev = stroke.points[i - 1];
          const curr = stroke.points[i];
          const midX = (prev.x + curr.x) / 2;
          const midY = (prev.y + curr.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
        }
        const last = stroke.points[stroke.points.length - 1];
        ctx.lineTo(last.x, last.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }, []);

  // Load cached strokes whenever questionId switches
  useEffect(() => {
    strokesRef.current = SESSION_STROKES.get(questionId) ?? [];
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redrawAll();
  }, [questionId, redrawAll]);

  // Size canvas cleanly to container with devicePixelRatio
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = 260;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      redrawAll();
    };

    resize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(resize);
      ro.observe(container);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [redrawAll]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const pressure = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5;
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      p: pressure,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (canvas && typeof canvas.setPointerCapture === 'function') {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer events in tests
      }
    }
    const pt = getLocalPoint(e);
    const dynamicSize =
      tool === 'pen' && e.pointerType === 'pen'
        ? Math.max(1.2, strokeWidth * (0.65 + pt.p * 0.85))
        : strokeWidth;

    activeStrokeRef.current = {
      tool,
      color: inkColor,
      size: dynamicSize,
      points: [pt],
    };
    redrawAll();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    e.preventDefault();
    activeStrokeRef.current.points.push(getLocalPoint(e));
    redrawAll();
  };

  const finishStroke = () => {
    if (!activeStrokeRef.current) return;
    const next = [...strokesRef.current, activeStrokeRef.current];
    activeStrokeRef.current = null;
    saveSessionStrokes(next);
    redrawAll();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    saveSessionStrokes(strokesRef.current.slice(0, -1));
    redrawAll();
  };

  const handleClear = () => {
    saveSessionStrokes([]);
    redrawAll();
  };

  return (
    <section
      className="scratchpad"
      data-testid="practice-scratchpad"
      aria-label="กระดาษทดดิจิทัลสำหรับคิดเลข"
    >
      <div className="scratchpad__toolbar">
        <div className="scratchpad__title">
          <PenTool size={15} aria-hidden="true" />
          <span>กระดาษทดดิจิทัล (รองรับเมาส์ / สัมผัส / Apple Pencil)</span>
        </div>

        <div className="scratchpad__controls">
          <div className="scratchpad__colors" role="group" aria-label="เลือกสีหมึก">
            {INK_COLORS.map((swatch) => {
              const active = tool === 'pen' && inkColor === swatch.value;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  className={`scratchpad__swatch ${active ? 'is-active' : ''}`}
                  style={{ backgroundColor: swatch.value }}
                  aria-label={`ปากกาสี${swatch.labelTh}`}
                  aria-pressed={active}
                  title={`ปากกาสี${swatch.labelTh}`}
                  onClick={() => {
                    setTool('pen');
                    setInkColor(swatch.value);
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            className={`scratchpad__tool-btn ${tool === 'eraser' ? 'is-active' : ''}`}
            aria-pressed={tool === 'eraser'}
            onClick={() => setTool((prev) => (prev === 'eraser' ? 'pen' : 'eraser'))}
          >
            <Eraser size={14} aria-hidden="true" />
            <span>ยางลบ</span>
          </button>

          <button
            type="button"
            className="scratchpad__tool-btn"
            onClick={() => setStrokeWidth((prev) => (prev < 3 ? 3.8 : 2.2))}
            title="สลับขนาดเส้นปากกา"
          >
            <span>{strokeWidth < 3 ? 'เส้นเล็ก' : 'เส้นหนา'}</span>
          </button>

          <button
            type="button"
            className={`scratchpad__tool-btn ${dotGrid ? 'is-active' : ''}`}
            aria-pressed={dotGrid}
            onClick={() => setDotGrid((prev) => !prev)}
          >
            <Grid3X3 size={14} aria-hidden="true" />
            <span>{dotGrid ? 'ตารางจุด' : 'กระดาษเปล่า'}</span>
          </button>

          <button
            type="button"
            className="scratchpad__tool-btn"
            disabled={strokeCount === 0}
            onClick={handleUndo}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>ย้อนกลับ</span>
          </button>

          <button
            type="button"
            className="scratchpad__tool-btn"
            disabled={strokeCount === 0}
            onClick={handleClear}
          >
            <Trash2 size={14} aria-hidden="true" />
            <span>ล้าง</span>
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className={`scratchpad__stage ${dotGrid ? 'scratchpad__stage--dots' : ''}`}
      >
        <canvas
          ref={canvasRef}
          className="scratchpad__canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
        {strokeCount === 0 ? (
          <span className="scratchpad__placeholder" aria-hidden="true">
            เขียนทดสมการ วาดกราฟ หรือแยกตัวประกอบตรงนี้ได้เลย — ระบบจำรอยทดไว้ให้ในข้อนี้
          </span>
        ) : null}
      </div>
    </section>
  );
}

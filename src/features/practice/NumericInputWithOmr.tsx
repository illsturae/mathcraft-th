import { useMemo } from 'react';
import type { NumericAnswerSpec } from '../../types';
import { MathFormula } from '../../components/math/MathFormula';
import {
  formatOmrSixDigit,
  normalizeMathInput,
  parseAndEvaluateMath,
} from '../../engine';
import './practice.css';

export interface NumericInputWithOmrProps {
  value: string;
  onChange: (nextValue: string) => void;
  spec: NumericAnswerSpec;
  disabled?: boolean;
}

const KEYPAD_BUTTONS: Array<{ label: string; insert: string; ariaLabel: string }> = [
  { label: '√', insert: 'sqrt(', ariaLabel: 'ใส่รากที่สอง sqrt(' },
  { label: 'π', insert: 'π', ariaLabel: 'ใส่ค่าพาย π' },
  { label: '/', insert: '/', ariaLabel: 'ใส่เครื่องหมายเศษส่วน /' },
  { label: '^', insert: '^', ariaLabel: 'ใส่เลขยกกำลัง ^' },
  { label: '−', insert: '-', ariaLabel: 'ใส่เครื่องหมายลบ' },
  { label: '(', insert: '(', ariaLabel: 'วงเล็บเปิด' },
  { label: ')', insert: ')', ariaLabel: 'วงเล็บปิด' },
];

const OMR_COL_HEADERS = ['พัน', 'ร้อย', 'สิบ', 'หน่วย', 'ส่วนสิบ', 'ส่วนร้อย'];

function parseOmrDigits(raw: string): number[] | null {
  const norm = normalizeMathInput(raw);
  if (norm.errorCode || !norm.normalized) return null;
  const parsed = parseAndEvaluateMath(norm.normalized, { allowUnsimplifiedArithmetic: false });
  if (!parsed.ok || !Number.isFinite(parsed.value)) return null;
  if (parsed.value < 0 || parsed.value > 9999.995) return null;
  const formatted = formatOmrSixDigit(parsed.value);
  if (!formatted) return null;
  const digitsOnly = formatted.replace('.', '');
  if (digitsOnly.length !== 6) return null;
  return digitsOnly.split('').map((ch) => Number(ch));
}

/**
 * Thai A-Level Numeric / Exact Input with Quick Math Keypad, live KaTeX preview,
 * and bi-directionally synced interactive 6-Column OMR Bubble Grid (`0000.00`).
 */
export function NumericInputWithOmr({
  value,
  onChange,
  spec,
  disabled = false,
}: NumericInputWithOmrProps) {
  const previewState = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed) return { kind: 'empty' as const };
    const norm = normalizeMathInput(trimmed);
    if (norm.errorCode) {
      return { kind: 'invalid' as const, messageTh: norm.messageTh ?? 'รูปแบบคำตอบไม่ถูกต้อง' };
    }
    const parsed = parseAndEvaluateMath(norm.normalized, { allowUnsimplifiedArithmetic: true });
    if (!parsed.ok) {
      return { kind: 'invalid' as const, messageTh: parsed.messageTh };
    }
    return { kind: 'valid' as const, latex: parsed.latex, value: parsed.value };
  }, [value]);

  const omrDigits = useMemo(() => parseOmrDigits(value), [value]);
  const omrFormatted = omrDigits
    ? `${omrDigits.slice(0, 4).join('')}.${omrDigits.slice(4, 6).join('')}`
    : '0000.00';

  const handleInsertToken = (token: string) => {
    if (disabled) return;
    onChange(`${value}${token}`);
  };

  const handleClickOmrCell = (colIdx: number, digit: number) => {
    if (disabled) return;
    const baseDigits = omrDigits ? [...omrDigits] : [0, 0, 0, 0, 0, 0];
    baseDigits[colIdx] = digit;
    const intPart = Number(baseDigits.slice(0, 4).join(''));
    const decPart = baseDigits.slice(4, 6).join('');
    onChange(`${intPart}.${decPart}`);
  };

  return (
    <div className="numeric-box">
      <div className="numeric-input-row">
        <label htmlFor="numeric-answer-input" className="track-picker__label">
          พิมพ์คำตอบตัวเลขหรือนิพจน์อย่างง่าย (รองรับเลขไทย ๐–๙, เศษส่วน, ราก, π)
        </label>
        <input
          id="numeric-answer-input"
          type="text"
          className="numeric-input"
          data-testid="practice-numeric-input"
          value={value}
          disabled={disabled}
          placeholder={spec.omrPreview ? 'เช่น 25 หรือ 42.50' : 'เช่น 3/4 หรือ sqrt(3)/2'}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      <div className="math-keypad" role="group" aria-label="แป้นพิมพ์สัญลักษณ์คณิตศาสตร์ด่วน">
        {KEYPAD_BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            className="math-keypad__btn"
            aria-label={btn.ariaLabel}
            disabled={disabled}
            onClick={() => handleInsertToken(btn.insert)}
          >
            {btn.label}
          </button>
        ))}
        <button
          type="button"
          className="math-keypad__btn"
          aria-label="ล้างช่องคำตอบ"
          disabled={disabled || value.length === 0}
          onClick={() => onChange('')}
        >
          ล้าง
        </button>
      </div>

      <div
        className="numeric-preview-card"
        data-testid="practice-numeric-preview"
        aria-live="polite"
      >
        <span className="numeric-preview-label">ตัวอย่างการอ่านสมการ:</span>
        {previewState.kind === 'empty' ? (
          <span className="mcq-option__distractor">ยังไม่ได้กรอกคำตอบ</span>
        ) : previewState.kind === 'valid' ? (
          <MathFormula latex={previewState.latex} displayMode={false} />
        ) : (
          <span className="mcq-option__distractor">{previewState.messageTh}</span>
        )}
      </div>

      {spec.omrPreview ? (
        <div className="omr-sheet" role="group" aria-label="กระดาษคำตอบระบายตัวเลข OMR 6 หลัก">
          <div className="omr-sheet__header">
            <span className="track-picker__label">
              กระดาษคำตอบระบายตัวเลข TCAS A-Level (0000.00–9999.99)
            </span>
            <span className="omr-preview-display" data-testid="practice-omr-preview">
              {omrFormatted}
            </span>
          </div>

          <div className="omr-grid-wrap">
            <div className="omr-grid">
              {[0, 1, 2, 3].map((col) => (
                <div key={col} className="omr-col">
                  <span className="omr-col__head">{OMR_COL_HEADERS[col]}</span>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
                    const active = omrDigits !== null && omrDigits[col] === digit;
                    return (
                      <button
                        key={digit}
                        type="button"
                        className="omr-bubble"
                        data-testid={`practice-omr-cell-${col}-${digit}`}
                        aria-pressed={active}
                        aria-label={`หลัก${OMR_COL_HEADERS[col]} เลข ${digit}`}
                        disabled={disabled}
                        onClick={() => handleClickOmrCell(col, digit)}
                      >
                        {digit}
                      </button>
                    );
                  })}
                </div>
              ))}

              <div className="omr-dot-col" aria-hidden="true">
                .
              </div>

              {[4, 5].map((col) => (
                <div key={col} className="omr-col">
                  <span className="omr-col__head">{OMR_COL_HEADERS[col]}</span>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
                    const active = omrDigits !== null && omrDigits[col] === digit;
                    return (
                      <button
                        key={digit}
                        type="button"
                        className="omr-bubble"
                        data-testid={`practice-omr-cell-${col}-${digit}`}
                        aria-pressed={active}
                        aria-label={`หลัก${OMR_COL_HEADERS[col]} เลข ${digit}`}
                        disabled={disabled}
                        onClick={() => handleClickOmrCell(col, digit)}
                      >
                        {digit}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

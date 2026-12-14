import type { NormalizeResult } from '../types';

/** Maximum allowed input length (after invisible-char strip & trim, before symbol expansion). */
export const MAX_MATH_INPUT_LENGTH = 64;

/** Anchored grouped-thousands pattern (e.g. `2,250`, `-1,250.50`, `+1,000,000`); rejects leading-zero `0,000`. */
const GROUPED_THOUSANDS_RE = /^[+-]?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/;

/**
 * Normalizes Thai numerals, Unicode math operators, fullwidth ASCII, grouped thousands commas,
 * `sqrt` shorthand, and safe implicit multiplication into canonical ASCII parser syntax.
 *
 * Strictly executes a non-conflicting 9-step pipeline and never fuses separated numeric literals
 * (`"1 2"` remains `"1 2"` so the parser cleanly rejects it as `INVALID_SYNTAX`).
 */
export function normalizeMathInput(raw: string): NormalizeResult {
  // Step 1: Type guard, invisible-character strip (zero-width / BOM), and trim
  if (typeof raw !== 'string') {
    return {
      normalized: '',
      errorCode: 'EMPTY_INPUT',
      messageTh: 'กรุณากรอกคำตอบก่อนตรวจ',
    };
  }

  const trimmed = raw.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  if (trimmed.length === 0) {
    return {
      normalized: '',
      errorCode: 'EMPTY_INPUT',
      messageTh: 'กรุณากรอกคำตอบก่อนตรวจ',
    };
  }

  // Step 2: Max length guard (checked after trim, before symbol expansion)
  if (trimmed.length > MAX_MATH_INPUT_LENGTH) {
    return {
      normalized: '',
      errorCode: 'TOO_LONG',
      messageTh: `คำตอบยาวเกินกำหนด (สูงสุด ${MAX_MATH_INPUT_LENGTH} ตัวอักษร)`,
    };
  }

  // Step 3: Thai numerals (๐-๙), fullwidth ASCII (！-～), and ASCII lowercasing
  let s = trimmed.replace(/[๐-๙]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x0e50 + 0x30),
  );
  s = s.replace(/[\uFF01-\uFF5E]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
  );
  s = s.toLowerCase();

  // Step 4: Unicode math operators & symbol normalization (space-pad sqrt & pi so adjacent symbols never fuse)
  s = s.replace(/[\u2212\u2013\u2014\u2012\uFE63]/g, '-');
  s = s.replace(/[\u00D7\u00B7\u2219\u22C5\u2217]/g, '*');
  s = s.replace(/[\u00F7\u2215\u2044]/g, '/');
  s = s.replace(/\u221A/g, ' sqrt ');
  s = s.replace(/[\u03C0\u03A0\u{1D70B}]/gu, ' pi ');
  s = s.trim();

  // Step 5: Anchored grouped-thousands comma stripping (BEFORE internal whitespace removal)
  if (GROUPED_THOUSANDS_RE.test(s)) {
    s = s.replace(/,/g, '');
  }

  // Step 6: Token-safe whitespace cleanup (never merges separated numbers like "1 2" or split words like "p i")
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\s*([+\-*/^()])\s*/g, '$1');

  // Step 7: `sqrt` shorthand expansion (MUST run BEFORE implicit multiplication)
  s = s.replace(/(?<![a-z])sqrt\s*(\d+(?:\.\d+)?|\.\d+)(?![\d.])/g, 'sqrt($1)');
  s = s.replace(/(?<![a-z])sqrt\s+pi(?![a-z])/g, 'sqrt(pi)');

  // Step 8: Implicit multiplication insertion using lookahead for single-pass chained boundaries
  // Rule A: digit followed by standalone `sqrt`, standalone `pi`, or `(`
  s = s.replace(/(\d)\s*(?=(?:sqrt|pi)(?![a-z])|\()/g, '$1*');
  // Rule B: `)` or standalone `pi` followed by digit, standalone `sqrt`, standalone `pi`, or `(`
  s = s.replace(/(\)|(?<![a-z])pi)\s*(?=\d|(?:sqrt|pi)(?![a-z])|\()/g, '$1*');

  // Step 9: Return canonical normalized string
  return { normalized: s };
}

import { expect, type Locator, type Page } from '@playwright/test';
import {
  assertZeroKatexErrors,
  gotoRoute,
  type E2ELabId,
} from './app';

// ============================================================================
// Interactive Math Lab Opaque-Box Helpers (KaTeX MathML-Safe & Sign-Safe)
// ============================================================================

export async function gotoLab(page: Page, labId: E2ELabId): Promise<Locator> {
  await gotoRoute(page, `/labs/${labId}`);
  const labRoot = page.getByTestId(labId);
  await expect(labRoot).toBeVisible();
  await expect(labRoot).toHaveAttribute('data-lab-ready', 'true');
  await assertZeroKatexErrors(labRoot);
  return labRoot;
}

/**
 * Normalizes rendered KaTeX / Thai math readout strings:
 * - Strips zero-width spaces (\u200b) inserted by KaTeX HTML spans
 * - Converts Unicode minus (−, U+2212), en-dash (–), em-dash (—) to ASCII '-'
 * - Converts prime (′) to "'" and divides-bar (∣) to '|'
 * - Collapses whitespace to single spaces and trims
 */
export function normalizeMathText(raw: string): string {
  return raw
    .replace(/\u200b/g, '')
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/\u2032/g, "'")
    .replace(/\u2223/g, '|')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readBalancedGroup(
  str: string,
  startIdx: number,
): { content: string; nextIdx: number } | null {
  let i = startIdx;
  while (i < str.length && /\s/.test(str[i])) {
    i += 1;
  }
  if (i >= str.length) {
    return null;
  }
  if (str[i] !== '{') {
    if (str[i] === '\\') {
      const m = str.slice(i).match(/^\\[a-zA-Z]+/);
      if (m) {
        return { content: m[0], nextIdx: i + m[0].length };
      }
    }
    return { content: str[i], nextIdx: i + 1 };
  }
  let depth = 0;
  const contentStart = i + 1;
  for (let j = i; j < str.length; j += 1) {
    if (str[j] === '{') {
      depth += 1;
    } else if (str[j] === '}') {
      depth -= 1;
      if (depth === 0) {
        return { content: str.slice(contentStart, j), nextIdx: j + 1 };
      }
    }
  }
  return null;
}

/**
 * Converts KaTeX LaTeX source (from `annotation[encoding="application/x-tex"]`)
 * into canonical readable Unicode/ASCII math so fractions, radicals, and symbols
 * match identically across KaTeX and plain-text renderings:
 * - `\frac{\sqrt{3}}{2}` -> `√3/2`
 * - `-\frac{\sqrt{2}}{2}` / `\frac{-\sqrt{2}}{2}` -> `-√2/2`
 * - `\frac{3\pi}{4}` -> `3π/4`
 * - `\pm\frac{4}{3}x` -> `±4/3x`
 */
export function normalizeKatexLatex(tex: string): string {
  let s = tex;
  s = s.replace(/\\(?:left|right|bigl|bigr|Bigl|Bigr|displaystyle|textstyle)\b/g, '');
  s = s.replace(/\\(?:q?quad\b|[,;:!])/g, ' ');
  s = s.replace(/\\mathbb\s*\{\s*R\s*\}/g, 'ℝ');

  for (const cmd of ['text', 'mathrm', 'mathbf', 'operatorname']) {
    const re = new RegExp(`\\\\${cmd}\\s*\\{`);
    let guard = 0;
    while (re.test(s) && guard < 20) {
      guard += 1;
      const m = s.match(re);
      if (!m || m.index === undefined) break;
      const grp = readBalancedGroup(s, m.index + cmd.length + 1);
      if (!grp) break;
      s = s.slice(0, m.index) + grp.content + s.slice(grp.nextIdx);
    }
  }

  let guard = 0;
  while (/\\sqrt\b/.test(s) && guard < 20) {
    guard += 1;
    const m = s.match(/\\sqrt\b/);
    if (!m || m.index === undefined) break;
    const grp = readBalancedGroup(s, m.index + 5);
    if (!grp) break;
    const inner = grp.content.trim();
    const rep = /^[a-zA-Z0-9.]+$/.test(inner) ? `√${inner}` : `√(${inner})`;
    s = s.slice(0, m.index) + rep + s.slice(grp.nextIdx);
  }

  guard = 0;
  while (/\\[dt]?frac\b/.test(s) && guard < 20) {
    guard += 1;
    const m = s.match(/\\[dt]?frac\b/);
    if (!m || m.index === undefined) break;
    const g1 = readBalancedGroup(s, m.index + m[0].length);
    if (!g1) break;
    const g2 = readBalancedGroup(s, g1.nextIdx);
    if (!g2) break;
    const num = g1.content.trim();
    const den = g2.content.trim();
    s = s.slice(0, m.index) + `${num}/${den}` + s.slice(g2.nextIdx);
  }

  s = s
    .replace(/\\pi\b/g, 'π')
    .replace(/\\infty\b/g, '∞')
    .replace(/\\pm\b/g, '±')
    .replace(/\\mp\b/g, '∓')
    .replace(/\\Delta\b/g, 'Δ')
    .replace(/\\le(?:q)?\b/g, '≤')
    .replace(/\\ge(?:q)?\b/g, '≥')
    .replace(/\\approx\b/g, '≈')
    .replace(/\\(?:emptyset|varnothing)\b/g, '∅')
    .replace(/\\times\b/g, '*')
    .replace(/\\cdot\b/g, '*')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}');

  s = normalizeMathText(s);
  s = s.replace(/(^|[(=,:\s])-\s+(?=[\d√π])/g, '$1-');
  return s;
}

/**
 * Extracts all finite signed floating-point numbers from a normalized math string.
 */
export function extractNumbers(text: string): number[] {
  const normalized = normalizeMathText(text);
  const matches = normalized.match(/-?\d+(?:\.\d+)?/g);
  if (!matches) {
    return [];
  }
  return matches.map((m) => Number(m)).filter((n) => Number.isFinite(n));
}

/**
 * Extracts standalone scalar numbers and simple rational fractions (`a/b`),
 * ignoring numbers glued to ASCII variable identifiers (`2a`, `4ac`, `x0`, `PF1`)
 * and stripping radical/pi terms (`√3/2`, `1/√3`, `-√3`, `3π/4`) so their digits
 * never produce bogus scalar matches.
 */
export function extractScalarNumbers(text: string): number[] {
  let s = normalizeMathText(text);
  // Strip NUM / RADICAL|π first, then RADICAL|π (/ NUM) so `1/√3` strips as one unit
  s = s
    .replace(
      /-?\s*\d+(?:\.\d+)?\s*\/\s*(?:\d+(?:\.\d+)?\s*)?(?:√\s*\([^)]+\)|√\s*\d+(?:\.\d+)?|π)/g,
      ' ',
    )
    .replace(
      /-?\s*(?:\d+(?:\.\d+)?\s*)?(?:√\s*\([^)]+\)|√\s*\d+(?:\.\d+)?|π)(?:\s*\/\s*-?\d+(?:\.\d+)?)?/g,
      ' ',
    );

  const re =
    /(?<![a-zA-Z0-9_.])(-?\d+(?:\.\d+)?)(?:\s*\/\s*(-?\d+(?:\.\d+)?))?(?![a-zA-Z0-9_.])/g;
  const out: number[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    const num = Number(m[1]);
    if (m[2] !== undefined) {
      const den = Number(m[2]);
      if (Number.isFinite(num) && Number.isFinite(den) && Math.abs(den) > 1e-12) {
        out.push(num / den);
      }
    } else if (Number.isFinite(num)) {
      out.push(num);
    }
  }
  return out;
}

/**
 * When a readout contains `=`, returns the rightmost RHS segment containing at least
 * one standalone scalar value (or the final RHS segment if none have scalar values).
 * Prevents LHS formula labels/subscripts (`Δ = b² - 4ac`, `P(0 ≤ Z ≤ |z|)`, `f'(x₀)`)
 * from masking wrong computed results while handling symbolic tails like `= 10.00 = 2a`.
 */
export function extractRhsSegment(normalized: string): string {
  if (!normalized.includes('=')) {
    return normalized;
  }
  const parts = normalized.split('=').map((p) => p.trim());
  for (let i = parts.length - 1; i >= 1; i -= 1) {
    if (extractScalarNumbers(parts[i]).length > 0) {
      return parts[i];
    }
  }
  return parts[parts.length - 1];
}

/**
 * Reads visible text inside `locator` while strictly stripping `.katex-mathml`
 * (preventing Chromium's MathML sign-splitting & number-duplication leak),
 * skipping hidden/non-visual nodes, preserving block spacing outside `.katex-html`,
 * and keeping `.katex-html` spans contiguous (`-9`, `(2,-1)`, `y=9x-16`, `[-1,∞)`).
 */
export async function readNormalizedText(locator: Locator): Promise<string> {
  await expect(locator).toBeVisible();
  const raw = await locator.evaluate((root) => {
    const blockTags = new Set([
      'DIV',
      'P',
      'LI',
      'TR',
      'TD',
      'TH',
      'SECTION',
      'ARTICLE',
      'HEADER',
      'FOOTER',
      'BR',
      'H1',
      'H2',
      'H3',
      'H4',
      'H5',
      'H6',
      'DT',
      'DD',
    ]);
    const parts: string[] = [];
    const walk = (node: Node, inKatexHtml: boolean): void => {
      if (node.nodeType === Node.TEXT_NODE) {
        parts.push(node.nodeValue ?? '');
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) {
        return;
      }
      const el = node as HTMLElement;
      if (el.classList.contains('katex-mathml')) {
        return;
      }
      const tag = el.tagName.toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE') {
        return;
      }
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return;
      }
      const nowInKatexHtml = inKatexHtml || el.classList.contains('katex-html');
      const isBlock =
        !nowInKatexHtml &&
        (blockTags.has(tag) ||
          style.display === 'block' ||
          style.display === 'flex' ||
          style.display === 'grid' ||
          style.display === 'table-row' ||
          style.display === 'table-cell');
      if (isBlock) {
        parts.push(' ');
      }
      for (const child of Array.from(el.childNodes)) {
        walk(child, nowInKatexHtml);
      }
      if (isBlock) {
        parts.push(' ');
      }
    };
    walk(root, false);
    return parts.join('');
  });
  return normalizeMathText(raw);
}

/**
 * Reads all raw TeX annotations (`annotation[encoding="application/x-tex"]`) inside `locator`.
 */
export async function readKatexSource(locator: Locator): Promise<string> {
  await expect(locator).toBeVisible();
  const sources = await locator.evaluate((root) =>
    Array.from(root.querySelectorAll('annotation[encoding="application/x-tex"]'))
      .map((node) => (node.textContent ?? '').trim())
      .filter((s) => s.length > 0),
  );
  return sources.join(' ');
}

/**
 * Reads visible text inside `locator` with every `.katex` span replaced in-place
 * by its normalized TeX annotation (`normalizeKatexLatex`), preserving exact DOM
 * ordering with surrounding Thai/plain text while eliminating `.katex-html`
 * bottom-to-top fraction inversion (`21` -> `1/2`, `43π` -> `3π/4`, `-3` -> `-√3`).
 */
export async function readMathText(locator: Locator): Promise<string> {
  await expect(locator).toBeVisible();
  const raw = await locator.evaluate((root) => {
    const blockTags = new Set([
      'DIV',
      'P',
      'LI',
      'TR',
      'TD',
      'TH',
      'SECTION',
      'ARTICLE',
      'HEADER',
      'FOOTER',
      'BR',
      'H1',
      'H2',
      'H3',
      'H4',
      'H5',
      'H6',
      'DT',
      'DD',
    ]);
    const parts: string[] = [];
    const walk = (node: Node, inKatexHtml: boolean): void => {
      if (node.nodeType === Node.TEXT_NODE) {
        parts.push(node.nodeValue ?? '');
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) {
        return;
      }
      const el = node as HTMLElement;
      if (el.classList.contains('katex-mathml')) {
        return;
      }
      const tag = el.tagName.toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE') {
        return;
      }
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return;
      }
      if (el.classList.contains('katex')) {
        const ann = el.querySelector('annotation[encoding="application/x-tex"]');
        const tex = ann?.textContent?.trim();
        if (tex) {
          parts.push(` ${tex} `);
          return;
        }
      }
      const nowInKatexHtml = inKatexHtml || el.classList.contains('katex-html');
      const isBlock =
        !nowInKatexHtml &&
        (blockTags.has(tag) ||
          style.display === 'block' ||
          style.display === 'flex' ||
          style.display === 'grid' ||
          style.display === 'table-row' ||
          style.display === 'table-cell');
      if (isBlock) {
        parts.push(' ');
      }
      for (const child of Array.from(el.childNodes)) {
        walk(child, nowInKatexHtml);
      }
      if (isBlock) {
        parts.push(' ');
      }
    };
    walk(root, false);
    return parts.join('');
  });
  return normalizeKatexLatex(raw);
}

export async function expectNumericClose(
  locator: Locator,
  expected: number,
  tolerance = 0.01,
): Promise<number> {
  const htmlText = await readNormalizedText(locator);
  const mathText = await readMathText(locator);
  expect(htmlText, `Readout unexpectedly contained NaN or Infinity: "${htmlText}"`).not.toMatch(
    /\bNaN\b|\bInfinity\b/i,
  );
  expect(mathText, `Math readout unexpectedly contained NaN or Infinity: "${mathText}"`).not.toMatch(
    /\bNaN\b|\bInfinity\b/i,
  );

  const rhsMath = extractRhsSegment(mathText);
  const nums = extractScalarNumbers(rhsMath);
  const match = nums.find((n) => Math.abs(n - expected) <= tolerance);
  expect(
    match,
    `Expected readout "${mathText}" (RHS: "${rhsMath}") to contain value within ±${tolerance} of ${expected}; extracted [${nums.join(', ')}]`,
  ).toBeDefined();
  return match as number;
}

export async function selectByValueOrLabel(
  locator: Locator,
  value: string,
  labelPattern: RegExp,
): Promise<void> {
  await expect(locator).toBeVisible();
  const tagName = await locator.evaluate((el) => el.tagName.toUpperCase());

  if (tagName === 'SELECT') {
    const options = await locator.locator('option').evaluateAll((els) =>
      els.map((o) => ({
        value: (o as HTMLOptionElement).value,
        label: (o.textContent ?? '').trim(),
      })),
    );
    const exactVal = options.find((o) => o.value === value);
    if (exactVal) {
      await locator.selectOption(exactVal.value);
      return;
    }
    const labelMatch = options.find(
      (o) => labelPattern.test(o.label) || labelPattern.test(o.value),
    );
    expect(
      labelMatch,
      `No <option> matching value="${value}" or ${labelPattern} found in [${options.map((o) => `${o.value}:${o.label}`).join(', ')}]`,
    ).toBeDefined();
    await locator.selectOption((labelMatch as { value: string }).value);
    return;
  }

  // Segmented control / radio / tab container fallback
  const byAttr = locator
    .locator(`[data-value="${value}"], [value="${value}"]`)
    .first();
  if ((await byAttr.count()) > 0) {
    await byAttr.click();
    return;
  }
  const byLabel = locator
    .locator('button, [role="tab"], [role="radio"], label')
    .filter({ hasText: labelPattern })
    .first();
  await expect(byLabel).toBeVisible();
  await byLabel.click();
}

export async function assertSvgIntegrity(labRoot: Locator): Promise<void> {
  const svgs = labRoot.locator('svg');
  const svgCount = await svgs.count();
  expect(svgCount, 'Expected at least 1 <svg> inside interactive lab').toBeGreaterThanOrEqual(
    1,
  );

  const violations = await labRoot.evaluate((root) => {
    const bad: string[] = [];
    const attrs = [
      'd',
      'cx',
      'cy',
      'r',
      'rx',
      'ry',
      'x',
      'y',
      'x1',
      'y1',
      'x2',
      'y2',
      'width',
      'height',
      'points',
    ];
    const shapes = root.querySelectorAll(
      'svg path, svg circle, svg ellipse, svg rect, svg line, svg polygon, svg polyline',
    );
    shapes.forEach((shape, idx) => {
      for (const attr of attrs) {
        const val = shape.getAttribute(attr);
        if (val && /\b(?:NaN|Infinity)\b/i.test(val)) {
          bad.push(`${shape.tagName}[${idx}].${attr}="${val.slice(0, 60)}"`);
        }
      }
    });
    return bad;
  });

  expect(
    violations,
    `SVG geometry contains invalid NaN/Infinity attributes: ${violations.join('; ')}`,
  ).toEqual([]);
}

export async function assertNoSignedZero(locator: Locator): Promise<void> {
  const htmlText = await readNormalizedText(locator);
  const mathText = await readMathText(locator);
  const signedZeroPattern = /(?:^|[\s(=,])-0(?:\.0+)?(?=$|[\s),;°%])/;
  expect(
    htmlText,
    `Signed-zero artifact detected in rendered HTML readout: "${htmlText}"`,
  ).not.toMatch(signedZeroPattern);
  expect(
    mathText,
    `Signed-zero artifact detected in math readout: "${mathText}"`,
  ).not.toMatch(signedZeroPattern);
}

/**
 * Parses coordinate pair `(x, y)` from a vertex/foci readout string.
 */
export function parseFirstPair(text: string): [number, number] {
  const normalized = normalizeMathText(text);
  const match = normalized.match(/\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/);
  expect(
    match,
    `Expected coordinate pair (x, y) in "${normalized}"`,
  ).toBeTruthy();
  return [Number(match![1]), Number(match![2])];
}

function hasSignSafeExactMatch(
  candidate: string,
  pattern: RegExp,
  expectedDecimal: number,
  tolerance: number,
): boolean {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
  const re = new RegExp(pattern.source, flags);
  let m: RegExpExecArray | null;
  while ((m = re.exec(candidate)) !== null) {
    if (expectedDecimal > tolerance) {
      const before = candidate.slice(0, m.index).trimEnd();
      if (before.endsWith('-')) {
        continue;
      }
    }
    return true;
  }
  return false;
}

/**
 * Verifies a trig ratio or exact radian readout that may render:
 * - KaTeX LaTeX (`\frac{\sqrt{3}}{2}`, `-\frac{\sqrt{2}}{2}`, `\frac{\pi}{6}`, `\frac{3\pi}{4}`),
 * - Plain Unicode (`√3/2`, `-√2/2`, `π/6`, `3π/4`), or
 * - Numeric decimal (`0.8660`, `-0.7071`, `0.5236`, `2.3562`).
 * Enforces strict sign safety so `-√3/2` / `-1/2` cannot falsely match positive expectations.
 */
export async function assertTrigRatio(
  locator: Locator,
  expectedDecimal: number,
  exactPattern: RegExp | null,
  tolerance = 0.003,
  exactLatexPattern?: RegExp | null,
): Promise<void> {
  const htmlText = await readNormalizedText(locator);
  const mathText = await readMathText(locator);
  const rawTex = await readKatexSource(locator);

  expect(htmlText, `Trig readout unexpectedly contained NaN/Infinity: "${htmlText}"`).not.toMatch(
    /\bNaN\b|\bInfinity\b/i,
  );
  expect(mathText, `Trig math readout unexpectedly contained NaN/Infinity: "${mathText}"`).not.toMatch(
    /\bNaN\b|\bInfinity\b/i,
  );

  const rhsMath = extractRhsSegment(mathText);
  const rhsHtml = extractRhsSegment(htmlText);
  const nums = extractScalarNumbers(rhsMath);
  const decimalHit = nums.some((n) => Math.abs(n - expectedDecimal) <= tolerance);

  const unicodeHit = exactPattern
    ? hasSignSafeExactMatch(rhsMath, exactPattern, expectedDecimal, tolerance) ||
      hasSignSafeExactMatch(rhsHtml, exactPattern, expectedDecimal, tolerance)
    : false;

  const latexHit =
    exactLatexPattern && rawTex.length > 0
      ? hasSignSafeExactMatch(rawTex, exactLatexPattern, expectedDecimal, tolerance)
      : false;

  expect(
    decimalHit || unicodeHit || latexHit,
    `Expected trig readout "${mathText}" (rawTex: "${rawTex}") to match decimal ${expectedDecimal} (±${tolerance})${exactPattern ? ` or exact ${exactPattern}` : ''}`,
  ).toBe(true);
}

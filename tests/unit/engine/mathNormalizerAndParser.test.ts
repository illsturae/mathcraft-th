import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  MAX_MATH_INPUT_LENGTH,
  MAX_PARSE_DEPTH,
  normalizeMathInput,
  parseAndEvaluateMath,
  parseAndEvaluateMathDetailed,
} from '../../../src/engine';

describe('mathNormalizer (F04)', () => {
  it('handles empty, whitespace, invisible characters, and non-string inputs with EMPTY_INPUT', () => {
    for (const bad of ['', '   ', '\t\n', '\u200B\u200C\u200D\uFEFF', '\u00A0\u3000']) {
      const res = normalizeMathInput(bad);
      expect(res.errorCode).toBe('EMPTY_INPUT');
      expect(res.normalized).toBe('');
      expect(res.messageTh).toBeTruthy();
    }
    const nonStr = normalizeMathInput(null as unknown as string);
    expect(nonStr.errorCode).toBe('EMPTY_INPUT');
  });

  it('enforces max length 64 after trim and before symbol expansion', () => {
    const ok64 = normalizeMathInput('1'.repeat(MAX_MATH_INPUT_LENGTH));
    expect(ok64.errorCode).toBeUndefined();
    expect(ok64.normalized).toHaveLength(64);

    const tooLong = normalizeMathInput('1'.repeat(MAX_MATH_INPUT_LENGTH + 1));
    expect(tooLong.errorCode).toBe('TOO_LONG');
    expect(tooLong.messageTh).toContain('64');

    // Spaces exceeding 64 chars trim to empty -> EMPTY_INPUT, not TOO_LONG
    expect(normalizeMathInput(' '.repeat(100)).errorCode).toBe('EMPTY_INPUT');

    // 20-char expression with √ expands beyond 20 chars safely
    const withRoots = normalizeMathInput('√2+√3+√5+√7+√11');
    expect(withRoots.errorCode).toBeUndefined();
    expect(withRoots.normalized).toBe('sqrt(2)+sqrt(3)+sqrt(5)+sqrt(7)+sqrt(11)');
  });

  it('normalizes Thai numerals, fullwidth ASCII, case, and Unicode operators', () => {
    expect(normalizeMathInput('๒๕').normalized).toBe('25');
    expect(normalizeMathInput('๐๑๒๓๔๕๖๗๘๙').normalized).toBe('0123456789');
    expect(normalizeMathInput('−๓/๔').normalized).toBe('-3/4');
    expect(normalizeMathInput('１２３．５').normalized).toBe('123.5');
    expect(normalizeMathInput('2×3÷4·5−1').normalized).toBe('2*3/4*5-1');
    expect(normalizeMathInput('SQRT(3)/2').normalized).toBe('sqrt(3)/2');
    expect(normalizeMathInput('2PI/3').normalized).toBe('2*pi/3');
    expect(normalizeMathInput('2𝜋/3').normalized).toBe('2*pi/3');
  });

  it('strips anchored grouped thousands commas while rejecting malformed comma forms downstream', () => {
    expect(normalizeMathInput('2,250').normalized).toBe('2250');
    expect(normalizeMathInput('  ๒,๒๕๐  ').normalized).toBe('2250');
    expect(normalizeMathInput('−1,250.50').normalized).toBe('-1250.50');
    expect(normalizeMathInput('+1,000,000').normalized).toBe('+1000000');

    // Invalid comma placements (including leading-zero '0,000') MUST NOT be stripped
    for (const badComma of [
      '0,000',
      '00,000',
      '1,2',
      '1,23',
      '1,000,00',
      ',000',
      '1,000,',
      '1,000.',
      '1, 000',
      '1,000 + 2',
    ]) {
      expect(normalizeMathInput(badComma).normalized).toContain(',');
      const parsed = parseAndEvaluateMath(badComma, { allowUnsimplifiedArithmetic: true });
      expect(parsed.ok).toBe(false);
      if (!parsed.ok) {
        expect(parsed.errorCode).toBe('INVALID_SYNTAX');
      }
    }
  });

  it('preserves token-separating spaces while expanding sqrt shorthand and implicit multiplication', () => {
    expect(normalizeMathInput('sqrt2').normalized).toBe('sqrt(2)');
    expect(normalizeMathInput('√3/2').normalized).toBe('sqrt(3)/2');
    expect(normalizeMathInput('2√3').normalized).toBe('2*sqrt(3)');
    expect(normalizeMathInput('√π').normalized).toBe('sqrt(pi)');
    expect(normalizeMathInput('π√3').normalized).toBe('pi*sqrt(3)');
    expect(normalizeMathInput('√3√2').normalized).toBe('sqrt(3)*sqrt(2)');
    expect(normalizeMathInput('2pi/3').normalized).toBe('2*pi/3');
    expect(normalizeMathInput('(1+√5)(2)').normalized).toBe('(1+sqrt(5))*(2)');
    expect(normalizeMathInput('2(3)').normalized).toBe('2*(3)');
    expect(normalizeMathInput('(2)3').normalized).toBe('(2)*3');
    expect(normalizeMathInput('sqrt(2)pi').normalized).toBe('sqrt(2)*pi');
    expect(normalizeMathInput('pi pi').normalized).toBe('pi*pi');

    // Space-separated numeric/identifier tokens MUST NEVER fuse
    expect(normalizeMathInput('1 2').normalized).toBe('1 2');
    expect(normalizeMathInput('1 1/2').normalized).toBe('1 1/2');
    expect(normalizeMathInput('p i').normalized).toBe('p i');
    expect(normalizeMathInput('sq rt(2)').normalized).toBe('sq rt(2)');
    expect(normalizeMathInput('2pizza').normalized).toBe('2pizza');
  });
});

describe('mathParser security, precedence, domain guards, Anti-Calculator & KaTeX (F04)', () => {
  it('contains strictly zero eval() or Function() usage in engine source files', () => {
    const engineDir = path.resolve(process.cwd(), 'src/engine');
    for (const file of ['mathNormalizer.ts', 'mathParser.ts', 'answerGrader.ts']) {
      const code = fs.readFileSync(path.join(engineDir, file), 'utf8');
      expect(code).not.toMatch(/\beval\s*\(/);
      expect(code).not.toMatch(/\bnew\s+Function\s*\(/);
      expect(code).not.toMatch(/\bFunction\s*\(/);
    }
  });

  it('rejects injection attempts, prototype keys, unknown identifiers, malformed decimals, and chained signs', () => {
    const invalidInputs = [
      'window.alert(1)',
      "eval('1+1')",
      "Function('return 1')()",
      'constructor',
      '__proto__',
      'prototype',
      'sin(0)',
      'cos(pi)',
      'x',
      '1 2',
      '1 1/2',
      'p i',
      'sq rt(2)',
      '.',
      '3.',
      '1..2',
      '1.2.3',
      'sqrt2.5.3',
      'sqrt25.3.1',
      'sqrt()',
      '()',
      '(1+2',
      '1+2)',
      '--2',
      '++2',
      '+-2',
      '-+2',
      '1+-2',
      '1--2',
      '2pizza',
      '(2).5',
    ];

    for (const expr of invalidInputs) {
      const res = parseAndEvaluateMath(expr, { allowUnsimplifiedArithmetic: true });
      expect(res.ok, `Expected "${expr}" to fail`).toBe(false);
      if (!res.ok) {
        expect(res.errorCode).toBe('INVALID_SYNTAX');
      }
    }
  });

  it('enforces MAX_PARSE_DEPTH = 16 boundary for parentheses and right-associative exponentiation', () => {
    const depth16Parens = '('.repeat(MAX_PARSE_DEPTH) + '1' + ')'.repeat(MAX_PARSE_DEPTH);
    const ok16 = parseAndEvaluateMath(depth16Parens);
    expect(ok16.ok).toBe(true);
    if (ok16.ok) expect(ok16.value).toBe(1);

    const depth17Parens = '('.repeat(MAX_PARSE_DEPTH + 1) + '1' + ')'.repeat(MAX_PARSE_DEPTH + 1);
    const fail17 = parseAndEvaluateMath(depth17Parens);
    expect(fail17.ok).toBe(false);
    if (!fail17.ok) expect(fail17.errorCode).toBe('INVALID_SYNTAX');

    const depth17Pow = '2^'.repeat(MAX_PARSE_DEPTH + 1) + '1';
    const fail17Pow = parseAndEvaluateMath(depth17Pow, { allowUnsimplifiedArithmetic: true });
    expect(fail17Pow.ok).toBe(false);
    if (!fail17Pow.ok) expect(fail17Pow.errorCode).toBe('INVALID_SYNTAX');
  });

  it('evaluates operator precedence, associativity, and signed-zero cleanup accurately', () => {
    const cases: ReadonlyArray<readonly [string, number]> = [
      ['-2^2', -4],
      ['(-2)^2', 4],
      ['2^-1', 0.5],
      ['2^3^2', 512],
      ['10-3-2', 5],
      ['12/3/2', 2],
      ['-3/4', -0.75],
      ['3/-4', -0.75],
      ['-0', 0],
    ];

    for (const [expr, expected] of cases) {
      const res = parseAndEvaluateMath(expr, { allowUnsimplifiedArithmetic: true });
      expect(res.ok, `Expected "${expr}" to parse`).toBe(true);
      if (res.ok) {
        expect(res.value).toBeCloseTo(expected, 12);
        if (expected === 0) {
          expect(Object.is(res.value, -0)).toBe(false);
        }
      }
    }
  });

  it('runs runtime DIV_BY_ZERO, DOMAIN_ERROR, and OVERFLOW guards BEFORE Anti-Calculator AST checks', () => {
    const expectedErrors: ReadonlyArray<readonly [string, string]> = [
      ['1/0', 'DIV_BY_ZERO'],
      ['1/(2-2)', 'DIV_BY_ZERO'],
      ['0^-1', 'DIV_BY_ZERO'],
      ['sqrt(-1)', 'DOMAIN_ERROR'],
      ['sqrt(-4)', 'DOMAIN_ERROR'],
      ['0^0', 'DOMAIN_ERROR'],
      ['(-2)^0.5', 'DOMAIN_ERROR'],
      ['2^21', 'OVERFLOW'],
      ['2^-21', 'OVERFLOW'],
      ['10^100', 'OVERFLOW'],
    ];

    // Must emit exact runtime error EVEN with default allowUnsimplifiedArithmetic: false
    for (const [expr, code] of expectedErrors) {
      const res = parseAndEvaluateMath(expr);
      expect(res.ok, `Expected "${expr}" to fail with ${code}`).toBe(false);
      if (!res.ok) {
        expect(res.errorCode).toBe(code);
      }
    }
  });

  it('enforces Anti-Calculator AST Guard by default while permitting valid simplified exact expressions', () => {
    const rejectedExpressions = [
      '40-27-21+10',
      '20+5',
      '1+1',
      '3*4',
      '6/2/3',
      '(1+2)/3',
      '2^3',
      '(-2)^2',
      '(2+3)*sqrt(2)',
      'sqrt(0)',
      'sqrt(1)',
      'sqrt(4)',
      'sqrt(9)',
      'sqrt(0.25)',
      'sqrt(4/9)',
      'sqrt(5)+1+2',
      '1+sqrt(5)+2',
      '(1+sqrt(5))+2',
      'sqrt(2)*2*3',
      'sqrt(3)/2/3',
      '0*pi',
      'pi+0',
      '-(-2)',
      '-(-3/4)',
      '(-3)/(-4)',
      'sqrt(2)^2',
      'pi^0',
    ];

    for (const expr of rejectedExpressions) {
      const res = parseAndEvaluateMath(expr);
      expect(res.ok, `Anti-Calculator should reject "${expr}"`).toBe(false);
      if (!res.ok) {
        expect(res.errorCode).toBe('NOT_SIMPLIFIED');
      }
      // Detailed parser still provides previewLatex for clean UI echo
      const detailed = parseAndEvaluateMathDetailed(expr);
      if (!detailed.ok) {
        expect(detailed.previewLatex).toBeTruthy();
      }
    }

    const allowedExpressions: ReadonlyArray<readonly [string, number, string]> = [
      ['-3/4', -0.75, '-\\frac{3}{4}'],
      ['-(3/4)', -0.75, '-\\frac{3}{4}'],
      ['sqrt(3)/2', Math.sqrt(3) / 2, '\\frac{\\sqrt{3}}{2}'],
      ['-sqrt(2)/2', -Math.sqrt(2) / 2, '-\\frac{\\sqrt{2}}{2}'],
      ['(1+sqrt(5))/2', (1 + Math.sqrt(5)) / 2, '\\frac{1+\\sqrt{5}}{2}'],
      ['(-1+sqrt(5))/2', (-1 + Math.sqrt(5)) / 2, '\\frac{-1+\\sqrt{5}}{2}'],
      ['2-pi/3', 2 - Math.PI / 3, '2-\\frac{\\pi}{3}'],
      ['2*sqrt(3)', 2 * Math.sqrt(3), '2\\sqrt{3}'],
      ['2√3', 2 * Math.sqrt(3), '2\\sqrt{3}'],
      ['2π/3', (2 * Math.PI) / 3, '\\frac{2\\pi}{3}'],
      ['-2*pi/3', (-2 * Math.PI) / 3, '-\\frac{2\\pi}{3}'],
      ['π√3', Math.PI * Math.sqrt(3), '\\pi\\sqrt{3}'],
      ['pi/6', Math.PI / 6, '\\frac{\\pi}{6}'],
      ['sqrt(2)+sqrt(3)', Math.sqrt(2) + Math.sqrt(3), '\\sqrt{2}+\\sqrt{3}'],
      ['3*sqrt(2)/4', (3 * Math.sqrt(2)) / 4, '\\frac{3\\sqrt{2}}{4}'],
      ['sqrt(3/4)', Math.sqrt(3 / 4), '\\sqrt{\\frac{3}{4}}'],
      ['1/sqrt(2)', 1 / Math.sqrt(2), '\\frac{1}{\\sqrt{2}}'],
      ['(sqrt(6)+sqrt(2))/4', (Math.sqrt(6) + Math.sqrt(2)) / 4, '\\frac{\\sqrt{6}+\\sqrt{2}}{4}'],
      ['sqrt(12)', Math.sqrt(12), '\\sqrt{12}'],
      ['-sqrt(2)', -Math.SQRT2, '-\\sqrt{2}'],
      ['-pi', -Math.PI, '-\\pi'],
      ['-sqrt(3)/2', -Math.sqrt(3) / 2, '-\\frac{\\sqrt{3}}{2}'],
      ['pi^2/6', (Math.PI * Math.PI) / 6, '\\frac{\\pi^{2}}{6}'],
    ];

    for (const [expr, expectedVal, expectedLatex] of allowedExpressions) {
      const res = parseAndEvaluateMath(expr);
      expect(res.ok, `Expected "${expr}" to pass Anti-Calculator`).toBe(true);
      if (res.ok) {
        expect(res.value).toBeCloseTo(expectedVal, 12);
        expect(res.latex).toBe(expectedLatex);
        // Every previewLatex MUST compile cleanly under strict KaTeX
        expect(() =>
          katex.renderToString(res.latex, { throwOnError: true, strict: 'error', trust: false }),
        ).not.toThrow();
      }
    }
  });

  it('closes all C1-1 Anti-Calculator identity, cancellation, reducible-radical, and negative-radicand bypasses', () => {
    const bypassExpressions = [
      // Multiplicative identity factors
      '1*sqrt(2)',
      'sqrt(2)*1',
      '1*pi',
      'pi*1',
      '-1*sqrt(2)',
      '-1*pi',
      '(-1)*sqrt(2)',
      // Division by ±1
      'pi/1',
      'sqrt(2)/1',
      '3/1',
      '(-3)/1',
      'sqrt(3)/(-1)',
      // Exponent === 1
      'pi^1',
      'sqrt(2)^1',
      '2^1',
      // Dividing by a fraction
      'sqrt(2)/(1/2)',
      'pi/(1/3)',
      // Multiplying irrational fraction by rational
      'sqrt(3)/2*4',
      'pi/2*4',
      '4*(sqrt(3)/2)',
      // Even powers of sqrt-containing products
      '(2*sqrt(2))^2',
      '(1*sqrt(5))^2',
      'sqrt(2)^2',
      '(sqrt(3)/2)^2',
      '(-2*sqrt(2))^2',
      // Reducible radical products & mixed */ cancellation
      'sqrt(2)*sqrt(2)',
      'sqrt(2)*sqrt(8)',
      'sqrt(2)*sqrt(3)*sqrt(6)',
      'sqrt(2)/2*sqrt(2)',
      'pi*(1/pi)',
      // Like-irrational additive combination & cancellation
      'sqrt(2)-sqrt(2)',
      'pi-pi',
      '20+pi-pi',
      '40*pi-27*pi-21*pi+10*pi',
      '2*sqrt(3)+3*sqrt(3)',
      'sqrt(2)+sqrt(8)',
      'sqrt(pi)-sqrt(pi)',
      // Irrational-by-irrational cancellation in /
      'pi/pi',
      'sqrt(3)/sqrt(3)',
      '2*pi/(4*pi)',
      '(40*pi-27*pi-21*pi+10*pi)/pi',
      '40*pi/pi-27*pi/pi-21*pi/pi+10*pi/pi',
      'sqrt(12)/sqrt(3)',
      '20+5*pi/pi',
      'sqrt(25*pi/pi)',
      // Zero radicand variants
      'sqrt(0)',
      'sqrt(-0)',
    ];

    for (const expr of bypassExpressions) {
      const res = parseAndEvaluateMath(expr);
      expect(res.ok, `Bypass "${expr}" MUST be rejected with NOT_SIMPLIFIED`).toBe(false);
      if (!res.ok) {
        expect(res.errorCode, `Bypass "${expr}" errorCode`).toBe('NOT_SIMPLIFIED');
      }
    }

    // Tiny negative literal radicand MUST emit DOMAIN_ERROR (never clamp to 0)
    const tinyNegDefault = parseAndEvaluateMath('sqrt(-0.0000000000001)');
    expect(tinyNegDefault.ok).toBe(false);
    if (!tinyNegDefault.ok) {
      expect(tinyNegDefault.errorCode).toBe('DOMAIN_ERROR');
    }

    const tinyNegAllowed = parseAndEvaluateMath('sqrt(-0.0000000000001)', {
      allowUnsimplifiedArithmetic: true,
    });
    expect(tinyNegAllowed.ok).toBe(false);
    if (!tinyNegAllowed.ok) {
      expect(tinyNegAllowed.errorCode).toBe('DOMAIN_ERROR');
    }
  });
});

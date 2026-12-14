import type { GradeErrorCode, ParseMathOptions, ParseMathResult } from '../types';
import { normalizeMathInput } from './mathNormalizer';

/** Maximum permitted nesting depth for parentheses, `sqrt(...)`, and right-associative `^`. */
export const MAX_PARSE_DEPTH = 16;

const EPS_ZERO = 1e-12;
const MAX_ABS_EXPONENT = 20;
const VALID_NUMBER_RE = /^(?:\d+(?:\.\d+)?|\.\d+)$/;

/** Pure AST representation of a mathematical expression parsed without `eval` or `Function`. */
export type MathAstNode =
  | { kind: 'number'; raw: string; value: number }
  | { kind: 'pi' }
  | { kind: 'sqrt'; arg: MathAstNode }
  | { kind: 'unary'; op: '+' | '-'; operand: MathAstNode }
  | { kind: 'binary'; op: '+' | '-' | '*' | '/' | '^'; left: MathAstNode; right: MathAstNode }
  | { kind: 'group'; inner: MathAstNode };

/** Structural metadata for an integer-or-decimal rational fraction `a/b` used by `requireReducedFraction`. */
export interface RationalFractionInfo {
  num: bigint;
  den: bigint;
  denNegative: boolean;
  hasDecimal: boolean;
}

/** Detailed parser output used internally by `answerGrader.ts` for AST-level grading rules. */
export type DetailedParseMathResult =
  | {
      ok: true;
      normalized: string;
      ast: MathAstNode;
      value: number;
      latex: string;
      hasIrrational: boolean;
      rationalFraction?: RationalFractionInfo;
      hasRadicalDenominator: boolean;
    }
  | {
      ok: false;
      normalized: string;
      errorCode: GradeErrorCode;
      messageTh: string;
      previewLatex?: string;
    };

type Token =
  | { type: 'NUMBER'; raw: string; value: number }
  | { type: 'PI' }
  | { type: 'SQRT' }
  | { type: 'PLUS' }
  | { type: 'MINUS' }
  | { type: 'STAR' }
  | { type: 'SLASH' }
  | { type: 'CARET' }
  | { type: 'LPAREN' }
  | { type: 'RPAREN' }
  | { type: 'EOF' };

type StepResult<T> =
  | { ok: true; value: T }
  | { ok: false; errorCode: GradeErrorCode; messageTh: string };

function isDigitOrDot(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (code >= 48 && code <= 57) || code === 46;
}

function isLowerAlpha(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return code >= 97 && code <= 122;
}

function isIdentChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (
    (code >= 97 && code <= 122) ||
    (code >= 48 && code <= 57) ||
    code === 95
  );
}

/** Strict whitelist tokenizer: allows only numbers, `pi`, `sqrt`, `+ - * / ^ ( )`, and space boundaries. */
function tokenize(input: string): StepResult<Token[]> {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i]!;

    if (ch === ' ') {
      i += 1;
      continue;
    }

    if (isDigitOrDot(ch)) {
      const start = i;
      while (i < input.length && isDigitOrDot(input[i]!)) {
        i += 1;
      }
      const raw = input.slice(start, i);
      if (!VALID_NUMBER_RE.test(raw)) {
        return {
          ok: false,
          errorCode: 'INVALID_SYNTAX',
          messageTh: `รูปแบบตัวเลข "${raw}" ไม่ถูกต้อง กรุณาตรวจสอบจุดทศนิยม`,
        };
      }
      const numVal = Number(raw);
      if (!Number.isFinite(numVal)) {
        return {
          ok: false,
          errorCode: 'OVERFLOW',
          messageTh: 'ตัวเลขมีค่ามากเกินกว่าจะคำนวณได้',
        };
      }
      tokens.push({ type: 'NUMBER', raw, value: numVal });
      continue;
    }

    if (isLowerAlpha(ch)) {
      const start = i;
      while (i < input.length && isIdentChar(input[i]!)) {
        i += 1;
      }
      const ident = input.slice(start, i);
      if (ident === 'pi') {
        tokens.push({ type: 'PI' });
        continue;
      }
      if (ident === 'sqrt') {
        tokens.push({ type: 'SQRT' });
        continue;
      }
      return {
        ok: false,
        errorCode: 'INVALID_SYNTAX',
        messageTh: `ไม่รองรับสัญลักษณ์หรือตัวแปร "${ident}" ในช่องคำตอบ (รองรับเฉพาะตัวเลข, pi และ sqrt)`,
      };
    }

    switch (ch) {
      case '+':
        tokens.push({ type: 'PLUS' });
        i += 1;
        break;
      case '-':
        tokens.push({ type: 'MINUS' });
        i += 1;
        break;
      case '*':
        tokens.push({ type: 'STAR' });
        i += 1;
        break;
      case '/':
        tokens.push({ type: 'SLASH' });
        i += 1;
        break;
      case '^':
        tokens.push({ type: 'CARET' });
        i += 1;
        break;
      case '(':
        tokens.push({ type: 'LPAREN' });
        i += 1;
        break;
      case ')':
        tokens.push({ type: 'RPAREN' });
        i += 1;
        break;
      default:
        return {
          ok: false,
          errorCode: 'INVALID_SYNTAX',
          messageTh: `พบอักขระที่ไม่รองรับ "${ch}" กรุณาตรวจสอบรูปแบบนิพจน์อีกครั้ง`,
        };
    }
  }

  tokens.push({ type: 'EOF' });
  return { ok: true, value: tokens };
}

class ParseFailure extends Error {
  readonly errorCode: GradeErrorCode;
  readonly messageTh: string;

  constructor(errorCode: GradeErrorCode, messageTh: string) {
    super(messageTh);
    this.errorCode = errorCode;
    this.messageTh = messageTh;
  }
}

/**
 * Recursive-descent parser implementing:
 *   Expr    := Term (('+' | '-') TermNoLeadingSign)*
 *   Term    := Unary (('*' | '/') Unary)*
 *   Unary   := ('+' | '-') Power | Power
 *   Power   := Primary ('^' Unary)?
 *   Primary := NUMBER | 'pi' | 'sqrt' '(' Expr ')' | '(' Expr ')'
 */
function parseTokens(tokens: readonly Token[]): StepResult<MathAstNode> {
  let pos = 0;

  const peek = (): Token => tokens[pos] ?? { type: 'EOF' };
  const consume = (): Token => {
    const tok = peek();
    if (pos < tokens.length) {
      pos += 1;
    }
    return tok;
  };

  const checkDepth = (nextDepth: number): void => {
    if (nextDepth > MAX_PARSE_DEPTH) {
      throw new ParseFailure(
        'INVALID_SYNTAX',
        `นิพจน์ซ้อนวงเล็บหรือเลขชี้กำลังลึกเกินไป (สูงสุด ${MAX_PARSE_DEPTH} ชั้น)`,
      );
    }
  };

  const parseExpr = (depth: number): MathAstNode => {
    let node = parseTerm(depth);

    while (true) {
      const tok = peek();
      if (tok.type !== 'PLUS' && tok.type !== 'MINUS') {
        break;
      }
      const op: '+' | '-' = tok.type === 'PLUS' ? '+' : '-';
      consume();

      const next = peek();
      if (next.type === 'PLUS' || next.type === 'MINUS') {
        throw new ParseFailure(
          'INVALID_SYNTAX',
          'พบเครื่องหมายบวกหรือลบติดกันโดยไม่ใส่วงเล็บ กรุณาตรวจสอบรูปแบบนิพจน์',
        );
      }

      const right = parseTerm(depth);
      node = { kind: 'binary', op, left: node, right };
    }

    return node;
  };

  const parseTerm = (depth: number): MathAstNode => {
    let node = parseUnary(depth);

    while (true) {
      const tok = peek();
      if (tok.type !== 'STAR' && tok.type !== 'SLASH') {
        break;
      }
      const op: '*' | '/' = tok.type === 'STAR' ? '*' : '/';
      consume();

      const right = parseUnary(depth);
      node = { kind: 'binary', op, left: node, right };
    }

    return node;
  };

  const parseUnary = (depth: number): MathAstNode => {
    const tok = peek();
    if (tok.type === 'PLUS' || tok.type === 'MINUS') {
      const op: '+' | '-' = tok.type === 'PLUS' ? '+' : '-';
      consume();
      const next = peek();
      if (next.type === 'PLUS' || next.type === 'MINUS') {
        throw new ParseFailure(
          'INVALID_SYNTAX',
          'พบเครื่องหมายซ้อนกันโดยไม่ใส่วงเล็บ กรุณาตรวจสอบรูปแบบนิพจน์',
        );
      }
      const operand = parsePower(depth);
      return { kind: 'unary', op, operand };
    }
    return parsePower(depth);
  };

  const parsePower = (depth: number): MathAstNode => {
    const base = parsePrimary(depth);
    if (peek().type === 'CARET') {
      consume();
      const nextDepth = depth + 1;
      checkDepth(nextDepth);
      const exponent = parseUnary(nextDepth);
      return { kind: 'binary', op: '^', left: base, right: exponent };
    }
    return base;
  };

  const parsePrimary = (depth: number): MathAstNode => {
    const tok = peek();

    if (tok.type === 'NUMBER') {
      consume();
      return { kind: 'number', raw: tok.raw, value: tok.value };
    }

    if (tok.type === 'PI') {
      consume();
      return { kind: 'pi' };
    }

    if (tok.type === 'SQRT') {
      consume();
      if (peek().type !== 'LPAREN') {
        throw new ParseFailure(
          'INVALID_SYNTAX',
          'กรุณาใส่วงเล็บครอบจำนวนในรากที่สอง เช่น sqrt(3)',
        );
      }
      consume(); // '('
      const nextDepth = depth + 1;
      checkDepth(nextDepth);
      if (peek().type === 'RPAREN') {
        throw new ParseFailure(
          'INVALID_SYNTAX',
          'กรุณาระบุจำนวนภายในวงเล็บของ sqrt(...)',
        );
      }
      const arg = parseExpr(nextDepth);
      if (peek().type !== 'RPAREN') {
        throw new ParseFailure(
          'INVALID_SYNTAX',
          'วงเล็บปิดของ sqrt(...) ไม่ครบ กรุณาตรวจสอบอีกครั้ง',
        );
      }
      consume(); // ')'
      return { kind: 'sqrt', arg };
    }

    if (tok.type === 'LPAREN') {
      consume(); // '('
      const nextDepth = depth + 1;
      checkDepth(nextDepth);
      if (peek().type === 'RPAREN') {
        throw new ParseFailure(
          'INVALID_SYNTAX',
          'พบวงเล็บว่าง () กรุณาตรวจสอบรูปแบบนิพจน์',
        );
      }
      const inner = parseExpr(nextDepth);
      if (peek().type !== 'RPAREN') {
        throw new ParseFailure(
          'INVALID_SYNTAX',
          'วงเล็บเปิด-ปิดไม่สมดุล กรุณาตรวจสอบอีกครั้ง',
        );
      }
      consume(); // ')'
      return { kind: 'group', inner };
    }

    throw new ParseFailure(
      'INVALID_SYNTAX',
      'รูปแบบนิพจน์คณิตศาสตร์ไม่ถูกต้อง กรุณาตรวจสอบเครื่องหมายและวงเล็บอีกครั้ง',
    );
  };

  try {
    const ast = parseExpr(0);
    if (peek().type !== 'EOF') {
      return {
        ok: false,
        errorCode: 'INVALID_SYNTAX',
        messageTh: 'พบรูปแบบนิพจน์ไม่สมบูรณ์หรือมีตัวเลขเว้นวรรคติดกัน กรุณาตรวจสอบอีกครั้ง',
      };
    }
    return { ok: true, value: ast };
  } catch (err) {
    if (err instanceof ParseFailure) {
      return { ok: false, errorCode: err.errorCode, messageTh: err.messageTh };
    }
    return {
      ok: false,
      errorCode: 'INVALID_SYNTAX',
      messageTh: 'รูปแบบนิพจน์คณิตศาสตร์ไม่ถูกต้อง',
    };
  }
}

/** Evaluates AST with strict division-by-zero, domain, overflow, and signed-zero guards. */
function evaluateAst(node: MathAstNode): StepResult<number> {
  const checked = (res: number): StepResult<number> => {
    if (!Number.isFinite(res)) {
      return {
        ok: false,
        errorCode: 'OVERFLOW',
        messageTh: 'ผลลัพธ์มีค่ามากเกินกว่าจะคำนวณได้',
      };
    }
    return { ok: true, value: res === 0 ? 0 : res };
  };

  switch (node.kind) {
    case 'number':
      return checked(node.value);

    case 'pi':
      return { ok: true, value: Math.PI };

    case 'group':
      return evaluateAst(node.inner);

    case 'unary': {
      const inner = evaluateAst(node.operand);
      if (!inner.ok) return inner;
      return checked(node.op === '-' ? -inner.value : inner.value);
    }

    case 'sqrt': {
      const arg = evaluateAst(node.arg);
      if (!arg.ok) return arg;
      const exactArg = tryEvalExactRational(node.arg);
      if (exactArg !== null) {
        if (exactArg.num < 0n) {
          return {
            ok: false,
            errorCode: 'DOMAIN_ERROR',
            messageTh: 'ไม่สามารถหารากที่สองของจำนวนติดลบได้',
          };
        }
        if (exactArg.num === 0n) {
          return { ok: true, value: 0 };
        }
      }
      if (arg.value < -EPS_ZERO || (arg.value < 0 && !containsAdditiveOp(node.arg))) {
        return {
          ok: false,
          errorCode: 'DOMAIN_ERROR',
          messageTh: 'ไม่สามารถหารากที่สองของจำนวนติดลบได้',
        };
      }
      const clamped = arg.value < 0 ? 0 : arg.value;
      return checked(Math.sqrt(clamped));
    }

    case 'binary': {
      const left = evaluateAst(node.left);
      if (!left.ok) return left;
      const right = evaluateAst(node.right);
      if (!right.ok) return right;

      const l = left.value;
      const r = right.value;

      switch (node.op) {
        case '+':
          return checked(l + r);
        case '-':
          return checked(l - r);
        case '*':
          return checked(l * r);
        case '/':
          if (Math.abs(r) < EPS_ZERO) {
            return {
              ok: false,
              errorCode: 'DIV_BY_ZERO',
              messageTh: 'ไม่สามารถหารด้วยศูนย์ได้',
            };
          }
          return checked(l / r);
        case '^': {
          if (Math.abs(r) > MAX_ABS_EXPONENT) {
            return {
              ok: false,
              errorCode: 'OVERFLOW',
              messageTh: `เลขชี้กำลังเกินขอบเขตที่กำหนด (ต้องอยู่ระหว่าง -${MAX_ABS_EXPONENT} ถึง ${MAX_ABS_EXPONENT})`,
            };
          }
          if (Math.abs(l) < EPS_ZERO) {
            if (r < -EPS_ZERO) {
              return {
                ok: false,
                errorCode: 'DIV_BY_ZERO',
                messageTh: 'ไม่สามารถยกกำลังติดลบของศูนย์ได้ (เทียบเท่าการหารด้วยศูนย์)',
              };
            }
            if (Math.abs(r) < EPS_ZERO) {
              return {
                ok: false,
                errorCode: 'DOMAIN_ERROR',
                messageTh: '0^0 ไม่นิยามในระบบจำนวนจริง',
              };
            }
            return { ok: true, value: 0 };
          }
          if (l < -EPS_ZERO) {
            const nearestInt = Math.round(r);
            if (Math.abs(r - nearestInt) >= 1e-9) {
              return {
                ok: false,
                errorCode: 'DOMAIN_ERROR',
                messageTh: 'ไม่สามารถยกกำลังจำนวนติดลบด้วยเลขชี้กำลังที่ไม่ใช่จำนวนเต็มได้',
              };
            }
            return checked(Math.pow(l, nearestInt));
          }
          return checked(Math.pow(l, r));
        }
      }
    }
  }
}

function unwrapGroup(node: MathAstNode): MathAstNode {
  let curr = node;
  while (curr.kind === 'group') {
    curr = curr.inner;
  }
  return curr;
}

function containsIrrational(node: MathAstNode): boolean {
  switch (node.kind) {
    case 'number':
      return false;
    case 'pi':
    case 'sqrt':
      return true;
    case 'group':
      return containsIrrational(node.inner);
    case 'unary':
      return containsIrrational(node.operand);
    case 'binary':
      return containsIrrational(node.left) || containsIrrational(node.right);
  }
}

function containsSqrt(node: MathAstNode): boolean {
  switch (node.kind) {
    case 'number':
    case 'pi':
      return false;
    case 'sqrt':
      return true;
    case 'group':
      return containsSqrt(node.inner);
    case 'unary':
      return containsSqrt(node.operand);
    case 'binary':
      return containsSqrt(node.left) || containsSqrt(node.right);
  }
}

function containsAdditiveOp(node: MathAstNode): boolean {
  switch (node.kind) {
    case 'number':
    case 'pi':
      return false;
    case 'group':
      return containsAdditiveOp(node.inner);
    case 'unary':
      return containsAdditiveOp(node.operand);
    case 'sqrt':
      return containsAdditiveOp(node.arg);
    case 'binary':
      if (node.op === '+' || node.op === '-') {
        return true;
      }
      return containsAdditiveOp(node.left) || containsAdditiveOp(node.right);
  }
}

function containsNonUnitDivision(node: MathAstNode): boolean {
  switch (node.kind) {
    case 'number':
    case 'pi':
      return false;
    case 'group':
      return containsNonUnitDivision(node.inner);
    case 'unary':
      return containsNonUnitDivision(node.operand);
    case 'sqrt':
      return containsNonUnitDivision(node.arg);
    case 'binary':
      if (node.op === '/') {
        const rightEval = evaluateAst(node.right);
        if (!rightEval.ok || Math.abs(Math.abs(rightEval.value) - 1) >= EPS_ZERO) {
          return true;
        }
      }
      return containsNonUnitDivision(node.left) || containsNonUnitDivision(node.right);
  }
}

function hasRadicalDenominator(node: MathAstNode): boolean {
  switch (node.kind) {
    case 'number':
    case 'pi':
      return false;
    case 'group':
      return hasRadicalDenominator(node.inner);
    case 'unary':
      return hasRadicalDenominator(node.operand);
    case 'sqrt':
      // Division inside sqrt(...) (e.g. `sqrt(1/2)`, `sqrt(3/4)`) leaves an unrationalized denominator
      if (containsNonUnitDivision(node.arg)) {
        return true;
      }
      return hasRadicalDenominator(node.arg);
    case 'binary':
      if (node.op === '/' && containsSqrt(node.right)) {
        return true;
      }
      // Negative exponent on a sqrt-containing base (e.g. `sqrt(2)^(-1)`, `(2*sqrt(3))^(-1)`)
      if (node.op === '^' && containsSqrt(node.left)) {
        const expEval = evaluateAst(node.right);
        if (expEval.ok && expEval.value < -EPS_ZERO) {
          return true;
        }
      }
      return hasRadicalDenominator(node.left) || hasRadicalDenominator(node.right);
  }
}

function absBigInt(n: bigint): bigint {
  return n < 0n ? -n : n;
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function isBigIntSquare(n: bigint): boolean {
  if (n < 0n) return false;
  if (n === 0n || n === 1n) return true;
  let lo = 1n;
  let hi = n;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1n;
    const sq = mid * mid;
    if (sq === n) return true;
    if (sq < n) {
      lo = mid + 1n;
    } else {
      hi = mid - 1n;
    }
  }
  return false;
}

/** Parses a validated decimal/integer literal string (e.g. `"0.25"`, `".5"`, `"4"`) into exact `BigInt` ratio `num/den`. */
function parseDecimalLiteralToRatio(raw: string): { num: bigint; den: bigint } {
  const dotIdx = raw.indexOf('.');
  if (dotIdx === -1) {
    return { num: BigInt(raw), den: 1n };
  }
  const intPart = raw.slice(0, dotIdx);
  const fracPart = raw.slice(dotIdx + 1);
  const digits = (intPart + fracPart).replace(/^0+(?=\d)/, '') || '0';
  const den = 10n ** BigInt(fracPart.length);
  return { num: BigInt(digits), den };
}

function isSimpleRationalAtom(node: MathAstNode): boolean {
  const unwrapped = unwrapGroup(node);
  if (unwrapped.kind === 'number') return true;
  if (unwrapped.kind === 'unary') {
    return unwrapGroup(unwrapped.operand).kind === 'number';
  }
  return false;
}

function extractAtomRatio(node: MathAstNode): { num: bigint; den: bigint } | null {
  const unwrapped = unwrapGroup(node);
  if (unwrapped.kind === 'number') {
    return parseDecimalLiteralToRatio(unwrapped.raw);
  }
  if (unwrapped.kind === 'unary') {
    const inner = unwrapGroup(unwrapped.operand);
    if (inner.kind !== 'number') return null;
    const ratio = parseDecimalLiteralToRatio(inner.raw);
    return {
      num: unwrapped.op === '-' ? -ratio.num : ratio.num,
      den: ratio.den,
    };
  }
  return null;
}

function countAtomUnarySigns(node: MathAstNode): number {
  const unwrapped = unwrapGroup(node);
  if (unwrapped.kind === 'unary') {
    return 1;
  }
  return 0;
}

function isSimpleRationalFraction(node: MathAstNode): boolean {
  let curr = unwrapGroup(node);
  let signCount = 0;
  if (curr.kind === 'unary') {
    signCount += 1;
    const operand = unwrapGroup(curr.operand);
    if (operand.kind === 'unary') return false;
    curr = operand;
  }
  if (curr.kind !== 'binary' || curr.op !== '/') return false;
  if (!isSimpleRationalAtom(curr.left) || !isSimpleRationalAtom(curr.right)) {
    return false;
  }
  signCount += countAtomUnarySigns(curr.left) + countAtomUnarySigns(curr.right);
  return signCount <= 1;
}

/** Exact BigInt perfect-square check for rational `sqrt(...)` arguments (`0`, `1`, `4`, `0.25`, `4/9`). */
function isPerfectSquareRational(argNode: MathAstNode): boolean {
  let curr = unwrapGroup(argNode);
  let sign = 1n;

  if (curr.kind === 'unary') {
    if (curr.op === '-') sign = -sign;
    curr = unwrapGroup(curr.operand);
  }

  let num: bigint;
  let den: bigint;

  if (curr.kind === 'number') {
    const r = parseDecimalLiteralToRatio(curr.raw);
    num = sign * r.num;
    den = r.den;
  } else if (curr.kind === 'binary' && curr.op === '/') {
    const lr = extractAtomRatio(curr.left);
    const rr = extractAtomRatio(curr.right);
    if (!lr || !rr || rr.num === 0n) return false;
    num = sign * lr.num * rr.den;
    den = lr.den * rr.num;
    if (den < 0n) {
      num = -num;
      den = -den;
    }
  } else {
    return false;
  }

  if (num < 0n || den <= 0n) return false;
  if (num === 0n) return true;

  const g = gcdBigInt(num, den);
  const redNum = num / g;
  const redDen = den / g;
  return isBigIntSquare(redNum) && isBigIntSquare(redDen);
}

/** Extracts top-level simple fraction metadata for `requireReducedFraction` in `exact_rational` mode. */
function extractRationalFractionInfo(ast: MathAstNode): RationalFractionInfo | undefined {
  let curr = unwrapGroup(ast);
  let outerSign = 1n;
  if (curr.kind === 'unary') {
    if (curr.op === '-') outerSign = -1n;
    curr = unwrapGroup(curr.operand);
  }
  if (curr.kind !== 'binary' || curr.op !== '/') {
    return undefined;
  }
  if (!isSimpleRationalAtom(curr.left) || !isSimpleRationalAtom(curr.right)) {
    return undefined;
  }

  const getRawAtom = (n: MathAstNode): { sign: bigint; raw: string } | null => {
    const u = unwrapGroup(n);
    if (u.kind === 'number') return { sign: 1n, raw: u.raw };
    if (u.kind === 'unary') {
      const inner = unwrapGroup(u.operand);
      if (inner.kind === 'number') {
        return { sign: u.op === '-' ? -1n : 1n, raw: inner.raw };
      }
    }
    return null;
  };

  const leftAtom = getRawAtom(curr.left);
  const rightAtom = getRawAtom(curr.right);
  if (!leftAtom || !rightAtom) return undefined;

  const hasDecimal = leftAtom.raw.includes('.') || rightAtom.raw.includes('.');
  const leftRatio = parseDecimalLiteralToRatio(leftAtom.raw);
  const rightRatio = parseDecimalLiteralToRatio(rightAtom.raw);

  const denNegative = rightAtom.sign < 0n;
  const num = outerSign * leftAtom.sign * leftRatio.num * rightRatio.den;
  const den = rightAtom.sign * leftRatio.den * rightRatio.num;

  return { num, den, denNegative, hasDecimal };
}

const MAX_EXACT_BIGINT = 10n ** 60n;

interface ExactRational {
  num: bigint;
  den: bigint;
}

const SMALL_PRIMES: readonly bigint[] = (() => {
  const limit = 1000;
  const composite = new Uint8Array(limit + 1);
  const primes: bigint[] = [];
  for (let p = 2; p <= limit; p += 1) {
    if (composite[p] === 0) {
      primes.push(BigInt(p));
      for (let m = p * p; m <= limit; m += p) {
        composite[m] = 1;
      }
    }
  }
  return primes;
})();

function reduceExactRational(num: bigint, den: bigint): ExactRational | null {
  if (den === 0n) return null;
  let n = num;
  let d = den;
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  if (n === 0n) return { num: 0n, den: 1n };
  const g = gcdBigInt(n, d);
  n /= g;
  d /= g;
  if (absBigInt(n) > MAX_EXACT_BIGINT || d > MAX_EXACT_BIGINT) {
    return null;
  }
  return { num: n, den: d };
}

function tryEvalExactRational(node: MathAstNode): ExactRational | null {
  switch (node.kind) {
    case 'number': {
      const r = parseDecimalLiteralToRatio(node.raw);
      return reduceExactRational(r.num, r.den);
    }
    case 'pi':
    case 'sqrt':
      return null;
    case 'group':
      return tryEvalExactRational(node.inner);
    case 'unary': {
      const inner = tryEvalExactRational(node.operand);
      if (!inner) return null;
      return node.op === '-' ? { num: -inner.num, den: inner.den } : inner;
    }
    case 'binary': {
      const l = tryEvalExactRational(node.left);
      if (!l) return null;
      const r = tryEvalExactRational(node.right);
      if (!r) return null;
      switch (node.op) {
        case '+':
          return reduceExactRational(l.num * r.den + r.num * l.den, l.den * r.den);
        case '-':
          return reduceExactRational(l.num * r.den - r.num * l.den, l.den * r.den);
        case '*':
          return reduceExactRational(l.num * r.num, l.den * r.den);
        case '/':
          if (r.num === 0n) return null;
          return reduceExactRational(l.num * r.den, l.den * r.num);
        case '^': {
          if (r.den !== 1n) return null;
          const exp = Number(r.num);
          if (!Number.isSafeInteger(exp) || Math.abs(exp) > MAX_ABS_EXPONENT) return null;
          if (exp === 0) return l.num === 0n ? null : { num: 1n, den: 1n };
          if (exp < 0) {
            if (l.num === 0n) return null;
            const e = BigInt(-exp);
            return reduceExactRational(l.den ** e, l.num ** e);
          }
          const e = BigInt(exp);
          return reduceExactRational(l.num ** e, l.den ** e);
        }
      }
    }
  }
}

function isExactRationalPerfectSquare(r: ExactRational): boolean {
  if (r.num < 0n || r.den <= 0n) return false;
  if (r.num === 0n) return true;
  return isBigIntSquare(r.num) && isBigIntSquare(r.den);
}

function squareFreeKernelOfBigInt(m: bigint): bigint {
  if (m <= 1n || isBigIntSquare(m)) return 1n;
  let rem = m;
  let kernel = 1n;
  for (const p of SMALL_PRIMES) {
    if (p * p > rem) break;
    if (rem % p === 0n) {
      let odd = false;
      while (rem % p === 0n) {
        rem /= p;
        odd = !odd;
      }
      if (odd) {
        kernel *= p;
      }
    }
  }
  if (rem > 1n && !isBigIntSquare(rem)) {
    kernel *= rem;
  }
  return kernel;
}

function squareFreeKernelOfRational(r: ExactRational): bigint | null {
  if (r.num <= 0n || r.den <= 0n) return null;
  return squareFreeKernelOfBigInt(r.num * r.den);
}

function squareFreeProduct(k1: bigint, k2: bigint): bigint {
  const g = gcdBigInt(k1, k2);
  return (k1 / g) * (k2 / g);
}

interface MonomialBasis {
  piPower: number;
  kernel: bigint;
}

function classifyMonomialBasis(node: MathAstNode): MonomialBasis | null {
  switch (node.kind) {
    case 'number':
      return { piPower: 0, kernel: 1n };
    case 'pi':
      return { piPower: 1, kernel: 1n };
    case 'group':
      return classifyMonomialBasis(node.inner);
    case 'unary':
      return classifyMonomialBasis(node.operand);
    case 'sqrt': {
      if (containsIrrational(node.arg)) return null;
      const r = tryEvalExactRational(node.arg);
      if (!r || r.num <= 0n) return null;
      const kernel = squareFreeKernelOfRational(r);
      return kernel !== null ? { piPower: 0, kernel } : null;
    }
    case 'binary': {
      if (node.op === '+' || node.op === '-') return null;
      if (node.op === '*') {
        const l = classifyMonomialBasis(node.left);
        const r = classifyMonomialBasis(node.right);
        if (!l || !r) return null;
        return {
          piPower: l.piPower + r.piPower,
          kernel: squareFreeProduct(l.kernel, r.kernel),
        };
      }
      if (node.op === '/') {
        const l = classifyMonomialBasis(node.left);
        const r = classifyMonomialBasis(node.right);
        if (!l || !r) return null;
        return {
          piPower: l.piPower - r.piPower,
          kernel: squareFreeProduct(l.kernel, r.kernel),
        };
      }
      // '^'
      if (containsIrrational(node.right)) return null;
      const expR = tryEvalExactRational(node.right);
      if (!expR || expR.den !== 1n) return null;
      const exp = Number(expR.num);
      if (!Number.isSafeInteger(exp) || Math.abs(exp) > MAX_ABS_EXPONENT) return null;
      const base = classifyMonomialBasis(node.left);
      if (!base) return null;
      return {
        piPower: base.piPower * exp,
        kernel: exp % 2 === 0 ? 1n : base.kernel,
      };
    }
  }
}

function basisKey(basis: MonomialBasis): string {
  return `${basis.piPower}:${basis.kernel.toString()}`;
}

function stripSignAndGroup(node: MathAstNode): MathAstNode {
  let curr = unwrapGroup(node);
  while (curr.kind === 'unary') {
    curr = unwrapGroup(curr.operand);
  }
  return curr;
}

function astStructurallyEqual(a: MathAstNode, b: MathAstNode): boolean {
  const ua = unwrapGroup(a);
  const ub = unwrapGroup(b);
  if (ua.kind !== ub.kind) return false;
  switch (ua.kind) {
    case 'number':
      return ub.kind === 'number' && Math.abs(ua.value - ub.value) < EPS_ZERO;
    case 'pi':
      return true;
    case 'sqrt':
      return ub.kind === 'sqrt' && astStructurallyEqual(ua.arg, ub.arg);
    case 'unary':
      return ub.kind === 'unary' && ua.op === ub.op && astStructurallyEqual(ua.operand, ub.operand);
    case 'binary':
      return (
        ub.kind === 'binary' &&
        ua.op === ub.op &&
        astStructurallyEqual(ua.left, ub.left) &&
        astStructurallyEqual(ua.right, ub.right)
      );
    case 'group':
      return false;
  }
}

/** Returns true if a multiplicative/divisive expression directly carries a `sqrt(...)` factor that squares away under even powers. */
function hasDirectSqrtFactor(node: MathAstNode): boolean {
  const u = unwrapGroup(node);
  switch (u.kind) {
    case 'sqrt':
      return true;
    case 'unary':
      return hasDirectSqrtFactor(u.operand);
    case 'binary':
      if (u.op === '*' || u.op === '/') {
        return hasDirectSqrtFactor(u.left) || hasDirectSqrtFactor(u.right);
      }
      if (u.op === '^') {
        return hasDirectSqrtFactor(u.left);
      }
      return false;
    default:
      return false;
  }
}

function hasMultiplicativePiFactor(node: MathAstNode): boolean {
  const u = unwrapGroup(node);
  switch (u.kind) {
    case 'pi':
      return true;
    case 'unary':
      return hasMultiplicativePiFactor(u.operand);
    case 'binary':
      if (u.op === '*') {
        return hasMultiplicativePiFactor(u.left) || hasMultiplicativePiFactor(u.right);
      }
      if (u.op === '/') {
        return hasMultiplicativePiFactor(u.left);
      }
      if (u.op === '^') {
        const expEval = evaluateAst(u.right);
        return expEval.ok && expEval.value > EPS_ZERO && hasMultiplicativePiFactor(u.left);
      }
      return false;
    default:
      return false;
  }
}

function everyAdditiveTermHasPiFactor(node: MathAstNode): boolean {
  const terms: MathAstNode[] = [];
  flattenAdditive(node, terms);
  return terms.length > 0 && terms.every((term) => hasMultiplicativePiFactor(term));
}

function everyAdditiveTermSharesSqrtKernel(node: MathAstNode, targetKernel: bigint): boolean {
  if (targetKernel <= 1n) return false;
  const terms: MathAstNode[] = [];
  flattenAdditive(node, terms);
  if (terms.length === 0) return false;
  for (const term of terms) {
    const b = classifyMonomialBasis(term);
    if (!b || b.kernel <= 1n || gcdBigInt(b.kernel, targetKernel) <= 1n) {
      return false;
    }
  }
  return true;
}

function flattenAdditive(node: MathAstNode, out: MathAstNode[]): void {
  const u = unwrapGroup(node);
  if (u.kind === 'binary' && (u.op === '+' || u.op === '-')) {
    flattenAdditive(u.left, out);
    flattenAdditive(u.right, out);
    return;
  }
  out.push(node);
}

function flattenMultiplicative(node: MathAstNode, out: MathAstNode[]): void {
  const u = unwrapGroup(node);
  if (u.kind === 'binary' && u.op === '*') {
    flattenMultiplicative(u.left, out);
    flattenMultiplicative(u.right, out);
    return;
  }
  out.push(node);
}

const NOT_SIMPLIFIED_MSG =
  'กรุณาคำนวณผลลัพธ์สุดท้ายให้อยู่ในรูปอย่างง่าย (ไม่ใส่การบวก ลบ คูณ หรือยกกำลังค้างไว้)';

/**
 * Anti-Calculator AST Guard (`allowUnsimplifiedArithmetic: false` by default).
 * Rejects unsimplified rational arithmetic (`40-27-21+10`, `20+5`, `3*4`, `2^3`, `sqrt(4)`, `(1+2)/3`),
 * identity operations (`1*sqrt(2)`, `pi/1`, `pi^1`), like-irrational combination/cancellation (`sqrt(2)-sqrt(2)`,
 * `pi/pi`, `sqrt(12)/sqrt(3)`, `sqrt(2)*sqrt(8)`), and reducible mixed products (`sqrt(3)/2*4`, `sqrt(2)/(1/2)`),
 * while permitting canonical exact symbolic forms (`-3/4`, `(1+sqrt(5))/2`, `2-pi/3`, `2*sqrt(3)`, `(sqrt(6)+sqrt(2))/4`).
 */
function validateSimplifiedAst(node: MathAstNode): StepResult<true> {
  const reject = (): StepResult<true> => ({
    ok: false,
    errorCode: 'NOT_SIMPLIFIED',
    messageTh: NOT_SIMPLIFIED_MSG,
  });

  switch (node.kind) {
    case 'number':
    case 'pi':
      return { ok: true, value: true };

    case 'group':
      return validateSimplifiedAst(node.inner);

    case 'unary': {
      const inner = unwrapGroup(node.operand);
      if (inner.kind === 'unary') {
        return reject();
      }
      if (
        inner.kind === 'binary' &&
        inner.op === '/' &&
        !containsIrrational(inner) &&
        !isSimpleRationalFraction(node)
      ) {
        return reject();
      }
      return validateSimplifiedAst(node.operand);
    }

    case 'sqrt': {
      const argValid = validateSimplifiedAst(node.arg);
      if (!argValid.ok) return argValid;
      const argEval = evaluateAst(node.arg);
      if (argEval.ok && argEval.value <= EPS_ZERO) {
        return reject();
      }
      if (!containsIrrational(node.arg) && isPerfectSquareRational(node.arg)) {
        return reject();
      }
      return { ok: true, value: true };
    }

    case 'binary': {
      switch (node.op) {
        case '^': {
          const lv = validateSimplifiedAst(node.left);
          if (!lv.ok) return lv;
          const rv = validateSimplifiedAst(node.right);
          if (!rv.ok) return rv;

          const leftIrr = containsIrrational(node.left);
          const rightIrr = containsIrrational(node.right);

          if (!leftIrr && !rightIrr) {
            return reject();
          }

          if (!rightIrr) {
            const expEval = evaluateAst(node.right);
            if (expEval.ok) {
              // Reject x^0 and x^1 identity powers
              if (
                Math.abs(expEval.value) < EPS_ZERO ||
                Math.abs(expEval.value - 1) < EPS_ZERO
              ) {
                return reject();
              }
              // Reject even integer powers >= 2 on bases with a direct sqrt factor (e.g. `(2*sqrt(2))^2`, `(sqrt(3)/2)^2`)
              if (hasDirectSqrtFactor(node.left)) {
                const nearestInt = Math.round(expEval.value);
                if (
                  Math.abs(expEval.value - nearestInt) < 1e-9 &&
                  Math.abs(nearestInt) >= 2 &&
                  nearestInt % 2 === 0
                ) {
                  return reject();
                }
              }
            }
          }
          return { ok: true, value: true };
        }

        case '+':
        case '-': {
          const terms: MathAstNode[] = [];
          flattenAdditive(node, terms);

          let rationalCount = 0;
          let irrationalCount = 0;
          const seenBases = new Set<string>();
          const seenOtherTerms: MathAstNode[] = [];

          for (const term of terms) {
            const tv = validateSimplifiedAst(term);
            if (!tv.ok) return tv;

            if (containsIrrational(term)) {
              irrationalCount += 1;
              const basis = classifyMonomialBasis(term);
              if (basis !== null) {
                if (basis.piPower === 0 && basis.kernel === 1n) {
                  return reject();
                }
                const key = basisKey(basis);
                if (seenBases.has(key)) {
                  return reject();
                }
                seenBases.add(key);
              } else {
                const stripped = stripSignAndGroup(term);
                if (seenOtherTerms.some((prev) => astStructurallyEqual(prev, stripped))) {
                  return reject();
                }
                seenOtherTerms.push(stripped);
              }
            } else {
              rationalCount += 1;
              const termEval = evaluateAst(term);
              if (termEval.ok && Math.abs(termEval.value) < EPS_ZERO) {
                return reject();
              }
            }
          }

          if (irrationalCount === 0 || rationalCount >= 2) {
            return reject();
          }

          // Reject additive cancellation to 0 when containing irrationals (e.g. `sqrt(pi)-sqrt(pi)`)
          const spineEval = evaluateAst(node);
          if (spineEval.ok && Math.abs(spineEval.value) < EPS_ZERO) {
            return reject();
          }

          return { ok: true, value: true };
        }

        case '*': {
          const factors: MathAstNode[] = [];
          flattenMultiplicative(node, factors);

          let rationalCount = 0;
          let irrationalCount = 0;
          let hasRationalDenomFractionFactor = false;
          const sqrtFactors: { node: MathAstNode; rationalRadicand: ExactRational | null }[] = [];

          for (const factor of factors) {
            const fv = validateSimplifiedAst(factor);
            if (!fv.ok) return fv;

            if (containsIrrational(factor)) {
              irrationalCount += 1;
              const core = stripSignAndGroup(factor);
              if (core.kind === 'binary' && core.op === '/' && !containsIrrational(core.right)) {
                hasRationalDenomFractionFactor = true;
              }
              if (core.kind === 'sqrt') {
                const rad = !containsIrrational(core.arg) ? tryEvalExactRational(core.arg) : null;
                sqrtFactors.push({ node: core, rationalRadicand: rad });
              }
            } else {
              rationalCount += 1;
              const factorEval = evaluateAst(factor);
              if (
                factorEval.ok &&
                (Math.abs(factorEval.value) < EPS_ZERO ||
                  Math.abs(Math.abs(factorEval.value) - 1) < EPS_ZERO)
              ) {
                return reject();
              }
            }
          }

          if (irrationalCount === 0 || rationalCount >= 2) {
            return reject();
          }

          // Reject multiplying an irrational fraction by a rational (e.g. `sqrt(3)/2*4`, `pi/2*4`)
          if (hasRationalDenomFractionFactor && rationalCount >= 1) {
            return reject();
          }

          // Reject reducible radical products (e.g. `sqrt(2)*sqrt(2)`, `sqrt(2)*sqrt(8)`, `sqrt(2)*sqrt(3)*sqrt(6)`)
          if (sqrtFactors.length >= 2) {
            for (let i = 0; i < sqrtFactors.length; i += 1) {
              for (let j = i + 1; j < sqrtFactors.length; j += 1) {
                const a = sqrtFactors[i]!;
                const b = sqrtFactors[j]!;
                if (astStructurallyEqual(a.node, b.node)) {
                  return reject();
                }
                if (a.rationalRadicand && b.rationalRadicand) {
                  const pairProd = reduceExactRational(
                    a.rationalRadicand.num * b.rationalRadicand.num,
                    a.rationalRadicand.den * b.rationalRadicand.den,
                  );
                  if (pairProd && isExactRationalPerfectSquare(pairProd)) {
                    return reject();
                  }
                }
              }
            }

            const rationalRads = sqrtFactors
              .map((sf) => sf.rationalRadicand)
              .filter((r): r is ExactRational => r !== null);
            if (rationalRads.length >= 2) {
              let prod: ExactRational | null = { num: 1n, den: 1n };
              for (const r of rationalRads) {
                if (!prod) break;
                prod = reduceExactRational(prod.num * r.num, prod.den * r.den);
              }
              if (prod && isExactRationalPerfectSquare(prod)) {
                return reject();
              }
            }
          }

          // Reject products whose irrational factors cancel out (`sqrt(2)/2*sqrt(2)`, `pi*(1/pi)`, `sqrt(2)*(1/sqrt(2))*pi`)
          const prodBasis = classifyMonomialBasis(node);
          if (prodBasis !== null && prodBasis.piPower === 0 && prodBasis.kernel === 1n) {
            return reject();
          }

          const factorBases: MonomialBasis[] = [];
          for (const factor of factors) {
            if (!containsIrrational(factor)) continue;
            const b = classifyMonomialBasis(factor);
            if (b !== null) {
              factorBases.push(b);
            }
          }
          for (let i = 0; i < factorBases.length; i += 1) {
            for (let j = i + 1; j < factorBases.length; j += 1) {
              const a = factorBases[i]!;
              const b = factorBases[j]!;
              if (
                (a.piPower > 0 && b.piPower < 0) ||
                (a.piPower < 0 && b.piPower > 0) ||
                (a.kernel > 1n && b.kernel > 1n && a.kernel === b.kernel)
              ) {
                return reject();
              }
            }
          }

          return { ok: true, value: true };
        }

        case '/': {
          // Reject division by ±1 (`pi/1`, `sqrt(2)/1`, `3/1`, `(-3)/1`, `sqrt(3)/(-1)`)
          const rightEval = evaluateAst(node.right);
          if (rightEval.ok && Math.abs(Math.abs(rightEval.value) - 1) < EPS_ZERO) {
            return reject();
          }

          const leftIrr = containsIrrational(node.left);
          const rightIrr = containsIrrational(node.right);

          if (!leftIrr && !rightIrr) {
            return isSimpleRationalFraction(node) ? { ok: true, value: true } : reject();
          }

          const lv = validateSimplifiedAst(node.left);
          if (!lv.ok) return lv;
          const rv = validateSimplifiedAst(node.right);
          if (!rv.ok) return rv;

          // Reject dividing by a fraction (e.g. `sqrt(2)/(1/2)`, `pi/(1/3)`)
          const rightCore = stripSignAndGroup(node.right);
          if (rightCore.kind === 'binary' && rightCore.op === '/') {
            return reject();
          }

          // Reject chained division by two rationals (e.g. `sqrt(3)/2/3`, `pi/2/3`)
          const leftUnwrapped = unwrapGroup(node.left);
          if (
            leftUnwrapped.kind === 'binary' &&
            leftUnwrapped.op === '/' &&
            !rightIrr &&
            !containsIrrational(leftUnwrapped.right)
          ) {
            return reject();
          }

          // Reject irrational-by-irrational cancellation (`pi/pi`, `sqrt(3)/sqrt(3)`, `2*pi/(4*pi)`, `sqrt(12)/sqrt(3)`)
          if (leftIrr && rightIrr) {
            if (
              everyAdditiveTermHasPiFactor(node.left) &&
              everyAdditiveTermHasPiFactor(node.right)
            ) {
              return reject();
            }

            if (astStructurallyEqual(stripSignAndGroup(node.left), rightCore)) {
              return reject();
            }

            const leftBasis = classifyMonomialBasis(node.left);
            const rightBasis = classifyMonomialBasis(node.right);
            if (leftBasis && rightBasis) {
              if (leftBasis.piPower !== 0 && rightBasis.piPower !== 0) {
                return reject();
              }
              if (
                leftBasis.kernel > 1n &&
                rightBasis.kernel > 1n &&
                gcdBigInt(leftBasis.kernel, rightBasis.kernel) > 1n
              ) {
                return reject();
              }
            }
            if (
              rightBasis &&
              rightBasis.kernel > 1n &&
              everyAdditiveTermSharesSqrtKernel(node.left, rightBasis.kernel)
            ) {
              return reject();
            }
          }

          return { ok: true, value: true };
        }
      }
    }
  }
}

/** Extracts a leading unary minus from a fraction numerator (`-3`, `-sqrt(2)`, `-2*pi`) without altering sums like `-1+sqrt(5)`. */
function extractLeadingNegative(node: MathAstNode): { negative: boolean; positiveNode: MathAstNode } {
  const u = unwrapGroup(node);
  if (u.kind === 'unary' && u.op === '-') {
    return { negative: true, positiveNode: u.operand };
  }
  if (u.kind === 'binary' && u.op === '*') {
    const leftExtracted = extractLeadingNegative(u.left);
    if (leftExtracted.negative) {
      return {
        negative: true,
        positiveNode: {
          kind: 'binary',
          op: '*',
          left: leftExtracted.positiveNode,
          right: u.right,
        },
      };
    }
  }
  return { negative: false, positiveNode: u };
}

function isJuxtaposableRightFactor(node: MathAstNode): boolean {
  if (node.kind === 'pi' || node.kind === 'sqrt' || node.kind === 'group') {
    return true;
  }
  if (node.kind === 'binary' && node.op === '^') {
    const base = node.left;
    return base.kind === 'pi' || base.kind === 'sqrt' || base.kind === 'group';
  }
  return false;
}

/** Converts a parsed `MathAstNode` into textbook-clean KaTeX-valid LaTeX. */
export function astToLatex(node: MathAstNode): string {
  switch (node.kind) {
    case 'number':
      return node.raw;

    case 'pi':
      return '\\pi';

    case 'sqrt':
      return `\\sqrt{${astToLatex(unwrapGroup(node.arg))}}`;

    case 'group':
      return `\\left(${astToLatex(node.inner)}\\right)`;

    case 'unary': {
      if (node.operand.kind === 'group') {
        const inner = unwrapGroup(node.operand);
        // Unwrap outer parentheses around simple positive fraction `-(3/4)` -> `-\frac{3}{4}`
        if (inner.kind === 'binary' && inner.op === '/') {
          const lead = extractLeadingNegative(inner.left);
          if (!lead.negative) {
            return `${node.op === '-' ? '-' : '+'}${astToLatex(inner)}`;
          }
        }
      }
      const operandLatex = astToLatex(node.operand);
      return node.op === '-' ? `-${operandLatex}` : `+${operandLatex}`;
    }

    case 'binary': {
      switch (node.op) {
        case '+':
          return `${astToLatex(node.left)}+${astToLatex(node.right)}`;

        case '-':
          return `${astToLatex(node.left)}-${astToLatex(node.right)}`;

        case '*': {
          const leftLatex = astToLatex(node.left);
          const rightLatex = astToLatex(node.right);
          if (isJuxtaposableRightFactor(node.right)) {
            return `${leftLatex}${rightLatex}`;
          }
          return `${leftLatex} \\cdot ${rightLatex}`;
        }

        case '/': {
          const extracted = extractLeadingNegative(node.left);
          const numLatex = astToLatex(unwrapGroup(extracted.positiveNode));
          const denLatex = astToLatex(unwrapGroup(node.right));
          const frac = `\\frac{${numLatex}}{${denLatex}}`;
          return extracted.negative ? `-${frac}` : frac;
        }

        case '^': {
          const baseLatex =
            node.left.kind === 'unary' || node.left.kind === 'binary'
              ? `\\left(${astToLatex(node.left)}\\right)`
              : astToLatex(node.left);
          const expLatex = astToLatex(unwrapGroup(node.right));
          return `${baseLatex}^{${expLatex}}`;
        }
      }
    }
  }
}

/**
 * Full safe mathematical expression pipeline returning AST metadata for `answerGrader.ts`.
 * Runtime evaluation guards (DIV_BY_ZERO, DOMAIN_ERROR, OVERFLOW) ALWAYS execute BEFORE
 * the Anti-Calculator AST Guard so domain/math errors are never masked as `NOT_SIMPLIFIED`.
 */
export function parseAndEvaluateMathDetailed(
  raw: string,
  opts?: ParseMathOptions,
): DetailedParseMathResult {
  const norm = normalizeMathInput(raw);
  if (norm.errorCode) {
    return {
      ok: false,
      normalized: norm.normalized,
      errorCode: norm.errorCode,
      messageTh: norm.messageTh ?? 'รูปแบบคำตอบไม่ถูกต้อง',
    };
  }

  const tokenRes = tokenize(norm.normalized);
  if (!tokenRes.ok) {
    return {
      ok: false,
      normalized: norm.normalized,
      errorCode: tokenRes.errorCode,
      messageTh: tokenRes.messageTh,
    };
  }

  const astRes = parseTokens(tokenRes.value);
  if (!astRes.ok) {
    return {
      ok: false,
      normalized: norm.normalized,
      errorCode: astRes.errorCode,
      messageTh: astRes.messageTh,
    };
  }

  const ast = astRes.value;
  const latex = astToLatex(ast);

  // Evaluate runtime domain / division-by-zero / overflow BEFORE Anti-Calculator AST Guard
  const evalRes = evaluateAst(ast);
  if (!evalRes.ok) {
    return {
      ok: false,
      normalized: norm.normalized,
      errorCode: evalRes.errorCode,
      messageTh: evalRes.messageTh,
    };
  }

  // Anti-Calculator AST Guard (default: allowUnsimplifiedArithmetic = false)
  const allowUnsimplified = opts?.allowUnsimplifiedArithmetic ?? false;
  if (!allowUnsimplified) {
    const simplifiedRes = validateSimplifiedAst(ast);
    if (!simplifiedRes.ok) {
      return {
        ok: false,
        normalized: norm.normalized,
        errorCode: simplifiedRes.errorCode,
        messageTh: simplifiedRes.messageTh,
        previewLatex: latex,
      };
    }
  }

  const rationalFraction = extractRationalFractionInfo(ast);
  const result: DetailedParseMathResult = {
    ok: true,
    normalized: norm.normalized,
    ast,
    value: evalRes.value,
    latex,
    hasIrrational: containsIrrational(ast),
    hasRadicalDenominator: hasRadicalDenominator(ast),
  };

  if (rationalFraction !== undefined) {
    result.rationalFraction = rationalFraction;
  }

  return result;
}

/**
 * Public frozen-contract safe zero-`eval` math expression parser & evaluator.
 * Supports numbers, `pi`, `sqrt(...)`, `+ - * / ^ ( )`, Thai digits, Unicode operators,
 * depth <= 16, strict runtime domain checks, and default Anti-Calculator AST validation.
 */
export function parseAndEvaluateMath(
  raw: string,
  opts?: ParseMathOptions,
): ParseMathResult {
  const detailed = parseAndEvaluateMathDetailed(raw, opts);
  if (!detailed.ok) {
    return {
      ok: false,
      errorCode: detailed.errorCode,
      messageTh: detailed.messageTh,
    };
  }
  return {
    ok: true,
    value: detailed.value,
    latex: detailed.latex,
    hasIrrational: detailed.hasIrrational,
  };
}

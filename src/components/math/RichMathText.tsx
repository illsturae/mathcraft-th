import { Fragment, useMemo } from 'react';
import { MathFormula } from './MathFormula';

export type RichMathToken =
  | { type: 'text'; value: string }
  | { type: 'inline'; value: string }
  | { type: 'display'; value: string };

/** Returns true when `input[index]` is preceded by an odd number of consecutive backslashes. */
function isEscaped(input: string, index: number): boolean {
  let backslashes = 0;
  let pos = index - 1;
  while (pos >= 0 && input[pos] === '\\') {
    backslashes += 1;
    pos -= 1;
  }
  return backslashes % 2 === 1;
}

/**
 * Pure linear-time O(n) tokenizer splitting mixed Thai/English prose and KaTeX delimiters:
 * - `$$...$$` -> display math (supports multiline blocks)
 * - `$...$` -> inline math (stops at paragraph breaks `\n\n` so unclosed `$` stays isolated)
 * - `\$` outside math -> literal `$`
 * - `\$` inside math -> preserved without closing the delimiter
 * - `\\` before closing `$`/`$$` -> even backslash count allows closing delimiter to match
 * - Unclosed or empty delimiters degrade gracefully to literal text
 */
export function tokenizeRichMath(input: string): RichMathToken[] {
  if (typeof input !== 'string' || input.length === 0) {
    return [];
  }

  const tokens: RichMathToken[] = [];
  const len = input.length;
  let textBuf = '';
  let i = 0;
  let noMoreDisplayClose = false;
  let noMoreInlineClose = false;

  const flushText = () => {
    if (textBuf.length > 0) {
      tokens.push({ type: 'text', value: textBuf });
      textBuf = '';
    }
  };

  while (i < len) {
    // 1. Escaped dollar sign outside math: unescaped `\$` (odd total backslashes before `$`) -> literal `$`
    if (input[i] === '\\' && i + 1 < len && input[i + 1] === '$' && !isEscaped(input, i)) {
      textBuf += '$';
      i += 2;
      continue;
    }

    // 2. Display math delimiter: `$$...$$`
    if (input[i] === '$' && i + 1 < len && input[i + 1] === '$') {
      if (noMoreDisplayClose) {
        textBuf += '$$';
        i += 2;
        continue;
      }

      let closeIdx = -1;
      for (let j = i + 2; j + 1 < len; j += 1) {
        if (input[j] === '$' && input[j + 1] === '$' && !isEscaped(input, j)) {
          closeIdx = j;
          break;
        }
      }

      if (closeIdx !== -1) {
        const content = input.slice(i + 2, closeIdx).trim();
        if (content.length > 0) {
          flushText();
          tokens.push({ type: 'display', value: content });
        } else {
          // Whitespace-only or empty `$$$$` -> keep literal
          textBuf += input.slice(i, closeIdx + 2);
        }
        i = closeIdx + 2;
        continue;
      }

      // Unclosed `$$` -> degrade cleanly and avoid re-scanning remainder
      noMoreDisplayClose = true;
      textBuf += '$$';
      i += 2;
      continue;
    }

    // 3. Inline math delimiter: `$...$`
    if (input[i] === '$') {
      if (noMoreInlineClose) {
        textBuf += '$';
        i += 1;
        continue;
      }

      let closeIdx = -1;
      let stoppedAtParagraphBreak = false;

      for (let j = i + 1; j < len; j += 1) {
        // Isolate unclosed `$` across paragraph boundaries (`\n\n` or `\r\n\r\n`)
        if (input[j] === '\n' && j + 1 < len && input[j + 1] === '\n') {
          stoppedAtParagraphBreak = true;
          break;
        }
        if (
          input[j] === '\r' &&
          j + 3 < len &&
          input[j + 1] === '\n' &&
          input[j + 2] === '\r' &&
          input[j + 3] === '\n'
        ) {
          stoppedAtParagraphBreak = true;
          break;
        }
        if (input[j] === '$' && !isEscaped(input, j)) {
          closeIdx = j;
          break;
        }
      }

      if (closeIdx !== -1) {
        const content = input.slice(i + 1, closeIdx).trim();
        if (content.length > 0) {
          flushText();
          tokens.push({ type: 'inline', value: content });
        } else {
          textBuf += input.slice(i, closeIdx + 1);
        }
        i = closeIdx + 1;
        continue;
      }

      if (!stoppedAtParagraphBreak) {
        noMoreInlineClose = true;
      }
      textBuf += '$';
      i += 1;
      continue;
    }

    textBuf += input[i];
    i += 1;
  }

  flushText();
  return tokens;
}

export interface RichMathTextProps {
  /** Thai/English text containing optional inline `$...$` and display `$$...$$` math. */
  text: string;
  /** Semantic wrapper tag. Defaults to `'span'`. */
  as?: 'span' | 'p' | 'div';
  className?: string;
  'data-testid'?: string;
}

function renderFormattedText(value: string) {
  if (!value.includes('**')) {
    return value;
  }
  const parts = value.split(/\*\*([^*]+)\*\*/g);
  if (parts.length === 1) {
    return value;
  }
  return parts.map((part, idx) =>
    idx % 2 === 1 ? <strong key={idx}>{part}</strong> : <Fragment key={idx}>{part}</Fragment>,
  );
}

/**
 * Renders mixed Thai prose and KaTeX formulas safely.
 * Plain text segments are ALWAYS rendered as React text/strong nodes (auto-escaped, zero `dangerouslySetInnerHTML`).
 */
export function RichMathText({
  text,
  as: Tag = 'span',
  className,
  'data-testid': testId,
}: RichMathTextProps) {
  const tokens = useMemo(() => tokenizeRichMath(text), [text]);

  return (
    <Tag className={className} data-testid={testId}>
      {tokens.map((token, index) => {
        if (token.type === 'text') {
          return <Fragment key={index}>{renderFormattedText(token.value)}</Fragment>;
        }
        if (token.type === 'display') {
          return <MathFormula key={index} latex={token.value} displayMode />;
        }
        return <MathFormula key={index} latex={token.value} />;
      })}
    </Tag>
  );
}

import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  ALL_FLASHCARDS,
  ALL_FORMULAS,
  ALL_NOTES,
  ALL_QUESTIONS,
  EXAM_TRACKS,
  SEARCH_CORPUS,
  STRANDS,
  TOPICS,
} from '../../../src/data/curriculum';
import { gradeMcqAnswer, gradeNumericAnswer, searchCurriculum } from '../../../src/engine';
import { LAB_PRESETS_BY_ID } from '../../../src/features/interactives/labs/labMath';

function extractMathSegments(text: string): string[] {
  const segments: string[] = [];
  // Display math $$...$$
  let remaining = text.replace(/\$\$([\s\S]+?)\$\$/g, (_match, expr: string) => {
    segments.push(expr);
    return ' ';
  });
  // Inline math $...$
  remaining.replace(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g, (_match, expr: string) => {
    segments.push(expr);
    return ' ';
  });
  return segments;
}

function assertValidLatex(latex: string, context: string) {
  expect(() => {
    katex.renderToString(latex, {
      displayMode: false,
      throwOnError: true,
      strict: 'ignore',
      trust: false,
    });
  }, `Invalid KaTeX in ${context}: "${latex}"`).not.toThrow();
}

function assertRichTextLatex(text: string, context: string) {
  for (const seg of extractMathSegments(text)) {
    assertValidLatex(seg, context);
  }
}

describe('M4 Curriculum Data Bank Integrity (Zero-Stub, Strict KaTeX & Live Answer Keys)', () => {
  it('enforces exact flagship counts across tracks, strands, topics, notes, questions, and flashcards', () => {
    expect(EXAM_TRACKS).toHaveLength(2);
    expect(STRANDS).toHaveLength(4);
    expect(TOPICS).toHaveLength(6);
    expect(ALL_NOTES).toHaveLength(18);
    expect(ALL_QUESTIONS).toHaveLength(60);
    expect(ALL_FLASHCARDS).toHaveLength(54);
    expect(ALL_FORMULAS.length).toBeGreaterThanOrEqual(18);

    // Unique IDs everywhere
    expect(new Set(ALL_NOTES.map((n) => n.id)).size).toBe(18);
    expect(new Set(ALL_QUESTIONS.map((q) => q.id)).size).toBe(60);
    expect(new Set(ALL_FLASHCARDS.map((c) => c.id)).size).toBe(54);
    expect(new Set(ALL_FORMULAS.map((f) => f.id)).size).toBe(ALL_FORMULAS.length);

    // Exact per-topic distribution: 3 notes, 8 MCQ5 + 2 numeric_fill, 9 flashcards
    for (const topic of TOPICS) {
      const notes = ALL_NOTES.filter((n) => n.topicId === topic.id);
      const questions = ALL_QUESTIONS.filter((q) => q.topicId === topic.id);
      const mcqs = questions.filter((q) => q.type === 'mcq5');
      const nums = questions.filter((q) => q.type === 'numeric_fill');
      const cards = ALL_FLASHCARDS.filter((c) => c.topicId === topic.id);

      expect(notes).toHaveLength(3);
      expect(mcqs).toHaveLength(8);
      expect(nums).toHaveLength(2);
      expect(cards).toHaveLength(9);

      // Easy/Medium/Hard coverage for multi-facet filter checks
      expect(mcqs.filter((q) => q.difficulty === 'easy').length).toBeGreaterThanOrEqual(1);
      expect(mcqs.filter((q) => q.difficulty === 'easy').length).toBeLessThan(8);
      // Authentic Thai compound ก/ข/ค statements present in every topic
      expect(mcqs.filter((q) => (q.statementsTh?.length ?? 0) === 3).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('validates every LaTeX expression across all 18 notes, 25 formulas, 60 questions, and 54 flashcards with KaTeX throwOnError', () => {
    for (const note of ALL_NOTES) {
      assertRichTextLatex(note.titleTh, `note:${note.id}:title`);
      for (const obj of note.learningObjectivesTh) {
        assertRichTextLatex(obj, `note:${note.id}:obj`);
      }
      for (const sec of note.sections) {
        assertRichTextLatex(sec.headingTh, `note:${note.id}:sec:${sec.id}`);
        for (const block of sec.blocks) {
          if (block.type === 'paragraph' || block.type === 'callout') {
            assertRichTextLatex(block.content, `note:${note.id}:sec:${sec.id}`);
          } else if (block.type === 'display_math') {
            assertValidLatex(block.latex, `note:${note.id}:sec:${sec.id}:display_math`);
            if (block.label) assertRichTextLatex(block.label, `note:${note.id}:label`);
          } else if (block.type === 'bullet_list') {
            for (const item of block.items) assertRichTextLatex(item, `note:${note.id}:bullet`);
          } else if (block.type === 'comparison_table') {
            for (const h of block.headersTh) assertRichTextLatex(h, `note:${note.id}:th`);
            for (const row of block.rows) {
              for (const cell of row) assertRichTextLatex(cell, `note:${note.id}:td`);
            }
          }
        }
      }
      for (const ex of note.workedExamples) {
        assertRichTextLatex(ex.problemTh, `we:${ex.id}:problem`);
        if (ex.strategyTh) assertRichTextLatex(ex.strategyTh, `we:${ex.id}:strategy`);
        assertValidLatex(ex.finalAnswerLatex, `we:${ex.id}:final`);
        for (const s of ex.steps) {
          assertRichTextLatex(s.titleTh, `we:${ex.id}:s${s.stepNumber}`);
          assertRichTextLatex(s.explanationTh, `we:${ex.id}:s${s.stepNumber}:exp`);
          if (s.mathLatex) assertValidLatex(s.mathLatex, `we:${ex.id}:s${s.stepNumber}:math`);
          if (s.tipTh) assertRichTextLatex(s.tipTh, `we:${ex.id}:s${s.stepNumber}:tip`);
        }
      }
      for (const cc of note.conceptChecks) {
        assertRichTextLatex(cc.promptTh, `cc:${cc.id}:prompt`);
        assertRichTextLatex(cc.explanationTh, `cc:${cc.id}:exp`);
        for (const opt of cc.options ?? []) {
          assertRichTextLatex(opt.labelTh, `cc:${cc.id}:opt:${opt.id}`);
        }
      }
      if (note.embeddedLab?.presetId) {
        const validIds = LAB_PRESETS_BY_ID[note.embeddedLab.labId].map((p) => p.id);
        expect(validIds).toContain(note.embeddedLab.presetId);
      }
    }

    for (const fc of ALL_FORMULAS) {
      assertRichTextLatex(fc.titleTh, `formula:${fc.id}:title`);
      assertValidLatex(fc.latex, `formula:${fc.id}:latex`);
      for (const v of fc.variablesTh) assertRichTextLatex(v, `formula:${fc.id}:var`);
      if (fc.conditionTh) assertRichTextLatex(fc.conditionTh, `formula:${fc.id}:cond`);
      if (fc.relatedLabId && fc.relatedLabPresetId) {
        const validIds = LAB_PRESETS_BY_ID[fc.relatedLabId].map((p) => p.id);
        expect(validIds).toContain(fc.relatedLabPresetId);
      }
    }

    for (const card of ALL_FLASHCARDS) {
      assertRichTextLatex(card.frontTh, `fc:${card.id}:frontTh`);
      if (card.frontLatex) assertValidLatex(card.frontLatex, `fc:${card.id}:frontLatex`);
      if (card.backLatex) assertValidLatex(card.backLatex, `fc:${card.id}:backLatex`);
      assertRichTextLatex(card.backExplanationTh, `fc:${card.id}:backExp`);
      if (card.exampleTh) assertRichTextLatex(card.exampleTh, `fc:${card.id}:example`);
    }

    for (const q of ALL_QUESTIONS) {
      assertRichTextLatex(q.stemTh, `q:${q.id}:stem`);
      for (const st of q.statementsTh ?? []) assertRichTextLatex(st.content, `q:${q.id}:${st.label}`);
      for (const opt of q.options ?? []) {
        assertRichTextLatex(opt.content, `q:${q.id}:opt:${opt.id}`);
        if (opt.distractorNoteTh) assertRichTextLatex(opt.distractorNoteTh, `q:${q.id}:dist:${opt.id}`);
      }
      for (const hint of q.hintsTh) assertRichTextLatex(hint, `q:${q.id}:hint`);
      for (const step of q.markScheme) {
        assertRichTextLatex(step.criterionTh, `q:${q.id}:ms`);
        if (step.mathLatex) assertValidLatex(step.mathLatex, `q:${q.id}:ms:math`);
      }
      assertRichTextLatex(q.workedSolutionSummaryTh, `q:${q.id}:summary`);
      if (q.examinerTipTh) assertRichTextLatex(q.examinerTipTh, `q:${q.id}:tip`);
    }
  });

  it('verifies every question answer key with live M2 grader and exact mark-scheme point sums', () => {
    for (const q of ALL_QUESTIONS) {
      const markSum = q.markScheme.reduce((sum, step) => sum + step.marks, 0);
      expect(markSum, `Mark scheme sum mismatch on ${q.id}`).toBe(q.points);
      expect(q.hintsTh.length).toBeGreaterThanOrEqual(2);

      if (q.type === 'mcq5') {
        expect(q.options).toHaveLength(5);
        expect(q.correctOptionId).toBeTruthy();
        const res = gradeMcqAnswer(q.correctOptionId!, q);
        expect(res.isCorrect, `MCQ key failed for ${q.id}`).toBe(true);
      } else {
        expect(q.numericSpec).toBeTruthy();
        const res = gradeNumericAnswer(String(q.numericSpec!.expectedValue), q.numericSpec!);
        expect(res.isCorrect, `Numeric key failed for ${q.id}`).toBe(true);
        if (q.topicId === 'sets') {
          const overPrec = gradeNumericAnswer('3.1416', q.numericSpec!);
          expect(overPrec.isCorrect).toBe(false);
        }
      }
    }
  });

  it('matches all bilingual synonym pairs cleanly against SEARCH_CORPUS', () => {
    for (const query of ['ดิฟ', 'asymptote', 'venn', 'ค่ามาตรฐาน', 'z', 'พาราโบลา']) {
      const hits = searchCurriculum(query, SEARCH_CORPUS);
      expect(hits.length, `Expected search hits for "${query}"`).toBeGreaterThanOrEqual(1);
    }
  });
});

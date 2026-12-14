import {
  buildFormulasPath,
  buildLabPath,
  buildNotePath,
  buildPracticePath,
} from '../app/routes';
import type {
  ExamTrackFilter,
  NoteBlock,
  SearchCorpus,
  SearchResult,
  SearchResultKind,
  TopicId,
} from '../types';

const MAX_QUERY_LENGTH = 200;
const SNIPPET_MAX_LENGTH = 120;
const THAI_CHAR_RE = /[\u0E00-\u0E7F]/;
const ASCII_PHRASE_SEP_RE = /[\s-]/;

/**
 * Bidirectional Thai/English/colloquial mathematics synonym clusters aligned with
 * Survey 1 §4, §7.2 and IPST 2560 / TCAS A-Level terminology.
 */
export const BILINGUAL_SYNONYM_GROUPS: readonly (readonly string[])[] = [
  // Calculus
  ['ดิฟ', 'อนุพันธ์', 'ดิฟเฟอเรนเชียล', 'derivative', 'differentiation', 'diff'],
  ['อินทิเกรต', 'อินทิกรัล', 'ปริพันธ์', 'integral', 'integration'],
  ['รีมันน์', 'riemann'],
  ['เส้นสัมผัส', 'ความชันเส้นสัมผัส', 'tangent'],
  ['ลิมิต', 'limit'],
  ['ความต่อเนื่อง', 'continuity', 'continuous'],
  ['จุดวิกฤต', 'critical point'],
  ['จุดเปลี่ยนเว้า', 'inflection point'],
  ['แคลคูลัส', 'calculus'],

  // Sets
  ['เซต', 'set', 'sets'],
  ['เวนน์', 'แผนภาพเวนน์', 'venn', 'venn diagram'],
  ['ยูเนียน', 'union'],
  ['อินเตอร์เซกชัน', 'intersection'],
  ['คอมพลีเมนต์', 'complement'],
  ['สับเซต', 'subset'],
  ['เพาเวอร์เซต', 'power set'],
  ['เซตว่าง', 'empty set'],
  ['เดอมอร์แกน', 'de morgan', 'demorgan'],
  ['รวมเข้า-ตัดออก', 'inclusion-exclusion'],

  // Quadratic / Parabola / Functions
  ['กำลังสอง', 'ฟังก์ชันกำลังสอง', 'quadratic'],
  ['พาราโบลา', 'parabola'],
  ['จุดยอด', 'vertex'],
  ['ดิสคริมิแนนต์', 'discriminant'],
  ['แกนสมมาตร', 'axis of symmetry'],
  ['โดเมน', 'domain'],
  ['เรนจ์', 'range'],
  ['อินเวอร์ส', 'ฟังก์ชันผกผัน', 'inverse'],
  ['คอมโพสิต', 'ฟังก์ชันประกอบ', 'composite'],
  ['ฟังก์ชัน', 'function'],
  ['ความสัมพันธ์', 'relation'],

  // Trigonometry
  ['ตรีโกณ', 'ตรีโกณมิติ', 'trig', 'trigonometry', 'trigonometric'],
  ['วงกลมหนึ่งหน่วย', 'unit circle'],
  ['เรเดียน', 'radian'],
  ['องศา', 'degree'],
  ['ไซน์', 'sin', 'sine'],
  ['โคไซน์', 'cos', 'cosine'],
  ['แทนเจนต์', 'tan'],

  // Conics & Analytic Geometry
  ['ภาคตัดกรวย', 'conic', 'conics'],
  ['เรขาคณิตวิเคราะห์', 'analytic geometry'],
  ['วงกลม', 'circle'],
  ['วงรี', 'ellipse'],
  ['ไฮเพอร์โบลา', 'hyperbola'],
  ['เส้นกำกับ', 'asymptote', 'asymptotes'],
  ['โฟกัส', 'focus', 'foci'],
  ['ไดเรกตริกซ์', 'เส้นไดเรกตริกซ์', 'directrix'],
  ['เลตัสเรกตัม', 'latus rectum'],
  ['ความเยื้องศูนย์กลาง', 'eccentricity'],

  // Statistics & Standard Normal Distribution
  ['z', 'z-score', 'z score', 'ค่ามาตรฐาน', 'คะแนนมาตรฐาน'],
  ['การแจกแจงปกติ', 'โค้งปกติ', 'ปกติมาตรฐาน', 'normal', 'normal distribution', 'standard normal'],
  ['สถิติ', 'statistics', 'stats'],
  ['ค่าเฉลี่ย', 'ค่าเฉลี่ยเลขคณิต', 'mean'],
  ['มัธยฐาน', 'median'],
  ['ฐานนิยม', 'mode'],
  ['ส่วนเบี่ยงเบนมาตรฐาน', 'sd', 'standard deviation'],
  ['ความแปรปรวน', 'variance'],
  ['ควอร์ไทล์', 'quartile', 'quartiles'],
  ['เปอร์เซ็นไทล์', 'percentile'],
  ['พิสัยระหว่างควอร์ไทล์', 'iqr'],
  ['ค่านอกเกณฑ์', 'outlier', 'outliers'],
  ['แผนภาพกล่อง', 'box plot', 'boxplot'],
  ['ค่าคาดหมาย', 'expected value'],

  // Cross-curriculum terms (Survey 1 §7.2)
  ['ลอการิทึม', 'logarithm', 'log', 'ln'],
  ['เอกซ์โพเนนเชียล', 'exponential'],
  ['กรณฑ์', 'รูท', 'surd', 'sqrt'],
  ['สัจนิรันดร์', 'tautology'],
  ['สมมูล', 'equivalent'],
  ['นิเสธ', 'negation'],
  ['ตัวบ่งปริมาณ', 'quantifier'],
  ['ดีเทอร์มิแนนต์', 'determinant', 'det'],
  ['เมทริกซ์ผกผัน', 'inverse matrix'],
  ['ทรานสโพส', 'transpose'],
] as const;

/** Unifies compatibility-decomposed Thai SARA AM (`\u0E4D\u0E32`, with optional tone mark) to canonical `\u0E33`. */
function normalizeThaiSaraAm(text: string): string {
  return text
    .replace(/([\u0E48-\u0E4B])\u0E4D\u0E32/g, '$1\u0E33')
    .replace(/\u0E4D([\u0E48-\u0E4B])\u0E32/g, '$1\u0E33')
    .replace(/\u0E4D\u0E32/g, '\u0E33');
}

/** Normalizes text for case-insensitive, Unicode-NFC + Thai SARA AM, dash-unified, dollar-stripped matching. */
function normalizeSearchText(text: string): string {
  return normalizeThaiSaraAm(text.normalize('NFC'))
    .toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/\$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface SynonymIndex {
  map: Map<string, string[]>;
  thaiKeys: string[];
}

function buildSynonymIndex(): SynonymIndex {
  const map = new Map<string, Set<string>>();

  for (const group of BILINGUAL_SYNONYM_GROUPS) {
    const normalizedGroup = group.map((t) => normalizeSearchText(t)).filter(Boolean);
    for (const term of normalizedGroup) {
      let peers = map.get(term);
      if (!peers) {
        peers = new Set<string>();
        map.set(term, peers);
      }
      for (const peer of normalizedGroup) {
        if (peer !== term) {
          peers.add(peer);
        }
      }
    }
  }

  const finalized = new Map<string, string[]>();
  const thaiKeys: string[] = [];

  for (const [key, peerSet] of map.entries()) {
    finalized.set(key, Array.from(peerSet));
    if (THAI_CHAR_RE.test(key) && key.length >= 3) {
      thaiKeys.push(key);
    }
  }

  return { map: finalized, thaiKeys };
}

const SYNONYM_INDEX = buildSynonymIndex();

function isAsciiAlnumCode(code: number): boolean {
  return (code >= 48 && code <= 57) || (code >= 97 && code <= 122);
}

/**
 * Pure non-RegExp search matcher:
 * - Thai or non-ASCII terms use unspaced substring search.
 * - Any term starting with an ASCII alphanumeric char requires a LEFT non-ASCII-alnum boundary
 *   (covers single words AND multi-word/hyphenated phrases like `z-score`, `box plot`, `de morgan`).
 * - Any term ending with an ASCII alphanumeric char requires a RIGHT non-ASCII-alnum boundary when
 *   length <= 2 (`z`, `sd`, `ln`), synonym length <= 3 (`tan`, `sin`, `cos`, `set`, `log`, `det`, `iqr`),
 *   or multi-word/hyphenated phrases (`z-score`, `z score`, `box plot`, `de morgan`, `power set`, `inverse matrix`).
 * - Direct single-word ASCII terms >= 3 chars enforce LEFT boundary only (enables prefix typing like `deriv` -> `derivative`).
 */
function findMatchIndex(haystack: string, term: string, isSynonym: boolean): number {
  if (!term || !haystack) return -1;

  const startsAsciiAlnum = isAsciiAlnumCode(term.charCodeAt(0));
  const endsAsciiAlnum = isAsciiAlnumCode(term.charCodeAt(term.length - 1));

  if (!startsAsciiAlnum && !endsAsciiAlnum) {
    return haystack.indexOf(term);
  }

  const requireLeftBoundary = startsAsciiAlnum;
  const requireRightBoundary =
    endsAsciiAlnum &&
    (term.length <= 2 || (isSynonym && term.length <= 3) || ASCII_PHRASE_SEP_RE.test(term));
  let pos = 0;

  while (pos <= haystack.length - term.length) {
    const idx = haystack.indexOf(term, pos);
    if (idx === -1) return -1;

    const leftOk =
      !requireLeftBoundary || idx === 0 || !isAsciiAlnumCode(haystack.charCodeAt(idx - 1));
    const rightIdx = idx + term.length;
    const rightOk =
      !requireRightBoundary ||
      rightIdx === haystack.length ||
      !isAsciiAlnumCode(haystack.charCodeAt(rightIdx));

    if (leftOk && rightOk) {
      return idx;
    }
    pos = idx + 1;
  }

  return -1;
}

export interface ExpandedSearchTerms {
  normalizedQuery: string;
  directTokens: string[];
  synonymTerms: string[];
}

function getSynonymsForToken(token: string): string[] {
  const out = new Set<string>();

  const exactPeers = SYNONYM_INDEX.map.get(token);
  if (exactPeers) {
    for (const peer of exactPeers) {
      out.add(peer);
    }
  }

  // Thai unspaced substring synonym expansion (e.g. 'ดิฟพหุนาม' -> 'ดิฟ', 'อนุพันธ์', 'derivative')
  if (THAI_CHAR_RE.test(token)) {
    for (const thaiKey of SYNONYM_INDEX.thaiKeys) {
      if (token.includes(thaiKey)) {
        if (thaiKey !== token) {
          out.add(thaiKey);
        }
        const peers = SYNONYM_INDEX.map.get(thaiKey);
        if (peers) {
          for (const peer of peers) {
            out.add(peer);
          }
        }
      }
    }
  }

  return Array.from(out);
}

/**
 * Normalizes a raw user query and expands direct tokens into bidirectional
 * Thai/English/colloquial mathematics synonym terms.
 */
export function expandSearchTerms(rawQuery: string): ExpandedSearchTerms {
  if (typeof rawQuery !== 'string') {
    return { normalizedQuery: '', directTokens: [], synonymTerms: [] };
  }

  const bounded = rawQuery.normalize('NFC').trim().slice(0, MAX_QUERY_LENGTH);
  if (bounded.length === 0) {
    return { normalizedQuery: '', directTokens: [], synonymTerms: [] };
  }

  const normalizedQuery = normalizeSearchText(bounded);
  if (normalizedQuery.length === 0) {
    return { normalizedQuery: '', directTokens: [], synonymTerms: [] };
  }

  const directTokenSet = new Set<string>(
    normalizedQuery.split(' ').filter((tok) => tok.length > 0),
  );
  const directTokens = Array.from(directTokenSet);

  const synonymSet = new Set<string>();

  // 1. Exact multi-word query synonym lookup (e.g. 'z score', 'box plot', 'de morgan')
  const fullPeers = SYNONYM_INDEX.map.get(normalizedQuery);
  if (fullPeers) {
    for (const peer of fullPeers) {
      synonymSet.add(peer);
    }
  }

  // 2. Per-token lookup + Thai unspaced substring lookup
  for (const token of directTokens) {
    for (const syn of getSynonymsForToken(token)) {
      synonymSet.add(syn);
    }
  }

  synonymSet.delete(normalizedQuery);
  for (const tok of directTokens) {
    synonymSet.delete(tok);
  }

  return {
    normalizedQuery,
    directTokens,
    synonymTerms: Array.from(synonymSet),
  };
}

function extractNoteBlockText(block: NoteBlock): string[] {
  switch (block.type) {
    case 'paragraph':
      return [block.content];
    case 'display_math':
      return block.label ? [block.latex, block.label] : [block.latex];
    case 'bullet_list':
      return block.items;
    case 'callout':
      return [block.titleTh, block.content];
    case 'comparison_table':
      return [...block.headersTh, ...block.rows.flat()];
  }
}

function truncateClean(text: string, maxLen: number): string {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= maxLen) return collapsed;
  return `${collapsed.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

function buildSnippet(sourceText: string, matchedTerm?: string): string {
  const clean = sourceText.replace(/\s+/g, ' ').trim();
  if (clean.length <= SNIPPET_MAX_LENGTH) {
    return clean;
  }

  if (matchedTerm) {
    const normalizedClean = normalizeThaiSaraAm(clean.normalize('NFC')).toLowerCase();
    const idx = normalizedClean.indexOf(matchedTerm);
    if (idx !== -1) {
      const half = Math.floor((SNIPPET_MAX_LENGTH - matchedTerm.length) / 2);
      const start = Math.max(0, idx - half);
      const end = Math.min(clean.length, start + SNIPPET_MAX_LENGTH);
      const prefix = start > 0 ? '…' : '';
      const suffix = end < clean.length ? '…' : '';
      return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
    }
  }

  return `${clean.slice(0, SNIPPET_MAX_LENGTH - 1).trimEnd()}…`;
}

interface IndexedDocument {
  id: string;
  kind: SearchResultKind;
  titleTh: string;
  route: string;
  topicId?: TopicId;
  examTrack?: ExamTrackFilter;
  titleFields: string[];
  keywordFields: string[];
  bodyFields: string[];
  fallbackSnippetSource: string;
}

const KIND_PRIORITY: Readonly<Record<SearchResultKind, number>> = {
  topic: 0,
  note: 1,
  lab: 2,
  formula: 3,
  question: 4,
} as const;

const KIND_BONUS: Readonly<Record<SearchResultKind, number>> = {
  topic: 8,
  note: 6,
  lab: 5,
  formula: 4,
  question: 0,
} as const;

function buildIndexedDocuments(corpus: SearchCorpus): IndexedDocument[] {
  const docs: IndexedDocument[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (doc: IndexedDocument): void => {
    const dedupKey = `${doc.kind}:${doc.id}`;
    if (seenKeys.has(dedupKey)) return;
    seenKeys.add(dedupKey);
    docs.push(doc);
  };

  if (corpus.topics) {
    for (const topic of corpus.topics) {
      const route =
        topic.subtopicIds.length > 0
          ? buildNotePath(topic.id, topic.subtopicIds[0]!)
          : buildPracticePath({ topic: topic.id });
      pushUnique({
        id: topic.id,
        kind: 'topic',
        titleTh: topic.titleTh,
        route,
        topicId: topic.id,
        examTrack: topic.examTrack,
        titleFields: [topic.titleTh, topic.titleEn],
        keywordFields: [topic.id, topic.gradeLevel, topic.aLevelWeightText],
        bodyFields: [topic.descriptionTh],
        fallbackSnippetSource: topic.descriptionTh || topic.titleTh,
      });
    }
  }

  for (const note of corpus.notes) {
    const sectionTexts: string[] = [];
    for (const sec of note.sections) {
      sectionTexts.push(sec.headingTh);
      for (const block of sec.blocks) {
        sectionTexts.push(...extractNoteBlockText(block));
      }
    }
    for (const ex of note.workedExamples) {
      sectionTexts.push(ex.titleTh, ex.problemTh);
    }
    for (const fc of note.formulaCards) {
      sectionTexts.push(fc.titleTh, fc.latex);
    }

    pushUnique({
      id: note.id,
      kind: 'note',
      titleTh: note.titleTh,
      route: buildNotePath(note.topicId, note.id),
      topicId: note.topicId,
      examTrack: note.examTrack,
      titleFields: note.titleEn ? [note.titleTh, note.titleEn] : [note.titleTh],
      keywordFields: note.keywords ?? [],
      bodyFields: [...note.learningObjectivesTh, ...sectionTexts],
      fallbackSnippetSource:
        note.learningObjectivesTh[0] ?? sectionTexts[0] ?? note.titleTh,
    });
  }

  for (const formula of corpus.formulas) {
    const bodyFields = [formula.latex, ...formula.variablesTh];
    if (formula.conditionTh) bodyFields.push(formula.conditionTh);

    const doc: IndexedDocument = {
      id: formula.id,
      kind: 'formula',
      titleTh: formula.titleTh,
      route: buildFormulasPath({ topic: formula.topicId }),
      topicId: formula.topicId,
      titleFields: [formula.titleTh],
      keywordFields: formula.keywords ?? [],
      bodyFields,
      fallbackSnippetSource:
        formula.variablesTh[0] ?? formula.conditionTh ?? formula.latex,
    };
    if (formula.examTrack !== undefined) {
      doc.examTrack = formula.examTrack;
    }
    pushUnique(doc);
  }

  for (const lab of corpus.labs) {
    const keywordFields = [
      ...(lab.keywords ?? []),
      lab.slug,
      ...lab.presets.map((p) => p.labelTh),
    ];
    const bodyFields = [
      lab.shortDescriptionTh,
      ...lab.highlightsTh,
      ...lab.presets.map((p) => p.descriptionTh ?? '').filter(Boolean),
    ];

    pushUnique({
      id: lab.id,
      kind: 'lab',
      titleTh: lab.titleTh,
      route: buildLabPath(lab.id),
      topicId: lab.topicId,
      examTrack: lab.examTrack,
      titleFields: [lab.titleTh, lab.titleEn],
      keywordFields,
      bodyFields,
      fallbackSnippetSource: lab.shortDescriptionTh || lab.titleTh,
    });
  }

  for (const question of corpus.questions) {
    const bodyFields: string[] = [question.stemTh];
    if (question.statementsTh) {
      for (const st of question.statementsTh) {
        bodyFields.push(st.content);
      }
    }
    if (question.options) {
      for (const opt of question.options) {
        bodyFields.push(opt.content);
      }
    }
    bodyFields.push(question.workedSolutionSummaryTh);
    if (question.examinerTipTh) {
      bodyFields.push(question.examinerTipTh);
    }

    pushUnique({
      id: question.id,
      kind: 'question',
      titleTh: truncateClean(question.stemTh, 90),
      route: buildPracticePath({
        topic: question.topicId,
        subtopic: question.subtopicId || undefined,
      }),
      topicId: question.topicId,
      examTrack: question.examTrack,
      titleFields: [truncateClean(question.stemTh, 90)],
      keywordFields: [question.topicId, question.subtopicId, question.difficulty],
      bodyFields,
      fallbackSnippetSource: question.stemTh,
    });
  }

  return docs;
}

interface FieldHit {
  tier: 'title' | 'keyword' | 'body';
  rawText: string;
}

function matchInFields(
  fields: readonly string[],
  normFields: readonly string[],
  term: string,
  isSynonym: boolean,
): string | null {
  for (let i = 0; i < normFields.length; i += 1) {
    if (findMatchIndex(normFields[i]!, term, isSynonym) !== -1) {
      return fields[i]!;
    }
  }
  return null;
}

function findBestTierHit(
  doc: IndexedDocument,
  normTitle: readonly string[],
  normKeywords: readonly string[],
  normBody: readonly string[],
  term: string,
  isSynonym: boolean,
): FieldHit | null {
  const titleMatch = matchInFields(doc.titleFields, normTitle, term, isSynonym);
  if (titleMatch !== null) return { tier: 'title', rawText: titleMatch };

  const kwMatch = matchInFields(doc.keywordFields, normKeywords, term, isSynonym);
  if (kwMatch !== null) return { tier: 'keyword', rawText: kwMatch };

  const bodyMatch = matchInFields(doc.bodyFields, normBody, term, isSynonym);
  if (bodyMatch !== null) return { tier: 'body', rawText: bodyMatch };

  return null;
}

/**
 * Searches the curriculum corpus (`topics`, `notes`, `formulas`, `labs`, `questions`)
 * with Thai unspaced substring support, bidirectional bilingual math synonyms,
 * short ASCII word-boundary protection, deterministic relevance ranking, and HashRouter-relative routes.
 */
export function searchCurriculum(query: string, corpus: SearchCorpus): SearchResult[] {
  const { normalizedQuery, directTokens, synonymTerms } = expandSearchTerms(query);
  if (!normalizedQuery) {
    return [];
  }

  const docs = buildIndexedDocuments(corpus);
  const perTokenSynonyms = directTokens.map((tok) => getSynonymsForToken(tok));
  const fullQuerySynonyms = SYNONYM_INDEX.map.get(normalizedQuery) ?? [];
  const results: SearchResult[] = [];

  for (const doc of docs) {
    const normTitle = doc.titleFields.map((s) => normalizeSearchText(s));
    const normKeywords = doc.keywordFields.map((s) => normalizeSearchText(s));
    const normBody = doc.bodyFields.map((s) => normalizeSearchText(s));

    let score = 0;
    let bestTerm: string | undefined;
    let bestSnippetSource: string | undefined;
    let bestHitWeight = -1;

    const recordHit = (
      weight: number,
      term: string,
      hit: FieldHit,
    ): void => {
      if (weight > bestHitWeight) {
        bestHitWeight = weight;
        bestTerm = term;
        bestSnippetSource =
          doc.kind === 'question' || hit.tier === 'keyword'
            ? doc.fallbackSnippetSource
            : hit.rawText;
      }
    };

    // 1. Full query phrase hit
    const fullHit = findBestTierHit(
      doc,
      normTitle,
      normKeywords,
      normBody,
      normalizedQuery,
      false,
    );
    if (fullHit) {
      const pts = fullHit.tier === 'title' ? 120 : fullHit.tier === 'keyword' ? 85 : 45;
      score += pts;
      recordHit(pts, normalizedQuery, fullHit);
    }

    // 2. Direct token hits & multi-token coverage check
    const tokenCovered = new Array<boolean>(directTokens.length).fill(false);
    for (let t = 0; t < directTokens.length; t += 1) {
      const tok = directTokens[t]!;
      const hit = findBestTierHit(doc, normTitle, normKeywords, normBody, tok, false);
      if (hit) {
        tokenCovered[t] = true;
        const pts = hit.tier === 'title' ? 60 : hit.tier === 'keyword' ? 45 : 25;
        score += pts;
        recordHit(pts, tok, hit);
      } else {
        // Check if covered via this token's own synonym cluster
        const tokSyns = perTokenSynonyms[t]!;
        for (const syn of tokSyns) {
          if (findBestTierHit(doc, normTitle, normKeywords, normBody, syn, true)) {
            tokenCovered[t] = true;
            break;
          }
        }
      }
    }

    // Adjacent 2-word phrase synonym coverage (e.g. 'box plot outliers' -> 'แผนภาพกล่อง' + 'ค่านอกเกณฑ์')
    for (let t = 0; t + 1 < directTokens.length; t += 1) {
      if (tokenCovered[t] && tokenCovered[t + 1]) continue;
      const bigram = `${directTokens[t]!} ${directTokens[t + 1]!}`;
      const bigramSyns = SYNONYM_INDEX.map.get(bigram);
      if (!bigramSyns) continue;
      for (const syn of bigramSyns) {
        if (findBestTierHit(doc, normTitle, normKeywords, normBody, syn, true)) {
          tokenCovered[t] = true;
          tokenCovered[t + 1] = true;
          break;
        }
      }
    }

    let coveredTokens = 0;
    for (const c of tokenCovered) {
      if (c) coveredTokens += 1;
    }

    // 3. Synonym hits (capped at +55 so exact title matches ALWAYS outrank synonym-only matches)
    let synBonus = 0;
    let fullQuerySynHit = false;
    const fullQuerySynSet = fullQuerySynonyms.length > 0 ? new Set(fullQuerySynonyms) : null;
    for (const syn of synonymTerms) {
      const hit = findBestTierHit(doc, normTitle, normKeywords, normBody, syn, true);
      if (hit) {
        if (fullQuerySynSet?.has(syn)) {
          fullQuerySynHit = true;
        }
        const pts = hit.tier === 'title' ? 40 : hit.tier === 'keyword' ? 30 : 15;
        synBonus = Math.min(55, Math.max(synBonus, pts) + (synBonus > 0 ? 5 : 0));
        recordHit(pts, syn, hit);
      }
    }
    score += synBonus;

    // For multi-token queries (e.g. 'box plot', 'de morgan', 'power set'), require full phrase hit,
    // full-phrase synonym hit, or full token coverage so partial single-token noise ('inbox plotter') never matches.
    if (
      directTokens.length >= 2 &&
      !fullHit &&
      !fullQuerySynHit &&
      coveredTokens < directTokens.length
    ) {
      continue;
    }

    // 4. Multi-token full-coverage bonus
    if (directTokens.length >= 2 && coveredTokens === directTokens.length && score > 0) {
      score += 30;
    }

    if (score <= 0) {
      continue;
    }

    // Add gentle kind tie-breaker bonus only after confirming a real match
    score += KIND_BONUS[doc.kind];

    const snippetSource = bestSnippetSource ?? doc.fallbackSnippetSource;
    const result: SearchResult = {
      id: doc.id,
      kind: doc.kind,
      titleTh: doc.titleTh,
      snippetTh: buildSnippet(snippetSource, bestTerm),
      route: doc.route,
      score,
    };

    if (doc.topicId !== undefined) result.topicId = doc.topicId;
    if (doc.examTrack !== undefined) result.examTrack = doc.examTrack;
    if (bestTerm !== undefined) result.matchedTerm = bestTerm;

    results.push(result);
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const pa = KIND_PRIORITY[a.kind];
    const pb = KIND_PRIORITY[b.kind];
    if (pa !== pb) return pa - pb;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  return results;
}

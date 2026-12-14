# Project: MathCraft TH (คณิตศาสตร์ A-Level & ม.ปลาย — SaveMyExams ฉบับภาษาไทย)

> **Verbatim User Request** (`/home/antigravity/.agents/teamwork/ORIGINAL_REQUEST.md`):
> *"i wanna create savemyexam like but for thai version focus on math first. have good interactive content. and practice."*

## Overview & Product Vision

**MathCraft TH** is a SaveMyExams-inspired, Thai-language mathematics learning and exam-practice web application aligned with **IPST B.E. 2560 (สสวท. 2560)** and **TCAS A-Level คณิตศาสตร์ประยุกต์ 1 (รหัส 61) & คณิตศาสตร์ประยุกต์ 2 (รหัส 62)**. It closes SaveMyExams' full mastery loop (**Revision Notes → Interactive Math Labs → Topic Practice with Mark Schemes → Flashcards → Target Tests → Timed Mock Exams → Strengths & Weaknesses + Mistake Notebook**) while delivering authentic Thai exam mechanics (5-choice MCQs including `พิจารณาข้อความ ก) ข) ค)`, 6-column `0000.00`–`9999.99` OMR numeric fill-in, no-calculator/no-formula-sheet rigor, and 6 genuinely interactive SVG mathematical labs).

**Zero-Stub Guarantee**: Every chapter, subtopic, lab, question set, flashcard deck, and navigation link visible in the UI is 100% complete and deeply authored — no empty placeholders or "Coming Soon" dead links.

---

## Architecture

### Technical Stack (Verified in Step 0 Survey)
- **Architecture**: Pure client-side SPA (**Vite `8.4.2` + React `19.3.1` + TypeScript `~5.9.3` + Vanilla CSS**) with `HashRouter` (`react-router-dom@^7.18.7`) and Vite `base: './'` for 100% static/preview deep-link reliability.
  - **HashRouter Rule**: In-page Table of Contents / section jumps MUST use `<button>` + `element.scrollIntoView()` (never raw `<a href="#id">` links that overwrite the SPA route hash).
- **Styling (Mandatory Skill Constraint)**: **Pure Vanilla CSS** using layered custom properties (`src/styles/tokens.css`, `base.css`, `layout.css`, `components.css`, `math.css`). **NO TailwindCSS.**
  - **Academic Editorial Theme (WCAG 2.1 AA Verified)**: Warm ivory paper canvas (`#FAF8F4`), white study sheets (`#FFFFFF`), parchment sidebar (`#F3EFE6`), Oxford navy ink (`#14213D`), scholarly cobalt primary (`#1D4ED8`), semantic emerald (`#047857`), amber (`#B45309`), crimson (`#B91C1C`), and graph teal/sienna accents.
  - **Zero Forbidden Clichés**: No purple-on-dark, no glowing/colored border shadows, no pulsing headline biscuit pills, no CSS gradient headline text, no page-level grid/particle backgrounds, no over-nested cards (max depth 2), no icon-stuffed bento/vanity dashboards.
- **Offline-Resilient Math & Thai Typography**:
  - `katex@^0.19.1` (ships built-in `types/katex.d.ts` — **do NOT install `@types/katex`**) imported via `katex/dist/katex.min.css` so Vite bundles all WOFF2 math fonts locally (`output: 'htmlAndMathml'`, `throwOnError: false`, `trust: false`, `strict: 'ignore'`).
  - `@fontsource/ibm-plex-sans-thai@^5.3.1` (UI/headings, weights `400, 500, 600, 700`) + `@fontsource/sarabun@^5.3.1` (long-form notes, weights `400, 600, 700`), with verified OS fallback `'Loma'` and **`line-height: 1.7`** on Thai body copy to prevent tone-mark/upper-vowel clipping.
  - `lucide-react@^1.91.0` for clean, minimal functional UI icons only.
- **Testing & Verification Toolchain**:
  - Unit & Component Tests: `vitest@^5.1.2`, `@testing-library/react@^16.3.3`, `@testing-library/dom@^10.4.2`, `@testing-library/jest-dom@^8.0.0`, `@testing-library/user-event@^14.6.15`, `jsdom@^31.3.0`.
  - Headless E2E Browser Tests: **`"@playwright/test": "1.65.2"` (EXACT PIN — no `^` or `~`)** matching pre-installed validated browsers in `PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright` (`chromium-1255`, `chromium_headless_shell-1255`) with zero downloads.
- **Workspace & Resource Guardrails (`$HOME` Safety)**:
  - `/home/antigravity` IS `$HOME` and contains `.agents/`, `.gemini/`, `.android/`, `.gradle/`, `.local/`, `.bashrc`, `.profile`. **NEVER** run `create-vite` with overwrite; author root configs directly and add strict `.gitignore` + Vite/Vitest `exclude` lists ignoring all dotfiles and `.agents/`.
  - `ulimit -n` is `1024` on `2` vCPU: cap Vitest `maxWorkers: 2` and Playwright `workers: 1` (or `2`), and exclude dotfiles from watchers.

### Canonical Commands
- `npm run dev` → `vite --host 127.0.0.1 --port 5173`
- `npm run typecheck` → `tsc --noEmit`
- `npm run build` → `vite build`
- `npm run preview` → `vite preview --host 127.0.0.1 --port 4173 --strictPort`
- `npm test` → `vitest run`
- `npm run test:e2e` → `npx playwright test` (configured with `webServer` running `npm run preview` against built `dist/` on `http://127.0.0.1:4173`)
- `npm run verify` → `npm run typecheck && npm run build && npm test && npm run test:e2e`

### Flagship Curriculum Taxonomy (6 Complete Chapters Spanning All 4 MyTCAS Strands)
Supports **A-Level คณิตศาสตร์ประยุกต์ 1 (รหัส 61)** (all 6 chapters across all 4 strands) AND **A-Level คณิตศาสตร์ประยุกต์ 2 (รหัส 62)** (3 overlapping core chapters across both official Math 2 strands: `sets`, `functions-quadratic`, `statistics` — zero empty chapters):

| # | Strand (สาระ สสวท. / MyTCAS) | Topic ID | Thai Chapter Title | Grade | Tracks | Embedded Interactive Lab | Subtopics | Curated Qs | Flashcards |
|---|---|---|---|---|---|---|---|---|---|
| 1 | สาระจำนวนและพีชคณิต | `sets` | เซต (Sets) | ม.4 | Math 1 & 2 | `lab-sets` | 3 | 10 (8 MCQ + 2 Num) | 9 |
| 2 | สาระจำนวนและพีชคณิต | `functions-quadratic` | ความสัมพันธ์และฟังก์ชันกำลังสอง | ม.4 | Math 1 & 2 | `lab-quadratic` | 3 | 10 (8 MCQ + 2 Num) | 9 |
| 3 | สาระจำนวนและพีชคณิต | `trig` | ฟังก์ชันตรีโกณมิติ | ม.5 | Math 1 | `lab-trig` | 3 | 10 (8 MCQ + 2 Num) | 9 |
| 4 | สาระการวัดและเรขาคณิต | `conics` | เรขาคณิตวิเคราะห์และภาคตัดกรวย | ม.4 | Math 1 | `lab-conics` | 3 | 10 (8 MCQ + 2 Num) | 9 |
| 5 | สาระสถิติและความน่าจะเป็น | `statistics` | สถิติและการแจกแจงปกติมาตรฐาน | ม.6 | Math 1 & 2 | `lab-stats` | 3 | 10 (8 MCQ + 2 Num) | 9 |
| 6 | สาระแคลคูลัส | `calculus` | แคลคูลัสเบื้องต้น | ม.6 | Math 1 | `lab-calculus` | 3 | 10 (8 MCQ + 2 Num) | 9 |
| **Total** | **All 4 Official Strands** | **6 Chapters** | — | ม.4–ม.6 | Math 1 & 2 | **6 Bespoke SVG Labs** | **18 Notes** | **60 Qs (48 MCQ + 12 Num)** | **54 Cards** |

*(Curated bank of 48 MCQ + 12 Numeric Fill-In guarantees authentic, zero-duplicate 30-question A-Level Math 1 Full Mock Exams: 25 MCQ × 3 pts + 5 Numeric × 5 pts = 100 pts, 90 min — plus procedural infinite practice generators across all 6 topics.)*

---

## Feature Inventory

Every single Survey feature is assigned to an implementation milestone (zero unassigned features):

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| F01 | Foundation, Vanilla CSS Academic Editorial Design System & Offline Fonts | Project scaffolding (`$HOME`-safe), WCAG 2.1 AA Ivory/Oxford-Navy/Cobalt CSS tokens, Thai typography (`IBM Plex Sans Thai`, `Sarabun`, `Loma`, `line-height: 1.7`), zero forbidden UI clichés, `tabular-nums`, reduced-motion support. | M1 | Survey 2 §8, Survey 3 §3 |
| F02 | Responsive App Shell, Semantic Navigation, Mobile Drawer & Hash Routing | Persistent 272px desktop sidebar + 56px mobile header/slide-over drawer (`nav-drawer-toggle`), skip-link, semantic landmarks, single `<h1>` per page, `HashRouter` routes, `ErrorBoundary`, reusable UI primitives (`Button`, `Card`, `Badge`, `Tabs`, `Modal`, `Callout`, `ProgressBar`). | M1 (wiring finalized M6) | Survey 2 §8.4, Survey 3 §2 |
| F03 | Safe Offline KaTeX Math Renderer | Bundled `katex@0.19.1` (`htmlAndMathml`, `throwOnError: false`, `trust: false`, `strict: 'ignore'`), `MathFormula`, `RichMathText` (inline `$...$` & display `$$...$$`), `.math-display-wrap` horizontal scroll safety, and `FormulaCard` with pin & lab link. | M1 | Survey 2 §8.3, Survey 3 §3.2 |
| F04 | Safe Zero-`eval` Math Expression Parser & Thai-Aware Answer Grader | Recursive-descent parser (max depth 16, zero `eval`), Thai digit (`๐-๙`) & Unicode operator normalization, 4 grading modes (`omr_numeric`, `exact_rational`, `exact_radical_pi`, `numeric_tolerance`), Anti-Calculator AST validator rejecting unsolved arithmetic (`40-27-21+10`), helpful Thai syntax/rounding errors. | M2 | Survey 1 §4, Survey 2 §6.2 |
| F05 | Deterministic Seeded PRNG & Procedural Practice Generators | Mulberry32 seeded PRNG + parametric question generators for all 6 chapters (`สร้างโจทย์ใหม่`) producing verified fresh problems with full Thai step-by-step solutions and deterministic test seeds. | M2 | Survey 3 §3.2 |
| F06 | Traffic-Light Strengths/Weaknesses Engine & Bilingual Thai/English Search Indexer | Per-topic weighted mastery calculator (accuracy + confidence, `<3` attempts = neutral `กำลังเก็บข้อมูล`, `≥75%` green / `50–74%` amber / `<50%` red) + Thai unspaced substring & bilingual synonym search (`ดิฟ`↔`อนุพันธ์`, `asymptote`↔`เส้นกำกับ`, `venn`↔`เวนน์`, `z`↔`ค่ามาตรฐาน`). | M2 | Survey 1 §4–5, Survey 2 §6.3 |
| F07 | Versioned Client-Side Persistence, JSON Export/Import & Recovery | `localStorage` key `thai_math_sme_progress_v1` (`schemaVersion: 1`), `ProgressRepository` + `ProgressContext`, strict JSON import validator (merge/replace), corrupt-storage backup (`thai_math_sme_corrupt_backup`) & safe fallback, quota-exceeded in-memory degradation. | M2 | Survey 2 §7.2, Survey 3 §3.2 |
| F08 | Shared Interactive Lab Shell & Labs Gallery (`ห้องทดลองโต้ตอบ`) | `<InteractiveLabShell>` with preset chips, live KaTeX formula banner, Reset button, keyboard + pointer capture drag support, signed-zero clamping, deterministic `data-testid` / `data-lab-ready="true"` contract, and central Labs Gallery (`/labs`, `/labs/:labId`). | M3 | Survey 2 §4.0 |
| F09 | Lab 1: Quadratic & Parabola Explorer (`lab-quadratic`) | Standard $ax^2+bx+c$ ↔ Vertex $a(x-h)^2+k$ bi-directional sync, draggable SVG vertex handle, axis of symmetry, live discriminant $\Delta$, real/complex roots, domain/range, coordinate probe, degenerate $a=0$ linear/constant handling. | M3 | Survey 2 §4.1 |
| F10 | Lab 2: Unit Circle & Synchronized Trig Wave Lab (`lab-trig`) | Draggable unit circle point linked to live $\sin, \cos, \tan$ wave graph, degree/radian toggle, special-angle snap & exact radical KaTeX values, ASTC quadrant helper, signed-zero clamp & $\tan(90^\circ+180^\circ k)$ asymptotes. | M3 | Survey 2 §4.2 |
| F11 | Lab 3: Calculus Derivative & Definite Integral Lab (`lab-calculus`) | 5 preset functions; Mode 1: draggable $x_0$, secant step $h\to 0$, live secant/tangent slopes & equation, monotone/critical indicator; Mode 2: $[a,b]$ bounds, Left/Right/Midpoint/Trapezoid Riemann sums ($n\in[1,100]$) converging to exact signed & geometric area. | M3 | Survey 2 §4.3 |
| F12 | Lab 4: Interactive Venn Diagram & Set Operations Lab (`lab-sets`) | 2-set & 3-set equilateral SVG Venn with clickable atomic regions (4/8 bitmask), live set-expression evaluator (`∪, ∩, -, ', △`), De Morgan equivalence verification, editable region counts & Inclusion-Exclusion verifier (incl. TCAS68 Q29 preset). | M3 | Survey 2 §4.4 |
| F13 | Lab 5: Analytic Geometry & Conic Sections Lab (`lab-conics`) | Circle, Ellipse (IPST $a\ge b$, $PF_1+PF_2=2a$ focal verifier), Hyperbola (2 clean SVG branches, asymptotes, $|PF_1-PF_2|=2a$), Parabola (IPST $4c$, focus/directrix), and Point-to-Line Distance mode. | M3 | Survey 2 §4.5 |
| F14 | Lab 6: IPST 2560 Statistics/Box Plot & Normal $Z$-Curve Lab (`lab-stats`) | Tab 1: Editable dataset computing $\bar{x}$, median, IPST mode, $\sigma$ & $s$ ($n-1$), $Q_1,Q_2,Q_3$ via $r(n+1)/4$, IQR, $1.5\cdot\text{IQR}$ outlier fences & SVG box-whisker plot. Tab 2: Gaussian curve via A&S 7.1.26 $\mathrm{erf}$ (err $<7\times10^{-8}$) showing both IPST 2560 $\Phi(z)$ & legacy $P(0\le Z\le|z|)$. | M3 | Survey 2 §4.6 |
| F15 | Thai Exam Track Picker, 3-Level IPST Topic Tree & Full Curated Data Bank | Switch between **A-Level คณิต 1 (รหัส 61)** and **A-Level คณิต 2 (รหัส 62)**; 3-level Strand → Chapter → Subtopic navigation tree with completion/mastery indicators; 18 rich Revision Notes, 60 original A-Level questions (incl. ก/ข/ค & `0000.00` OMR), 54 Flashcards, and build-time Vitest KaTeX/answer-key integrity tests. | M4 | Survey 1 §5–6 |
| F16 | Structured Thai Revision Notes Engine | Subtopic pages with Learning Objectives, button-based sticky ToC (`scrollIntoView`), Exam Weight badge, Key Formula/Definition/Examiner-Tip/IPST-2560 callouts, collapsible **Worked Example Steppers** (`เปิดดูทีละขั้น`), **Inline Concept Checks**, embedded Interactive Labs, Bookmark & "เรียนจบแล้ว" toggles, and print-ready layout. | M4 | Survey 1 §5, Survey 2 §5 |
| F17 | Bilingual Global Instant Search (`Cmd/Ctrl+K`) & Printable Formula Cheat Sheet | Instant modal search across notes, formulas, labs, questions with Thai+English synonym support; consolidated chapter-filterable Formula Cheat Sheet (`/formulas`) with pinned formulas tab and clean print CSS. | M4 | Survey 1 §5, Survey 2 §5 |
| F18 | Topic Questions Bank (`คลังโจทย์แยกบท`) & Thai Dual Question Engine | Filter by Topic, Subtopic, Difficulty (`ง่าย`/`ปานกลาง`/`ยาก`), Type (`ปรนัย 5 ตัวเลือก`/`ระบายตัวเลข`), Status (`ยังไม่ทำ`/`ทำผิด`/`บุ๊กมาร์ก`); horizontal question stepper, focus mode, bookmark; 5-choice MCQ (incl. ก/ข/ค + choice strike-out) AND Numeric/Exact input with quick math keypad, live KaTeX preview, & interactive **6-Column OMR Bubble Grid (`0000.00`)**. | M5 | Survey 1 §5, Survey 2 §6.1 |
| F19 | Progressive Hint Ladder, Mark Schemes, Confidence Rating & Procedural Drills | Layered `ขอคำใบ้` (1–2 steps + linked note), expandable Thai `เฉลยละเอียดและเกณฑ์คะแนน` (`MarkSchemeStep` + Examiner Tip), `revealed_only` honesty tracking, 3-level confidence self-check (`มั่นใจมาก`/`พอเข้าใจ`/`ยังไม่มั่นใจ`), and seeded Procedural Drill panel (`สร้างโจทย์ฝึกเพิ่ม`). | M5 | Survey 1 §5, Survey 2 §6.3 |
| F20 | Target Test Custom Quiz Builder (`สร้างชุดฝึกเฉพาะจุด`) | Custom quiz assembler choosing chapters (or 1-click "เลือกจากจุดอ่อนของฉัน"), difficulty mix, question count (with graceful sparse-count adjustment), optional pacing timer, and post-session per-chapter breakdown. | M5 | Survey 1 §5 |
| F21 | Drift-Free Timed Mock Exam Simulator (`โหมดจำลองสอบ`) | Presets: **A-Level คณิต 1 เต็มรูปแบบ (30 ข้อ · 90 นาที · 100 คะแนน: 25 MCQ×3 + 5 Numeric×5)**, **A-Level คณิต 2 (15 ข้อ · 45 นาที)**, **Mini-Mock (10 ข้อ · 30 นาที)**, and Custom Mock; cover instructions with **ข้อ 0 ชุดข้อสอบ** reminder; wall-clock `targetEndMs` timer, Pause overlay obscuring questions, 4-state Navigator Grid + Flagging, reload resume, timeout auto-submit, and Post-Exam Diagnostic report vs national mean (~20/100). | M5 | Survey 1 §5–6, Survey 2 §6.4 |
| F22 | Interactive KaTeX Formula Flashcards (`แฟลชการ์ดจำสูตร`) | Flip cards with KaTeX on both sides, topic & rating filters, Shuffle, keyboard shortcuts (`Space` flip, `1/2/3` rate, `←/→` nav, ignored when typing in inputs), 3-tier confidence rating (`จำได้แม่น`/`ยังลังเล`/`ต้องทบทวน`), and weak-card re-study loop. | M5 | Survey 1 §5, Survey 2 §6.5 |
| F23 | Strengths & Weaknesses Dashboard & Mistake Notebook (`คลังข้อผิดพลาด`) | Traffic-Light mastery overview by strand & chapter, minimum-sample neutral guard (`<3` attempts), high-ROI study recommendations ("บทน่าเก็บ"), Mock Exam score history, and auto-populated **Mistake Notebook** with inline retry & graduation rule (`แก้ไขได้แล้ว`). | M6 | Survey 1 §5, Survey 2 §6.3 |
| F24 | Bookmarks Hub, Data Portability UI & Full App Integration | Unified Bookmarks view (notes, formulas, questions), Export/Import JSON progress UI + Reset Progress modal (with backup option), storage warning banner, and final full-app route/sidebar integration + cross-feature integration tests. | M6 | Survey 2 §7.2 |

---

## Milestones

| # | Name | Scope (Features) | Dependencies | Status | Sub-orch Conv ID |
|---|------|------------------|--------------|--------|------------------|
| M1 | Foundation, Design System, Math Renderer & App Shell | F01, F02 (shell & stubs), F03, frozen `src/types/*` & root toolchain | none | DONE (47 files, 63/63 tests, 5/5 PASS) | `cf9d5ad8637a2cd9cf0777e98cac2e0b` |
| M2 | Math Grading Engine, Procedural Generators, Mastery & Persistence | F04, F05, F06, F07 | M1 | IN_PROGRESS | `6710bc17299c65c4b4119065473dfc61` |
| M3 | 6 Interactive Mathematical Labs & Lab Gallery | F08, F09, F10, F11, F12, F13, F14 | M1 | IN_PROGRESS | `60033eccbeb902dda0e36b6fbf3bf331` |
| M4 | Thai Curriculum Data Bank, Revision Notes, Search & Formula Sheet | F15, F16, F17 | M1, M2, M3 | PLANNED | — |
| M5 | Practice Engine, Target Test, Timed Mock Exam & Flashcards | F18, F19, F20, F21, F22 | M1, M2, M4 | PLANNED | — |
| M6 | Analytics Dashboard, Mistake Notebook, Bookmarks & Full Integration | F23, F24, F02 (final live route wiring) | M1, M2, M3, M4, M5 | PLANNED | — |
| E2E | E2E Testing Track (Parallel, Opaque-Box) | `TEST_INFRA.md`, `playwright.config.ts`, `e2e/` Tiers 1–4, `TEST_READY.md` | M1 (installed toolchain + frozen contracts) | IN_PROGRESS | `f9edd971440e86d050bb68aeabd0813d` |
| M7 | Final Milestone: 100% E2E Pass (Tiers 1–4) + Tier 5 Adversarial Hardening | Phase 1: Tiers 1–4 sequential pass; Phase 2: Tier 5 Challenger-first adversarial hardening | M6 + `TEST_READY.md` | PLANNED | — |

---

## Code Layout & Exclusive File Ownership

No two concurrent milestones may write the same file. Ownership is strictly partitioned:

```text
/home/antigravity/
├── .gitignore                        # [M1] Ignores .agents/, .gemini/, .android/, .gradle/, .local/, .bash*, .profile, dist/, node_modules/, test-results/, playwright-report/
├── package.json                      # [M1] Exact scripts & pinned deps (incl. "@playwright/test": "1.65.2")
├── package-lock.json                 # [M1]
├── tsconfig.json                     # [M1] Covers ["src", "tests", "vite.config.ts", "vitest.config.ts"]
├── vite.config.ts                    # [M1] base: './', dotfile watch ignores, manualChunks
├── vitest.config.ts                  # [M1] jsdom, maxWorkers: 2, excludes dotfiles/e2e
├── index.html                        # [M1] lang="th", SEO title/meta, #root
├── playwright.config.ts              # [E2E Track] Chromium via /opt/ms-playwright, webServer: vite preview 127.0.0.1:4173
├── TEST_INFRA.md                     # [E2E Track]
├── TEST_READY.md                     # [E2E Track]
├── src/
│   ├── main.tsx                      # [M1] Imports @fontsource, katex/dist/katex.min.css, styles, mounts App
│   ├── types/                        # [M1 - FROZEN CONTRACTS] curriculum.ts, practice.ts, interactive.ts, progress.ts, index.ts
│   ├── styles/                       # [M1] tokens.css, base.css, layout.css, components.css, math.css
│   ├── app/                          # [M1 creates; M6 owns final live route wiring in router.tsx] App.tsx, router.tsx, routes.ts, ErrorBoundary.tsx
│   ├── components/
│   │   ├── layout/                   # [M1 creates; M6 finalizes live badges/search trigger] AppShell.tsx, Header.tsx, SidebarNav.tsx, Breadcrumbs.tsx, Footer.tsx
│   │   ├── ui/                       # [M1] Button.tsx, Card.tsx, Badge.tsx, Tabs.tsx, Modal.tsx, Callout.tsx, ProgressBar.tsx, EmptyState.tsx
│   │   └── math/                     # [M1] MathFormula.tsx, RichMathText.tsx, FormulaCard.tsx
│   ├── engine/                       # [M2] mathNormalizer.ts, mathParser.ts, answerGrader.ts, prng.ts, masteryCalc.ts, searchEngine.ts, generators/
│   ├── storage/                      # [M2] progressRepository.ts, localStorageAdapter.ts, exportImport.ts, ProgressContext.tsx
│   ├── features/
│   │   ├── interactives/             # [M3] InteractiveLabShell.tsx, InteractiveRegistry.ts, InteractiveLabsPage.tsx, interactives.css, labs/ (labMath.ts, QuadraticLab.tsx, TrigLab.tsx, CalculusLab.tsx, SetsVennLab.tsx, ConicsLab.tsx, StatsNormalLab.tsx)
│   │   ├── curriculum/               # [M4] HomePage.tsx, TrackPicker.tsx, TopicOverviewPage.tsx, GlobalSearchModal.tsx, curriculum.css
│   │   ├── notes/                    # [M4] RevisionNotePage.tsx, NoteToc.tsx, WorkedExampleStepper.tsx, ConceptCheckCard.tsx, FormulaSheetPage.tsx, EmbeddedLabSlot.tsx, notes.css
│   │   ├── practice/                 # [M5] TopicPracticePage.tsx, QuestionCard.tsx, McqRenderer.tsx, NumericInputWithOmr.tsx, HintLadder.tsx, MarkSchemePanel.tsx, TargetTestPage.tsx, ProceduralDrillPanel.tsx, practice.css
│   │   ├── mock/                     # [M5] MockExamPage.tsx, MockCoverScreen.tsx, MockSessionView.tsx, MockNavigatorGrid.tsx, MockResultsView.tsx, mock.css
│   │   ├── flashcards/               # [M5] FlashcardDeckPage.tsx, FlashcardCard.tsx, flashcards.css
│   │   └── progress/                 # [M6] StrengthsWeaknessesPage.tsx, MistakeNotebookPage.tsx, BookmarksPage.tsx, DataPortabilityPanel.tsx, progress.css
│   └── data/
│       └── curriculum/               # [M4] index.ts, tracks.ts, topics.ts, formulas.ts, notes/*.ts, questions/*.ts, flashcards/*.ts
├── tests/
│   ├── setup.ts                      # [M1] @testing-library/jest-dom/vitest + localStorage reset
│   ├── unit/
│   │   ├── engine/                   # [M2]
│   │   ├── storage/                  # [M2]
│   │   ├── interactives/             # [M3]
│   │   └── curriculum/               # [M4] incl. strict KaTeX throwOnError:true & answer-key validation!
│   └── components/
│       ├── foundation/               # [M1]
│       ├── interactives/             # [M3]
│       ├── notes/                    # [M4]
│       ├── practice/                 # [M5]
│       ├── mock/                     # [M5]
│       ├── flashcards/               # [M5]
│       └── integration/              # [M6]
└── e2e/                              # [E2E Track; Tier 5 added in M7 Phase 2]
    ├── tsconfig.json
    ├── fixtures/
    └── specs/
```

---

## Interface Contracts

### 1. Frozen Core TypeScript Contracts (`src/types/` — Owned by M1)
M1 MUST define and export all shared types cleanly from `src/types/index.ts` matching Survey 2 §7:
- **`src/types/curriculum.ts`**:
  - `ExamTrackId = 'a-level-math1' | 'a-level-math2'`
  - `ExamTrackFilter = 'math1' | 'math2' | 'both'`
  - `StrandId = 'number-algebra' | 'geometry-measurement' | 'statistics-probability' | 'calculus'`
  - `TopicId = 'sets' | 'functions-quadratic' | 'trig' | 'conics' | 'statistics' | 'calculus'`
  - `LabId = 'lab-quadratic' | 'lab-trig' | 'lab-calculus' | 'lab-sets' | 'lab-conics' | 'lab-stats'`
  - `ExamTrack`, `Strand`, `Topic`, `SubtopicNote`, `NoteSection`, `NoteBlock`, `WorkedExample`, `ConceptCheck`, `FormulaCard`, `Flashcard`
- **`src/types/practice.ts`**:
  - `Difficulty = 'easy' | 'medium' | 'hard'`
  - `QuestionType = 'mcq5' | 'numeric_fill'`
  - `GradingMode = 'omr_numeric' | 'exact_rational' | 'exact_radical_pi' | 'numeric_tolerance'`
  - `NumericAnswerSpec`, `MarkSchemeStep`, `Question`, `GradeErrorCode` (`'EMPTY_INPUT' | 'TOO_LONG' | 'INVALID_SYNTAX' | 'DIV_BY_ZERO' | 'DOMAIN_ERROR' | 'OVERFLOW' | 'NOT_SIMPLIFIED' | 'APPROXIMATION_NOT_EXACT' | 'NEGATIVE_NOT_ALLOWED' | 'OUT_OF_OMR_RANGE'`), `GradeResult` (`{ status: 'correct' | 'wrong' | 'error'; isCorrect: boolean; normalizedInput: string; numericValue?: number; omrFormatted?: string; errorCode?: GradeErrorCode; feedbackTh: string; previewLatex?: string }`), `ProceduralQuestion`
- **`src/types/interactive.ts`**:
  - `LabPreset`, `LabDefinition`, `InteractiveLabProps` (`{ initialPresetId?: string; compact?: boolean }`)
- **`src/types/progress.ts`**:
  - `ConfidenceLevel = 'high' | 'medium' | 'low'`
  - `FlashcardRating = 'mastered' | 'unsure' | 'review'`
  - `MasteryStatus = 'green' | 'amber' | 'red' | 'unrated'`
  - `QuestionAttemptRecord`, `MistakeEntry`, `ActiveMockExamState`, `MockExamResult`, `FlashcardProgressRecord`, `TopicMasterySummary`, `UserProgressStoreV1` (`schemaVersion: 1`, `activeTrack: ExamTrackId`, `completedSubtopics`, `bookmarkedSubtopics`, `bookmarkedQuestions`, `pinnedFormulaIds`, `conceptCheckSolved`, `questionAttempts`, `mistakeNotebook`, `flashcardProgress`, `activeMockExam`, `mockExamHistory`), `ProgressRepository`

### 2. Module-to-Module Contracts
- **`M2 (Engine) ↔ M4/M5/M6`**:
  - `normalizeMathInput(raw: string): { normalized: string; errorCode?: GradeErrorCode; messageTh?: string }`
  - `parseAndEvaluateMath(raw: string, opts?: { allowUnsimplifiedArithmetic?: boolean }): { ok: true; value: number; latex: string; hasIrrational: boolean } | { ok: false; errorCode: GradeErrorCode; messageTh: string }`
  - `gradeNumericAnswer(raw: string, spec: NumericAnswerSpec): GradeResult`
  - `gradeMcqAnswer(selectedOptionId: string, question: Question): GradeResult`
  - `generateProceduralQuestion(topicId: TopicId, difficulty: Difficulty, seed: number): Question`
  - `computeTopicMastery(topicId: TopicId, questions: Question[], attempts: Record<string, QuestionAttemptRecord>): TopicMasterySummary`
  - `searchCurriculum(query: string, corpus: SearchCorpus): SearchResult[]`
- **`M2 (Storage) ↔ M1/M4/M5/M6`**:
  - Storage key: `'thai_math_sme_progress_v1'`; corrupt backup key: `'thai_math_sme_corrupt_backup'`.
  - `ProgressProvider` & `useProgress()` exposing `store`, `storageWarning`, `setActiveTrack`, `toggleSubtopicComplete`, `toggleSubtopicBookmark`, `toggleFormulaPin`, `markConceptCheckSolved`, `recordQuestionAttempt`, `setQuestionConfidence`, `toggleQuestionBookmark`, `resolveMistake`, `rateFlashcard`, `saveActiveMockExam`, `completeMockExam`, `exportJson`, `importJson(text, mode)`, `resetAllProgress`.
- **`M3 (Interactives) ↔ M4 (Revision Notes)`**:
  - `getLabComponent(labId: LabId): React.ComponentType<InteractiveLabProps>` and `LAB_CATALOG: LabDefinition[]` exported from `src/features/interactives/InteractiveRegistry.ts`.
  - All 6 labs self-contain pure calculation helpers in `src/features/interactives/labs/labMath.ts` (zero circular imports with `src/engine/`).

### 3. Frozen URL Routes (`HashRouter`)
- `#/` — Home & Curriculum Browser
- `#/notes` — Notes Overview (first active subtopic or track curriculum map)
- `#/notes/:topicId/:subtopicId` — Structured Thai Revision Note
- `#/formulas` — Printable Formula Cheat Sheet & Pinned Formulas
- `#/labs` — Interactive Math Labs Gallery
- `#/labs/:labId` — Focused Interactive Lab (optional `?preset=<presetId>`)
- `#/practice` — Topic Practice Bank (optional `?topic=&subtopic=&difficulty=&type=&status=`)
- `#/target-test` — Target Test Custom Quiz Builder (optional `?mode=weak`)
- `#/mock` — Timed Mock Exam Simulator & Diagnostics
- `#/flashcards` — Interactive KaTeX Flashcards (optional `?topic=`)
- `#/mistakes` — Mistake Notebook (`คลังข้อผิดพลาด`)
- `#/progress` — Strengths & Weaknesses Dashboard, Bookmarks & Data Portability

### 4. Frozen `data-testid` & Accessibility Contract (Shared by Implementation & E2E Track)
All interactive elements MUST carry unique, deterministic `data-testid` attributes and semantic ARIA labels:
- **Global Navigation & Shell**:
  - `nav-link-home`, `nav-link-notes`, `nav-link-labs`, `nav-link-practice`, `nav-link-target-test`, `nav-link-mock`, `nav-link-flashcards`, `nav-link-formulas`, `nav-link-mistakes`, `nav-link-progress`
  - `nav-drawer-toggle`, `curriculum-sidebar`, `track-picker-math1`, `track-picker-math2`, `global-search-trigger`, `global-search-input`, `global-search-results`, `storage-warning-banner`
- **Topic Tree & Revision Notes**:
  - `sidebar-topic-<topicId>`, `sidebar-subtopic-<subtopicId>`
  - `note-subtopic-<subtopicId>`, `note-bookmark-btn`, `note-complete-btn`, `note-toc-btn-<sectionId>`
  - `worked-example-<id>`, `worked-example-<id>-next`, `worked-example-<id>-reveal-all`, `worked-example-<id>-reset`
  - `concept-check-<id>`, `concept-check-<id>-submit`, `concept-check-<id>-feedback`
  - `formula-card-<id>`, `formula-card-<id>-pin`
- **6 Interactive Labs** (every lab root has `data-testid="lab-<slug>"` and `data-lab-ready="true"`):
  - Shared: `lab-<slug>-reset`, `lab-<slug>-preset-<presetId>`
  - `lab-quadratic`: `lab-quadratic-mode-standard`, `lab-quadratic-mode-vertex`, `lab-quadratic-slider-a`, `lab-quadratic-slider-b`, `lab-quadratic-slider-c`, `lab-quadratic-slider-h`, `lab-quadratic-slider-k`, `lab-quadratic-vertex-handle`, `lab-quadratic-probe-x`, `lab-quadratic-output-vertex`, `lab-quadratic-output-discriminant`, `lab-quadratic-output-roots`, `lab-quadratic-output-range`
  - `lab-trig`: `lab-trig-angle-slider`, `lab-trig-snap-toggle`, `lab-trig-unit-toggle`, `lab-trig-point-handle`, `lab-trig-special-<deg>`, `lab-trig-output-deg`, `lab-trig-output-rad`, `lab-trig-output-sin`, `lab-trig-output-cos`, `lab-trig-output-tan`, `lab-trig-output-quadrant`
  - `lab-calculus`: `lab-calculus-tab-derivative`, `lab-calculus-tab-integral`, `lab-calculus-fn-select`, `lab-calculus-x0-slider`, `lab-calculus-h-slider`, `lab-calculus-a-slider`, `lab-calculus-b-slider`, `lab-calculus-n-slider`, `lab-calculus-rule-select`, `lab-calculus-output-slope-exact`, `lab-calculus-output-slope-secant`, `lab-calculus-output-tangent-eq`, `lab-calculus-output-riemann`, `lab-calculus-output-exact-integral`, `lab-calculus-output-geometric-area`, `lab-calculus-output-error`
  - `lab-sets`: `lab-sets-mode-2`, `lab-sets-mode-3`, `lab-sets-expr-input`, `lab-sets-region-<bits>`, `lab-sets-count-<bits>`, `lab-sets-output-cardinality`, `lab-sets-output-bitmask`, `lab-sets-output-inclusion-exclusion`, `lab-sets-error`
  - `lab-conics`: `lab-conics-type-circle`, `lab-conics-type-ellipse`, `lab-conics-type-hyperbola`, `lab-conics-type-parabola`, `lab-conics-type-line-distance`, `lab-conics-orientation-toggle`, `lab-conics-slider-h`, `lab-conics-slider-k`, `lab-conics-slider-a`, `lab-conics-slider-b`, `lab-conics-output-foci`, `lab-conics-output-vertices`, `lab-conics-output-eccentricity`, `lab-conics-output-latus-rectum`, `lab-conics-output-focal-property`
  - `lab-stats`: `lab-stats-tab-descriptive`, `lab-stats-tab-normal`, `lab-stats-dataset-input`, `lab-stats-output-mean`, `lab-stats-output-median`, `lab-stats-output-mode`, `lab-stats-output-sd-pop`, `lab-stats-output-sd-sample`, `lab-stats-output-q1`, `lab-stats-output-q3`, `lab-stats-output-iqr`, `lab-stats-output-outliers`, `lab-stats-z-mode`, `lab-stats-z1-slider`, `lab-stats-z2-slider`, `lab-stats-output-prob`, `lab-stats-output-phi-cum`, `lab-stats-output-phi-half`
- **Practice, Target Test & Procedural Drills**:
  - `practice-filter-topic`, `practice-filter-difficulty`, `practice-filter-type`, `practice-filter-status`, `practice-clear-filters`
  - `practice-question-card`, `practice-stepper-<index>`, `practice-mcq-option-<1..5>`, `practice-strike-option-<1..5>`, `practice-numeric-input`, `practice-numeric-preview`, `practice-omr-preview`, `practice-omr-cell-<col>-<digit>`, `practice-submit-btn`, `practice-feedback-banner`, `practice-hint-btn`, `practice-solution-toggle`, `practice-mark-scheme`, `practice-confidence-<high|medium|low>`, `practice-bookmark-btn`, `practice-procedural-generate-btn`
  - `target-test-topic-<topicId>`, `target-test-weak-btn`, `target-test-count`, `target-test-start-btn`
- **Timed Mock Exam**:
  - `mock-preset-<presetId>`, `mock-q0-choice-<1|2>`, `mock-start-btn`, `mock-timer`, `mock-pause-btn`, `mock-pause-overlay`, `mock-resume-btn`, `mock-flag-btn`, `mock-nav-q-<index>`, `mock-submit-btn`, `mock-confirm-submit-btn`, `mock-result-score`, `mock-result-topic-breakdown`
- **Flashcards**:
  - `flashcard-card`, `flashcard-flip-btn`, `flashcard-rate-mastered`, `flashcard-rate-unsure`, `flashcard-rate-review`, `flashcard-shuffle-btn`, `flashcard-filter-topic`, `flashcard-filter-rating`, `flashcard-restudy-weak-btn`
- **Analytics, Mistake Notebook & Portability**:
  - `progress-topic-row-<topicId>`, `progress-traffic-light-<topicId>`, `mistakes-list`, `mistakes-retry-<questionId>`, `mistakes-resolve-<questionId>`, `bookmarks-tab-notes`, `bookmarks-tab-formulas`, `bookmarks-tab-questions`, `progress-export-btn`, `progress-import-input`, `progress-reset-btn`, `progress-reset-confirm-btn`

---

## Survey Sources (Step 0)
- `/home/antigravity/.agents/teamwork/spec_miner_survey_1/handoff.md` — SaveMyExams Mastery Loop, MyTCAS A-Level Math 1/2 Official Blueprints, IPST 2560 Taxonomy, Authentic Thai UI Labels & Conventions.
- `/home/antigravity/.agents/teamwork/spec_miner_survey_2/handoff.md` — 6 Flagship Interactive Math Labs (exact formulas & verified test vectors), Safe Recursive-Descent Math Parser/Grader, Practice/Mock/Flashcard/Persistence Schemas, WCAG 2.1 AA Design Tokens & `data-testid` Contract.
- `/home/antigravity/.agents/teamwork/explorer_survey_3/handoff.md` — Environment Audit, Exact Package Pins (`@playwright/test@1.65.2`, `katex@0.19.1`, Vite 8 + React 19 + TS 5.9 + Vitest 5), `$HOME` Safety & Resource Guardrails.

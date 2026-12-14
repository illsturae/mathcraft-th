# E2E Test Infrastructure & Strategy — MathCraft TH (`TEST_INFRA.md`)

> **Track**: E2E Testing Track (Parallel, Strict Opaque-Box, Requirement-Driven)
> **Master Blueprint**: `/home/antigravity/PROJECT.md`
> **Original User Request**: `/home/antigravity/.agents/teamwork/ORIGINAL_REQUEST.md`
> *"i wanna create savemyexam like but for thai version focus on math first. have good interactive content. and practice."*

---

## 1. Testing Philosophy & Hard Contracts

1. **Strict Opaque-Box, Requirement-Driven Design**:
   - Every test is derived exclusively from `ORIGINAL_REQUEST.md`, `PROJECT.md` (Feature Inventory F01–F24, Frozen URL Routes, Frozen `data-testid` & Accessibility Contract, IPST B.E. 2560 & TCAS A-Level Math 1/2 specifications), and the verified mathematical test vectors from Survey 1–2.
   - E2E tests **NEVER** import from `src/`, **NEVER** rely on un-frozen CSS class names or internal React state/component structure, and **NEVER** hardcode un-frozen content slugs or answer keys authored in downstream milestones.
2. **Progressive Testability & M1 Smoke Tagging**:
   - Tier 1 foundation/shell/offline-font/KaTeX/routing/drawer/404 tests are tagged with `@m1-smoke` so they execute and pass immediately against M1's built `dist/`, while the full 4-tier suite validates M1–M6 end-to-end in M7.
3. **Zero Flakiness & Zero Runtime Errors**:
   - Shared fixture (`e2e/fixtures/app.ts`) automatically attaches `pageerror` and `console.error` traps to fail any test emitting uncaught exceptions or React/console errors (with an explicit opt-out fixture option ONLY for deliberate corrupt-storage/fault-injection negative tests).
   - Strict offline network fixture helper aborts all non-loopback (`127.0.0.1` / `localhost`) requests to prove 100% bundled `@fontsource/ibm-plex-sans-thai`, `@fontsource/sarabun`, and `katex` WOFF2 assets.
   - Zero arbitrary `waitForTimeout()` sleeps — all waits synchronize on deterministic DOM states (`data-lab-ready="true"`, `toBeVisible()`, `toContainText()`, Playwright `page.clock` where timer expiry is tested).
4. **Zero-Vacuous-Assertion Rule**:
   - Every test MUST assert concrete behavioral, mathematical, state-persistence, or accessibility outcomes (exact computed math readouts, DOM/ARIA attributes, persisted `localStorage` schemas, filtered counts, visual layout non-overflow). Tests that only check "page renders" or `expect(true).toBe(true)` are strictly forbidden.

---

## 2. Feature Inventory Mapping (12 Cohesive Feature Areas → 100% of F01–F24)

Let $N = 12$ Feature Areas covering 100% of `PROJECT.md § Feature Inventory` (F01–F24):

| Area ID | Feature Area Name | Mapped Features | Primary Frozen Routes | Key Verification Focus |
|---|---|---|---|---|
| **FA01** | Foundation, Academic Editorial Design System, Offline Fonts/KaTeX & Responsive App Shell | **F01, F02, F03** | `#/`, all 12 routes, `#/nonexistent` | Offline bundled Thai/KaTeX WOFF2 (0 external requests), `lang="th"`, single `<h1>`, skip-link, desktop 272px sidebar, 375px mobile drawer & focus trap, zero `.katex-error`, zero horizontal overflow, 404 recovery |
| **FA02** | Thai Exam Track Picker & 3-Level IPST Topic Tree | **F15, F02** | `#/`, `#/notes`, sidebar | Switch A-Level คณิต 1 (`61`, 6 chapters across 4 strands) ↔ คณิต 2 (`62`, 3 core chapters across 2 strands), 3-level Strand → Chapter → Subtopic tree navigation, completion/mastery indicators, persisted active track |
| **FA03** | Structured Thai Revision Notes, Worked Examples & Inline Concept Checks | **F16, F03** | `#/notes`, `#/notes/:topicId/:subtopicId` | Learning objectives, button-based sticky ToC (`scrollIntoView` without corrupting HashRouter URL), callouts, Worked Example stepper (`next`/`reveal-all`/`reset`), Inline Concept Checks, embedded Lab launcher, Bookmark & Complete toggles |
| **FA04** | Printable Formula Cheat Sheet & Bilingual Global Search (`Cmd/Ctrl+K`) | **F17, F06** | `#/formulas`, global modal | `Cmd/Ctrl+K` & trigger button open modal, Thai unspaced substring & bilingual synonym queries (`ดิฟ`↔`อนุพันธ์`, `asymptote`↔`เส้นกำกับ`, `venn`↔`เวนน์`, `z`↔`ค่ามาตรฐาน`), deep-link jump, Formula Sheet chapter filtering & pinned formulas tab |
| **FA05** | Interactive Labs: Shared Shell, Gallery, Quadratic (`lab-quadratic`) & Trig (`lab-trig`) | **F08, F09, F10** | `#/labs`, `#/labs/lab-quadratic`, `#/labs/lab-trig` | Labs Gallery cards, `data-lab-ready="true"`, Reset & Presets; Quadratic Standard↔Vertex sync, vertex/discriminant/roots/range readouts, draggable handle, probe `x`; Trig unit circle + wave sync, special angles, rad/deg toggle, ASTC quadrant, `sin²+cos²=1` |
| **FA06** | Interactive Labs: Calculus (`lab-calculus`) & Sets/Venn (`lab-sets`) | **F11, F12** | `#/labs/lab-calculus`, `#/labs/lab-sets` | Calculus Derivative mode (secant→tangent convergence as $h \to 0$, exact slope/tangent eq) & Integral mode (Left/Right/Midpoint/Trapezoid Riemann sums converging to exact integral & geometric area); Venn 2-set/3-set clickable atomic regions, set expression evaluator (`∪, ∩, -, ', △`), De Morgan equivalence, TCAS68 Q29 Inclusion-Exclusion |
| **FA07** | Interactive Labs: Analytic Geometry/Conics (`lab-conics`) & Statistics/Normal (`lab-stats`) | **F13, F14** | `#/labs/lab-conics`, `#/labs/lab-stats` | Conics Circle/Ellipse ($a \ge b$, foci, $e$, $L$, $PF_1+PF_2=2a$)/Hyperbola (2 branches, asymptotes)/Parabola ($4c$)/Point-to-Line distance; Stats IPST 2560 mean/median/mode/$\sigma$/$s$/$Q_1,Q_3$/IQR/$1.5\cdot\text{IQR}$ outlier fences & SVG Box Plot; Normal $Z$-curve A&S 7.1.26 $\Phi(z)$ & legacy half-area |
| **FA08** | Topic Practice Bank, 5-Choice MCQ (incl. ก/ข/ค), Hints & Mark Schemes | **F18, F19** | `#/practice` | Multi-facet filtering (Topic, Difficulty, Type, Status, Clear), horizontal stepper, 5-choice MCQ including Thai ก/ข/ค statements & choice strike-out, progressive Hint Ladder, Mark Scheme reveal (`revealed_only` honesty), 3-level confidence rating, bookmarking |
| **FA09** | Safe Numeric/Exact/OMR Fill-In Grading Engine & Procedural Drills | **F04, F05, F18, F19** | `#/practice` | Zero-`eval` numeric fill-in, quick math keypad, live KaTeX preview, interactive 6-column OMR bubble grid (`0000.00`–`9999.99`), Thai digit (`๐-๙`) / Unicode minus / comma / leading-zero normalization, Anti-Calculator AST rejection (`40-27-21+10`), Procedural Drill generator (`สร้างโจทย์ใหม่`) |
| **FA10** | Target Test Custom Builder & Drift-Free Timed Mock Exam Simulator | **F20, F21** | `#/target-test`, `#/mock` | Custom Target Test assembly (topics, weak-topic shortcut, count, start & breakdown); Mock Exam presets (Math 1 30Q/90m/100pt, Math 2 15Q/45m, Mini-Mock 10Q/30m, Custom), ข้อ 0 exam-set cover check, wall-clock timer, Pause overlay obscuring content, 4-state Navigator Grid + Flagging, Submit confirmation, Post-Exam Diagnostic report |
| **FA11** | Spaced-Confidence KaTeX Formula Flashcards | **F22** | `#/flashcards` | Flip card with KaTeX on both sides, 3-tier rating (`จำได้แม่น`/`ยังลังเล`/`ต้องทบทวน`), Topic & Rating filters, Shuffle, keyboard shortcuts (`Space`, `1/2/3`, `←/→`), weak-card re-study loop, persisted progress |
| **FA12** | Strengths/Weaknesses Analytics, Mistake Notebook, Bookmarks Hub & JSON Portability | **F06, F07, F23, F24** | `#/mistakes`, `#/progress` | Traffic-Light mastery per topic (`<3` neutral guard, `≥75%` green / `50–74%` amber / `<50%` red), Mock history, Mistake Notebook auto-population + inline retry + graduation (`แก้ไขได้แล้ว`), unified Bookmarks tabs (notes/formulas/questions), JSON Export/Import (merge/replace) & Reset modal, corrupt-storage recovery |

**Feature Coverage Verification**: F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20, F21, F22, F23, F24 — **24/24 (100%)**.

---

## 3. 4-Tier Methodology & Minimum Thresholds

| Tier | Purpose | Minimum Formula ($N = 12$) | Target Test Count | Spec File(s) |
|---|---|---|---|---|
| **Tier 1** | Feature Coverage (Happy-Path Equivalence Classes) | $\ge 5 \times 12 = 60$ | **64–72 tests** | `tier1-foundation-notes.spec.ts`, `tier1-labs.spec.ts`, `tier1-practice-mock-flashcards.spec.ts`, `tier1-analytics-persistence.spec.ts` |
| **Tier 2** | Boundary, Singularity, Invalid Input, A11y & Recovery | $\ge 5 \times 12 = 60$ | **64–72 tests** | `tier2-boundaries-labs-grading.spec.ts`, `tier2-boundaries-practice-mock-a11y.spec.ts` |
| **Tier 3** | Cross-Feature Pairwise Interactions | $\ge 12$ | **14–16 tests** | `tier3-cross-feature.spec.ts` |
| **Tier 4** | Real-World End-to-End Thai Student Workflows | $\ge \max(5, 12/2) = 6$ | **6–8 tests** | `tier4-scenarios.spec.ts` |
| **Total** | **Full Opaque-Box E2E Suite** | **$\ge 138$** | **148–168 tests** | **8 spec files** |

---

## 4. Test Runner Architecture, Config & Commands

### Environment & Playwright Pin
- **Test Runner**: `@playwright/test@1.65.2` (exact pin in root `package.json`, installed in M1).
- **Pre-installed Browser Path**: `PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright` (`chromium-1255` — zero runtime downloads).
- **Execution Config (`playwright.config.ts`)**:
  - `testDir: './e2e/specs'`
  - `workers: 1` (respects `ulimit -n 1024` and 2 vCPU cleanly)
  - `retries: 0` (forces zero-flakiness determinism)
  - `use`: `{ baseURL: 'http://127.0.0.1:4173', viewport: { width: 1280, height: 800 }, trace: 'retain-on-failure', screenshot: 'only-on-failure', launchOptions: { args: ['--no-sandbox'] } }`
  - Responsive mobile tests (`375×812`) use `test.use({ viewport: { width: 375, height: 812 } })` inside targeted `test.describe` blocks so desktop tests are not unnecessarily duplicated 2×.
  - `webServer`: `{ command: 'npm run preview', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI, timeout: 30_000 }`

### Canonical E2E Commands
```bash
# 1. Strict TypeScript check on E2E infrastructure & specs (independent from root tsconfig.json)
npx tsc -p e2e/tsconfig.json --noEmit

# 2. Discover & validate all Playwright specs (syntax, imports, unique test titles)
PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npx playwright test --list

# 3. Run M1 Foundation/Shell live smoke subset (runnable immediately against M1 dist/)
PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npx playwright test -g "@m1-smoke"

# 4. Sequential Tier Execution (used in M7 Phase 1)
PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npx playwright test e2e/specs/tier1-*.spec.ts
PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npx playwright test e2e/specs/tier2-*.spec.ts
PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npx playwright test e2e/specs/tier3-*.spec.ts
PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npx playwright test e2e/specs/tier4-*.spec.ts

# 5. Full E2E Suite
PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npm run test:e2e
```

---

## 5. Directory Layout & Exclusive E2E Ownership

```text
/home/antigravity/
├── TEST_INFRA.md                                      # This test architecture & mapping spec
├── TEST_READY.md                                      # Published ONLY after full E2E Track Gate PASS
├── playwright.config.ts                               # Playwright 1.65.2 Chromium + preview webServer config
└── e2e/
    ├── tsconfig.json                                  # Strict TS config for e2e/**/*.ts & ../playwright.config.ts
    ├── fixtures/
    │   ├── app.ts                                     # Extended test fixture: console/pageerror traps, offline network blocker, HashRouter gotoRoute, localStorage seed/corrupt/read helpers, React 19 slider helper, concept-check/DOM helpers
    │   ├── labHelpers.ts                              # Interactive Lab helpers: KaTeX MathML-stripped reader, TeX annotation reader, RHS numeric matcher, SVG integrity & trig/pair helpers
    │   └── practiceHelpers.ts                         # Opaque-box Practice, OMR, Mock Exam, Flashcard, Traffic-Light & JSON download helpers
    └── specs/
        ├── tier1-foundation-notes.spec.ts             # FA01–FA04 Tier 1 (includes @m1-smoke tests)
        ├── tier1-labs.spec.ts                         # FA05–FA07 Tier 1 (all 6 interactive SVG labs)
        ├── tier1-practice-mock-flashcards.spec.ts     # FA08–FA11 Tier 1 (practice, numeric/OMR, target test, mock, flashcards)
        ├── tier1-analytics-persistence.spec.ts        # FA12 Tier 1 (analytics, mistakes, bookmarks, export/import)
        ├── tier2-boundaries-labs-grading.spec.ts      # FA05–FA07, FA09 Tier 2 (lab singularities, parser/grading edge cases)
        ├── tier2-boundaries-practice-mock-a11y.spec.ts # FA01–FA04, FA08, FA10–FA12 Tier 2 (mobile 375px, offline, a11y, timer/reload, corrupt storage)
        ├── tier3-cross-feature.spec.ts                # >= 12 pairwise cross-feature E2E interactions
        └── tier4-scenarios.spec.ts                    # >= 6 real-world multi-step Thai student workflows
```

---

## 6. Opaque-Box Selector & Dynamic Discovery Rules

1. **Always use `PROJECT.md § 4` Frozen `data-testid`s verbatim** for every static contract (`nav-link-*`, `lab-<slug>-output-*`, `practice-*`, `mock-*`, `flashcard-*`, `progress-*`, `mistakes-*`, `bookmarks-*`, `target-test-*`).
2. **Never guess un-frozen content slugs or private answer keys**:
   - Subtopics: navigate via `[data-testid="sidebar-topic-<topicId>"]` → `[data-testid^="sidebar-subtopic-"]` (or `#/notes` links).
   - Note internals: locate via `[data-testid^="note-toc-btn-"]`, `[data-testid^="worked-example-"]`, `[data-testid^="concept-check-"]`, `[data-testid^="formula-card-"]`.
   - Stepper / Navigator / Mistake items: locate via `[data-testid^="practice-stepper-"]`, `[data-testid^="mock-nav-q-"]`, `[data-testid^="mistakes-retry-"]`, `[data-testid^="mistakes-resolve-"]`.
   - Mock Presets: match via `[data-testid^="mock-preset-"]` filtered by Thai blueprint labels (`คณิต.*1` / `30 ข้อ`, `คณิต.*2` / `15 ข้อ`, `Mini-Mock` / `10 ข้อ`, `กำหนดเอง` / `Custom`) rather than brittle assumptions on hyphenation.
   - Lab Mathematical Verification: drive exact numeric parameters via frozen sliders/inputs/buttons (`lab-quadratic-slider-a`, `lab-trig-angle-slider`, `lab-calculus-fn-select`, `lab-sets-expr-input`, `lab-conics-slider-a`, `lab-stats-dataset-input`, `lab-stats-z1-slider`) and verify exact mathematical invariants from `PROJECT.md` & Survey 2.
3. **Deterministic Persistence Fixtures (`localStorage`)**:
   - Use frozen keys `'thai_math_sme_progress_v1'` (`schemaVersion: 1`) and `'thai_math_sme_corrupt_backup'` per `PROJECT.md § Interface Contracts`.

---

## 7. Tier 4 Real-World Thai Student Workflows (Minimum 6 Full Journeys)

1. **Scenario 1 — DEK70 Full Calculus Mastery Loop (Math 1)**: Select A-Level Math 1 track → navigate via Topic Tree to Calculus Revision Note → step through Worked Example → complete Inline Concept Check → open Embedded Calculus Lab & verify secant→tangent convergence + Riemann integral → mark note complete → practice Calculus Topic Questions (MCQ + Numeric) → verify Calculus progress updates on Strengths & Weaknesses dashboard.
2. **Scenario 2 — A-Level Math 2 Core Student Study & Track Scoping Journey**: Switch to A-Level คณิตศาสตร์ประยุกต์ 2 (`62`) → verify sidebar scopes cleanly to Math 2's 3 core chapters (`sets`, `functions-quadratic`, `statistics`) with zero Math-1-only chapters (`trig`, `conics`, `calculus`) → explore Venn Lab with TCAS68 Q29 counts → study Sets Revision Note & pin formula → review Sets Flashcards → take Math 2 Mock Exam → verify persisted Math 2 session and history across page reload.
3. **Scenario 3 — Weak-Topic Diagnosis → Mistake Notebook Graduation → Target Test Remediation**: Deliberately answer several Statistics/Quadratic questions incorrectly in Practice to trigger Mistake Notebook population & red/amber Traffic-Light status → inspect Strengths & Weaknesses dashboard → jump to Mistake Notebook, retry & resolve a mistake (`แก้ไขได้แล้ว`) → launch Target Test using 1-click "เลือกจากจุดอ่อนของฉัน" (`target-test-weak-btn`) → finish session and verify updated mastery summary.
4. **Scenario 4 — Full Timed Mock Exam Experience with ข้อ 0, Pause, Flagging, Reload Resume & Diagnostics**: Enter `#/mock` → select Mini-Mock (`10 ข้อ · 30 นาที`) → verify ข้อ 0 exam-set selection (`mock-q0-choice-1`) → start exam → answer MCQ and Numeric items, flag items for review, pause & verify question obscurity (`mock-pause-overlay`), resume → reload browser mid-exam and confirm full answer/flag/timer restoration → submit via confirmation modal → verify Post-Exam Diagnostic score, per-topic breakdown, and auto-sync of missed items to Mistake Notebook.
5. **Scenario 5 — No-Formula-Sheet Pre-Exam Cram Session (Search + Formula Sheet + Flashcards + Procedural Drills)**: Open Global Search via `Ctrl+K` with bilingual Thai/English queries (`ดิฟ`, `asymptote`, `ค่ามาตรฐาน`) → deep-link into Revision Note & pin formulas → visit `#/formulas` Pinned tab → switch to `#/flashcards`, flip & rate deck with keyboard (`Space`, `1/2/3`), trigger weak-card re-study (`flashcard-restudy-weak-btn`) → run Procedural Drill (`สร้างโจทย์ใหม่`) in `#/practice` for fresh non-calculator practice.
6. **Scenario 6 — Cross-Device Study Backup, Corrupt Storage Recovery & Mobile 375px Commute Session**: Complete study actions (note completion, pinned formula, question attempt, flashcard rating) → export JSON backup from `#/progress` → reset all progress with confirmation → verify clean zeroed state → import exported JSON backup and confirm 100% state restoration → simulate mobile 375px viewport with offline network guard, open mobile drawer, inspect Conics/Stats Lab & Formula Sheet with zero horizontal overflow and zero external network requests.

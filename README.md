# MathCraft TH — คณิตศาสตร์ A-Level & ม.ปลาย (สสวท. 2560)

SaveMyExams × Brilliant-inspired Thai high-school & TCAS A-Level Mathematics platform covering **คณิตศาสตร์ประยุกต์ 1 (รหัส 61)** and **คณิตศาสตร์ประยุกต์ 2 (รหัส 62)** across all 4 official MyTCAS / IPST 2560 strands.

## Key Features

- **Flagship Hero & TCAS Score Predictor**: First-3-seconds interactive parabola challenge, TCAS faculty target score benchmarks (แพทย์ กสพท. / วิศวะ / วิทย์-คอม / บัญชี-เศรษฐศาสตร์) vs. national mean (20.4/100), and A-Level exam countdown.
- **18 Interactive Guided Revision Notes** (`src/features/notes/`): IPST 2560 structured Thai notes with inline visual discovery checkpoints, step-by-step worked examples, inline concept checks, 25 pinnable formula cards, and print-ready A4 styling.
- **6 Live Interactive SVG Math Labs** (`src/features/interactives/`):
  1. Sets & Venn Diagram (De Morgan + Inclusion-Exclusion)
  2. Quadratic Functions & Parabola (Standard ↔ Vertex + Discriminant)
  3. Unit Circle & Trigonometric Waves (17 special angles)
  4. Analytic Geometry & Conic Sections (Ellipse, Circle, Hyperbola, Parabola)
  5. Statistics & Standard Normal Curve (IPST 2560 Box Plot + Z-Table)
  6. Introductory Calculus (Derivative Tangent + Riemann Integral)
- **60 Curated A-Level Practice Questions + Infinite Procedural Drills** (`src/features/practice/`):
  - Authentic 5-choice MCQs (including Thai compound `ก. / ข. / ค.` items with choice strike-out)
  - Interactive 6-column TCAS **OMR `0000.00`** numeric fill-in grid with Quick Math Keypad & safe zero-`eval` parser
  - **Built-in Digital Scratchpad Canvas** (mouse, touch & Apple Pencil with dot-grid paper, ink colors, eraser, undo)
  - **3-Minute A-Level Pacing Timer** per question (90 min / 30 questions budget)
  - **Dual Solution View**: Full IPST Mark Scheme vs. **30-Second Exam Hack** + Wrong-Choice Trap Diagnostics
- **Timed Mock Exam Simulator** (`src/features/mock/`): Drift-free 90-minute exam clock, Question 0 set selector, pause overlay, reload recovery, and post-exam analytics.
- **54 Active-Recall Flashcards, Mistake Notebook & JSON Backup** (`src/features/flashcards/`, `src/features/progress/`): Traffic-light mastery per chapter, Mistake Notebook inline retry & graduation, Bookmarks Hub, and 100% offline-bundled KaTeX + Thai fonts (`@fontsource/ibm-plex-sans-thai`, `@fontsource/sarabun`).

## Local Development

```bash
npm install
npm run dev
```

## Verification & Production Build

```bash
npm run typecheck
npm test
npm run build
```

## Deployment

This repository includes `.github/workflows/deploy-pages.yml` configured with `HashRouter` and relative asset paths (`base: './'`) for zero-config GitHub Pages hosting.

# MLAI Studio - GitHub Pages deploy

Self-contained static site. No build step, no CDN at runtime, no network needed after load
(Three.js AND the Python automarker runtime are vendored locally). Open `index.html` directly,
or deploy to GitHub Pages. For the coding automarker, serve over HTTP (Workers do not run from
file:// in Chrome): `py -3 -m http.server` in this folder, then visit http://localhost:8000.

## Contents
- index.html - page + styles (course player + coding studio layout)
- vendor/three.min.js - Three.js r160 (UMD), vendored
- vendor/pyodide/ - Pyodide v0.26.4 (Python 3.12 in WebAssembly) + NumPy 1.26 wheel, vendored (~25 MB)
- js/data.js - modules, 2027 timeline, MML assessment calendar, weighted summative quizzes/assignments, textbook manifest
- js/lessons.js - 17 lessons: authored lecture notes, objectives, key terms, arena mapping, graded lesson checks
- js/labs.js - 15 WebGL/Three.js interactive arenas
- js/coding.js - 18 coding assignments (briefs, function contracts, starter code, test suites, hints)
- js/solutions.js - reference solutions (revealed in the UI only after passing; used by the verification harness)
- js/grade-worker.js - Web Worker: executes submitted Python in Pyodide + NumPy, runs the test suite, reports per test
- js/autograder.js - worker lifecycle, 60 s timeout with kill + restart, file ingestion (.py/.ipynb/.txt/.md), upload-to-assignment matching
- js/coding-ui.js - coding studio: assignment browser, side upload dock, editor, automarker report, solution reveal
- js/app.js - course player (syllabus sidebar, Learn/Arena/Practice tabs), grading marker, transcript + certificate, progress (localStorage)

## What the course provides
- Syllabus sidebar grouped by module with pass ticks and best scores.
- Per lesson: Learn (objectives, key terms, authored notes with worked examples), 3D Arena
  (manipulable WebGL scene), Graded check (marker with per-question report, pass 60% / mastery 80%,
  attempt counting, retry). Lessons link to their coding assignments.
- Coding studio: 18 automarked coding assignments in three tracks -
  MML core computations (CA1-CA5, aligned to the five quiz areas),
  ML Foundations (ML1-ML8, the classic Coursera-style progression rebuilt as original labs:
  linear regression, multivariate + scaling, logistic + regularisation, forward prop,
  backprop with numerical gradient checking, bias/variance diagnostics, k-means + PCA,
  anomaly detection + collaborative filtering),
  Elective labs (EL1-EL5: convolution/pooling, embeddings + skip-gram, Metropolis-Hastings +
  importance sampling, Q-learning gridworld, HMM forward + Viterbi).
- Full automarker: real Python execution in the browser (Pyodide + NumPy, sandboxed WebAssembly
  in a Web Worker - nothing leaves the machine). Per-test pass/fail with points and failure
  messages, captured program output, graceful syntax-error reports, partial credit,
  infinite-loop timeout with engine restart. Pass 60%, mastery 80%.
- Side upload dock: drop or browse a .py / .ipynb / .txt / .md file; notebooks are flattened to
  code (magics stripped), the submission is auto-matched to the assignment whose functions it
  defines, loaded into the editor and graded automatically. Manual target selection if unmatched.
- Marker & transcript: lesson checks, the five 14% quizzes and three 10% assignments (weighted
  practice MML mark), plus a full coding-assignment table; certificate unlocks at mark 50+ with
  all lessons passed; print transcript. Readiness = lessons 40% + MML mark 25% + arenas 15% + coding 20%.
- 2027 timeline with live assessment countdowns; module cards; 3D lab gallery; textbook links.
- Robust boot: content renders first; if WebGL is unavailable the hero/arenas degrade gracefully;
  if Workers are unavailable the automarker reports the limitation while everything else works.

## Verification (from the project root, requires Node)
- node tools/verify-grader.mjs - grades every reference solution through the exact worker runner
  (must be 100/100), every starter (must be 0), syntax errors and partial credit.
- node tools/smoke-dom.mjs - jsdom boot test: all panels render, tabs, upload matching, graceful degradation.
- node tools/verify-browser.mjs - real Chrome end-to-end: Worker + Pyodide grading, .py upload
  auto-match, failing submission, timeout kill + recovery, transcript wiring.
- npm deps for the tests live in tools/ (jsdom@24, puppeteer-core); they are not part of the site.

## Deploy to GitHub Pages
Option A (dist at repo root):
1. Create a repo; copy the CONTENTS of this dist/ folder to the repo root.
2. Settings > Pages > Build and deployment > Source: "Deploy from a branch"; Branch: main, folder: / (root).
3. Save; the site publishes at https://<user>.github.io/<repo>/.
Note: the vendored Pyodide runtime adds ~25 MB to the repo (well within Pages limits); it is
downloaded once by the browser and cached.

Option B (keep dist/ as a subfolder):
1. Push this folder as <repo>/dist/.
2. Settings > Pages > Source: branch main, folder: /dist. (If /dist is not offered, use a GitHub
   Actions workflow that uploads dist/ as the Pages artifact, or move dist contents to root.)

## Local preview
Serve: `py -3 -m http.server` in this folder then visit http://localhost:8000.
(On this machine bare `python` hits the Microsoft Store alias; use the `py -3` launcher.
Notes/quizzes work from file:// too, but the coding automarker needs HTTP because of Workers.)

## Notes
- Progress, best scores and per-assignment editor code persist in localStorage per browser.
- Textbook "personal copy" paths point outside dist/ (../textbooks/, ../mml-book.pdf) for offline
  personal use; on public Pages they are shown as reference text only, and the official-site links
  are the live references. Copyrighted PDFs are deliberately NOT bundled into the public site.
- Practice questions and coding assignments are original, aligned to the MML chapter pairs and
  weightings; they are not reproductions of Stellenbosch assessment items. The ML Foundations
  track follows the well-known public MOOC topic progression with original briefs, data and tests
  (no Coursera material is copied).
- Client-side grading cannot truly hide tests from a determined reader of the source; this is a
  personal study tool, and the reference solutions are gated in the UI until you pass.
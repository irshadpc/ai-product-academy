# AI Product Architecture Academy — v2

An independent, simulation-based AI product curriculum. The interface is inspired by the teaching structure of learnsystem.design; all course content, code and illustrations in this project are original to this project. It is not affiliated with sysdojo.

## Deploy on Vercel

Create a GitHub repository and upload the contents of this package at its root. Import the repository into Vercel, choose **Other** as framework preset, use the repository root, leave build command empty, and set output directory to `.`. The static `index.html` is self-contained; no dependencies, API keys or backend are required. `vercel.json` supplies the static configuration. Preview deployment before promoting to production.

## Local preview

```sh
python3 -m http.server 8000
```
Open http://localhost:8000. Serve via HTTP to enable browser localStorage.

## Source

- `index.html`: generated, deployable single-page app.
- `index.template.html`: UI and simulation logic.
- `content.py`, `build.py`: original lessons and dataset generator.
- `data.js`: generated curriculum and labs.
- `golden-dataset.json`: synthetic evaluation examples.
- `test_app.py`: Chromium regression tests (Python Playwright and Chromium required; update executable path as needed).

Rebuild: run `python3 build.py`, then `python3 assemble.py`.

V2: warm editorial palette, sidebar, adaptive home layout, original SVG illustrations, search (Ctrl/Cmd+K), light/dark theme, resume learning, mobile layout. Includes all 36 lessons, 12 deterministic labs and 50 evaluation examples. Simulations are illustrative, not measured benchmarks. No account sync, live model execution, or drag-and-drop system builder; the capstone is a guided design worksheet. Progress stays in the current browser. Review educational content and model rates before public launch.


## Career Studio beta

Open `career.html` for role-based roadmaps, job description matching, incident drills, engineering exercises and evidence tracking. See [CAREER_STUDIO.md](CAREER_STUDIO.md).

## Curriculum depth

Read the [curriculum quality standard](CURRICULUM_STANDARD.md) and open [Inside LLM inference](inference-deep-dive.html) for the first expanded chapter.

## Customer deployment practice

[Forward Deployed Engineer interview practice](fde-interview.html) includes a timed payout case, a staged coding exercise, 42 original prompts and a four-week plan. [Usage limits lab](quota-lab.html) covers reservation, settlement and reset semantics. Run the independent local checks with Node.

```sh
node test_fde.mjs
node test_quota_lab.mjs
node test_quota_ui.mjs
```

## Concepts in motion

[RAG reranking](rag-motion.html) is an original, accessible, deterministic five-step learning sequence with playback, a reranking toggle and a grounded-answer comparison. Run `node --test test_rag_motion.mjs` and `python test_rag_motion_browser.py` (Chromium and Playwright required).

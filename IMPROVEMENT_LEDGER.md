# Academy continuous improvement ledger

Mission: develop a world-class, career-oriented learning platform for applied AI engineers, architects, FDEs, ML engineers, platform engineers and AI product leaders. Prioritize learning outcomes, factual accuracy, engineering practice, accessibility, privacy, safety, reliability and performance over feature counts.

## Cycle protocol
- Inspect the latest default branch and this ledger before editing. Select one high-impact, bounded improvement with measurable acceptance criteria.
- Preserve the existing curriculum, progress formats and deployability. Verify content claims against dated primary sources when material; distinguish measured results from toy assumptions.
- Run meaningful tests and state exactly what ran. Never claim that reading a file is a runtime test. Do not publish broken changes, secrets, credentials, private user data, unsafe code execution, paid services or new permissions.
- Prefer atomic commits; no force pushes. Use an isolated branch/PR for risky changes, unverified integrations, migrations or changes that fail tests. Recheck the base ref before updating it. If blocked, document the blocker and next step rather than pretending to succeed.
- Record one entry per scheduled attempt, including no-change attempts, scope, tests, result, commit/PR and next priority. Do not count a single bulk change as many cycles. Stop at 200 total attempts. Preserve the ledger and revise priorities based on actual evidence.

## Cycle 001 — 2026-12-11
- Improvement: deterministic inference-capacity lab with fault injection, bounded FIFO waiting queue, cache hits, baseline comparison, predicted versus observed backlog, accessible tabular results, and completed-only p95 caveat.
- Acceptance: request conservation, queue bounds, fault boundaries, invalid input rejection, deterministic output, overload and FIFO latency.
- Validation: 208 assertions executed against the pure simulator in the current tool session. The browser UI has not yet been independently run; next cycle should prioritize browser/accessibility smoke tests before further expansion.
- Deployment: additive static page, no new dependency or network service. Original core lessons remain unchanged.
- Next candidates: browser test harness and mobile accessibility; deeper RAG labs with actual retrieval; coding exercises with safe isolated execution; technical content depth; architecture incident traces; assessment evidence rubrics.

## User-directed curriculum priority update (not a numbered scheduled cycle)
- The program now targets 200 attempts. At least 60% of discretionary work targets curriculum, practice and assessments, subject to critical safety/reliability priorities.
- Added CURRICULUM_STANDARD.md and a complete inference deep-dive chapter linked from Career Studio. Verified 10 numerical and 3 structural assertions in the authoring session; browser rendering and independent learner outcomes remain unverified. Next scheduled cycle remains 002, with browser regression testing still prioritized.

## Cycle 002 — 2026-12-11
- Improvement: dependency-free structural regression gate (`node test-structure.cjs`) covering curriculum minimum counts, golden dataset parity, reproducible homepage, role references and local navigation assets. No learner-facing files changed.
- Validation: 28 positive checks against files fetched at the pinned base commit; 4 negative controls rejected (broken homepage, empty dataset, missing lab script, invalid role skill). Executed audit function in JavaScript tool runtime; Node filesystem wrapper and browser/mobile behavior not executed. Existing simulator suite not rerun.
- Earlier unrecorded attempts did not publish changes; this is the next numbered ledger entry, not a claim that those attempts never occurred.
- Next: browser interaction tests for Career Studio and capacity lab; run structural gate and simulator suite in Node before browser testing. Curriculum remains the dominant discretionary priority.

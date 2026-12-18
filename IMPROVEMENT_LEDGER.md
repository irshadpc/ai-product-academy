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

## Cycle 003 — 2026-12-11
- Improvement: repaired the capacity lab's baseline comparison. Snapshot executed settings, reject raw-total comparisons when arrival rate or duration differs (including equal-volume/different-rate cases), disclose changed settings and distinguish successful responses including cache hits from inference completions. Move focus to results and announce comparison changes politely. This is a curriculum/practice improvement: learners can conduct controlled performance experiments rather than confuse workload changes with architectural gains.
- Evidence: reproduced the original misleading comparison in Chromium before editing (healthy baseline versus overload displayed raw deltas). Reconstructed the five relevant source/test files and verified their Git blob hashes against the pinned remote commit. Ran the new offline Playwright regression against actual page/style/script content at 1360x900, 390x844 and 320x740: all three passed, with no page errors or horizontal document overflow in tested states. Covered baseline-before-run, prediction, snapshot fidelity, unequal workloads, equal volume with unequal rates, equal workload fault comparison, focus, announcement markup and timeline. Ran `node test-capacity.cjs`: 208 assertions passed. Executed 28 structural checks from the existing audit function against pinned repository content and the candidate changes; original curriculum, dataset parity, navigation and reproducible homepage pass.
- Limitation: Chromium page content was inlined for an offline test; file navigation was blocked by the test environment. Real hosted asset delivery, Safari/iOS, actual assistive technology, Career Studio browser interactions and Vercel deployment are not verified. No external services or runtime dependencies were introduced; Playwright is optional test tooling. Existing learner data formats are unchanged.
- Process: prior incomplete attempts were reported in chat but not individually recorded in the ledger; this entry is the next verified numbered improvement, not a claim that the previous attempts did not occur. No schedule changes.
- Next: Career Studio storage schema recovery and accessible route focus with executable browser tests; follow with deeper technical exercises under the curriculum mandate.

## Cycle 004 — 2026-12-12
- Improvement: Career Studio no longer tells learners evidence is saved when localStorage rejects a write. The evidence stays in the current session; the status explicitly advises exporting, and a later successful write restores the saved status. Added `node test-career-persistence.cjs` using the actual script and real curriculum data with deterministic DOM/storage mocks.
- Validation: original script failed the expected negative control (false saved confirmation); 12 persistence assertions passed on the candidate, including successful save, blocked storage, retained in-memory draft, unchanged previously stored value, and successful retry. Existing structural wrapper ran in JavaScript with pinned repository files supplied through filesystem mocks: PASS: 28 structural checks. No curriculum, schema, styles or hosting configuration changed. Browser/real quota behavior not tested in this cycle.
- Delivery: Vercel project ai-academy is linked to a different repository; creation/linking of the correct project returned HTTP 400 requiring the Vercel GitHub integration. No unrelated project changed. User action needed to authorize the correct repository; deployment is not confirmed. Hourly automation updated to prioritize actual commits and minimal chat output. Earlier incomplete scheduled attempts count toward the existing 199-slot schedule; no cap reset or extra scheduled runs.
- Next: recover malformed progress without discarding valid records; verify Career Studio in Chromium and resume substantive curriculum expansion.

## Attempt 149 — 2026-12-17 (candidate; delivered count unchanged: 4)
- Mobile shell: fixed two-row bottom navigation, safe-area padding, 44px minimum targets, visible keyboard focus and current-page semantics; all eight destinations retained. Reference homepage reviewed via public search; visual parity not claimed.
- Validation: base template/data parity and candidate source checks executed in connector JavaScript; browser, Node regression suite and theme/contrast verification pending. Draft only; no deployment or delivery credit. Next: run Chromium at 320/390/768/1440 and full regression suite before merge.

## Attempt 192 — 2026-12-19 (draft; delivered count: 4)
- Extended the existing mobile browser gate to cover lesson/lab direct links after reload and reduced-motion animation suppression at all four widths and both themes.
- Executed exact template/data/homepage parity check on prior draft head: PASS. New browser assertions not executed: local Git fetch failed DNS resolution; no remote CI runs on prior head. Draft only, no delivery credit. Next: reconstruct pinned source locally and run full browser and Node suites before merge.

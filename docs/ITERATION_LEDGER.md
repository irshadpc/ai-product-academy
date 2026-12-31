# V4 implementation ledger

Verified success count: **0 / 100**. Count only unique implemented, tested, merged and production-SHA-verified changes. Do not count audit or ledger-only edits.

## V4-001 — Concepts in motion: RAG reranking
- Status: implemented, full CI passed and PR #6 merged; production verification blocked, not counted.
- Issue: RAG lesson explains retrieval but lacks a visual step-by-step ranking/context comparison.
- Changes: five-step interactive sequence using synthetic refund docs, animated rank changes, one-document budget, reranking toggle, citation or abstention, reusable playback state, keyboard controls, reduced-motion handling, home/lesson entry.
- Files: rag-motion.html, rag-motion.css, rag-motion.mjs, rag-motion-ui.mjs, motion-player.mjs, test_rag_motion.mjs, test_rag_motion_browser.py, index.template.html, index.html, README.md, .github/workflows/rag-motion.yml.
- Local evidence: Node unit tests 2/2; syntax check; existing FDE, quota model (19), quota UI fixture checks passed. Source assembly verified; browser tests could not launch because installed chromium wrapper targets a missing executable. CI browser gate passed after pinning Ubuntu 24.04. [Successful run 52958898318](https://github.com/irshadpc/ai-product-academy/actions/runs/52958898318): keyboard, rank order, abstention, playback, live status, reduced motion, mobile widths (320/390/1440), no JS errors; 36 lessons and 12 labs regression passed.
- Base SHA: d851c2beb2bab14eef2e0b692bc721686a9db27d.
- Branch: improvement/v4-001-rag-motion. Tested head: `88d5335c5d69870bbaf69f256d90a7c92511c245`; merged implementation SHA: `2a1e342499e5a275f4b2bc401bdce848b5661939`; [PR #6](https://github.com/irshadpc/ai-product-academy/pull/6).
- Deployment: existing ai-academy-vert-beta.vercel.app belongs to different repository (irshadpc/ai-academy), not verified for this repository. Vercel team has no linked project for this repo. Attempt to create correct Git-linked project rejected HTTP 400: GitHub integration not installed or repository not accessible to Vercel. No CLI available; no unrelated project modified.
- Remaining risks: production deployment and route smoke test not verified; manual assistive technology review not done; demo is fictional and uses no model or external services.

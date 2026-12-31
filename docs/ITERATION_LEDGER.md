# V4 implementation ledger

Verified success count: **0 / 100**. Count only unique implemented, tested, merged and production-SHA-verified changes. Do not count audit or ledger-only edits.

## V4-001 — Concepts in motion: RAG reranking
- Status: implemented on open PR #6; merge and deployment unverified.
- Issue: RAG lesson explains retrieval but lacks a visual step-by-step ranking/context comparison.
- Changes: five-step interactive sequence using synthetic refund docs, animated rank changes, one-document budget, reranking toggle, citation or abstention, reusable playback state, keyboard controls, reduced-motion handling, home/lesson entry.
- Files: rag-motion.html, rag-motion.css, rag-motion.mjs, rag-motion-ui.mjs, motion-player.mjs, test_rag_motion.mjs, test_rag_motion_browser.py, index.template.html, index.html, README.md, .github/workflows/rag-motion.yml.
- Local evidence: Node unit tests 2/2; syntax check; existing FDE, quota model (19), quota UI fixture checks passed. Source assembly verified; browser tests could not launch because installed chromium wrapper targets a missing executable. CI browser gate required.
- Base SHA: d851c2beb2bab14eef2e0b692bc721686a9db27d.
- Branch: improvement/v4-001-rag-motion. Implementation head before this ledger update: `2a5919bcf16147dd49148c4232eba0b55794fac9`; [PR #6](https://github.com/irshadpc/ai-product-academy/pull/6).
- Deployment: existing ai-academy-vert-beta.vercel.app belongs to different repository (irshadpc/ai-academy), not verified for this repository. Do not modify that project.
- Remaining risks: real browser checks and production deployment not verified; demo is fictional and uses no model or external services.

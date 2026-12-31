// Fictional corpus and scores, intentionally deterministic for learning.
export const documents = Object.freeze([
  Object.freeze({id:'A', title:'Return policy', text:'Unopened items may be returned within 30 days.', retrieval:0.88, rerank:0.54}),
  Object.freeze({id:'B', title:'How to request a refund', text:'Submit a refund request from your order history.', retrieval:0.79, rerank:0.31}),
  Object.freeze({id:'C', title:'Refund processing times', text:'Approved refunds typically appear within 5–7 business days.', retrieval:0.72, rerank:0.96})
]);
export const steps = [
  ['Ask', 'The query asks when money arrives, not how to return an item. We search a fictional, authorized document set.'],
  ['Retrieve', 'A first-pass search retrieves candidates A, B and C in that order. Similarity finds related text, not necessarily the best answer.'],
  ['Score', 'A reranker scores each query–document pair for relevance. These scores are illustrative, not calibrated probabilities.'],
  ['Rerank', 'C moves from third to first because it addresses timing. With a one-document context budget, only the top result is supplied.'],
  ['Ground', 'The generator sees the selected excerpt. If it cannot support the answer, abstain or retrieve again rather than inventing a policy.']
];
export function snapshot(step, reranking = true) {
  if (!Number.isInteger(step) || step < 0 || step >= steps.length) throw new RangeError('Unknown step');
  const ranked = step >= 3 && reranking
    ? [...documents].sort((a,b) => b.rerank - a.rerank)
    : [...documents].sort((a,b) => b.retrieval - a.retrieval);
  const evidence = step === 4 ? ranked[0] : null;
  return {ranked:step === 0 ? [] : ranked, evidence, answer: evidence
    ? evidence.id === 'C' ? 'Approved refunds typically appear within 5–7 business days. [C]'
      : 'The retrieved evidence does not establish refund timing. I would retrieve again.'
    : null};
}

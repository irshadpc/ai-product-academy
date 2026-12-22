'use strict';

// Reference implementation for small, aligned classroom matrices, not a tensor kernel.
// Output value width may differ from query and key width.
function attend(q, k, v, { causal = true, scale = true } = {}) {
  function dimensions(matrix) {
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length)
      throw new TypeError('Expected nonempty matrices');
    const width = matrix[0].length;
    if (!matrix.every(row => Array.isArray(row) && row.length === width &&
        Array.from(row).every(Number.isFinite))) throw new TypeError('Expected rectangular finite matrices');
    return width;
  }
  const d = dimensions(q);
  if (dimensions(k) !== d || q.length !== k.length || q.length !== v.length)
    throw new RangeError('Expected aligned Q/K/V rows and equal Q/K widths');
  const valueWidth = dimensions(v);
  return q.map((query, i) => {
    // Null is the display representation of an excluded logit, never a zero score.
    const logits = k.map((key, j) => {
      if (causal && j > i) return null;
      const score = query.reduce((sum, x, m) => sum + x * key[m], 0) / (scale ? Math.sqrt(d) : 1);
      if (!Number.isFinite(score)) throw new RangeError('Dot product overflow');
      return score;
    });
    const max = logits.reduce((max, x) => x === null ? max : Math.max(max, x), -Infinity);
    const exp = logits.map(x => x === null ? 0 : Math.exp(x - max));
    const normalizer = exp.reduce((a, b) => a + b, 0);
    const weights = exp.map(x => x / normalizer);
    const output = Array.from({ length: valueWidth }, (_, m) =>
      v.reduce((sum, value, j) => sum + weights[j] * value[m], 0));
    return { logits, weights, output };
  });
}

function runExample(causal, scale) {
  return attend([[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0]],
    [[0, 0, 1, 0], [1, 1, 0, 0], [2, 2, 2, 0]],
    [[1, 0], [0, 1], [4, 4]], { causal, scale })[1];
}

function wire(doc) {
  const el = id => doc.getElementById(id);
  const fmt = x => x.toFixed(3);
  el('attention-form').addEventListener('submit', event => {
    event.preventDefault();
    const causal = el('causal').checked;
    const prediction = el('prediction').value;
    if (prediction !== 'yes' && prediction !== 'no') {
      el('feedback').textContent = 'Choose a prediction first.';
      return;
    }
    const result = runExample(causal, el('scale').checked);
    result.weights.forEach((p, j) => {
      el('logit-' + j).textContent = result.logits[j] === null ? 'Masked' : fmt(result.logits[j]);
      el('weight-' + j).textContent = fmt(p);
    });
    el('vector').textContent = '[' + result.output.map(fmt).join(', ') + ']';
    el('result').hidden = false;
    const correct = (prediction === 'yes') === (result.weights[2] > 0);
    el('feedback').textContent = (correct ? 'Correct. ' : 'Not quite. ') + (causal ?
      'The causal mask excludes the later token before softmax.' :
      'Without the mask, the later token participates in softmax.');
  });
  ['causal', 'scale', 'prediction'].forEach(id => el(id).addEventListener('change', () => {
    el('result').hidden = true;
    el('feedback').textContent = '';
  }));
}

if (typeof module === 'object' && module.exports) module.exports = { attend, runExample, wire };
else wire(document);

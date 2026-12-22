'use strict';
const assert = require('node:assert/strict');
const { attend, runExample, wire } = require('./attention-lab.js');
let n = 0;
const equal = (a,b) => { assert.deepEqual(a,b); ++n; };
const near = (a,b) => { assert.ok(Math.abs(a-b) < 1e-12, a + ' != ' + b); ++n; };
const throws = (f,t) => { assert.throws(f,t); ++n; };
const masked = runExample(true,true);
equal(masked.logits,[0,1,null]);
near(masked.weights[0],0.2689414213699951);
near(masked.weights[1],0.7310585786300049);
equal(masked.weights[2],0);
equal(masked.output,masked.weights.slice(0,2));
near(runExample(true,false).weights[1],0.8807970779778823);
equal(runExample(false,true).logits,[0,1,2]);
near(runExample(false,true).weights[2],0.6652409557748218);
const q = [[2,0,0,0],[0,2,0,0],[0,0,2,0]];
const k = [[0,0,1,0],[1,1,0,0],[2,2,2,0]];
const v = [[1,0],[0,1],[4,4]], change = [[1,0],[0,1],[500,500]];
equal(attend(q,k,change)[1].output,masked.output);
assert.notDeepEqual(attend(q,k,v,{causal:false})[1].output,
  attend(q,k,change,{causal:false})[1].output); ++n;
equal(attend(q,[...k.slice(0,2),[20,20,20,0]],v).slice(0,2),attend(q,k,v).slice(0,2));
equal(attend(q.slice(0,2),k.slice(0,2),v.slice(0,2)).map(r=>r.output),
  attend(q,k,v).slice(0,2).map(r=>r.output));
for (const row of attend(q,k,v)) near(row.weights.reduce((a,b)=>a+b,0),1);
equal(attend([[1000],[1000]],[[1],[1]],[[1],[2]],{causal:false})[0].weights,[0.5,0.5]);
throws(()=>attend([],[],[]),TypeError);
throws(()=>attend([[1]],[[2],[3]],[[4]]),RangeError);
throws(()=>attend([[Infinity]],[[2]],[[4]]),TypeError);
throws(()=>attend([[1e250]],[[1e250]],[[1]]),RangeError);

// DOM fixture only; not a browser test.
const ids = ['attention-form','prediction','causal','scale','feedback','vector','result',
  'logit-0','logit-1','logit-2','weight-0','weight-1','weight-2'];
const elements = new Map(ids.map(id=>[id,{ addEventListener(name,fn) { this[name]=fn; } }]));
const e = id=>elements.get(id);
wire({getElementById:e});
e('causal').checked = e('scale').checked = true;
e('result').hidden = true;
const submit = ()=>e('attention-form').submit({preventDefault(){}});
submit();
equal(e('result').hidden,true);
e('prediction').value = 'no';
submit();
equal(e('result').hidden,false);
equal(e('weight-2').textContent,'0.000');
equal(e('vector').textContent,'[0.269, 0.731]');
equal(e('logit-2').textContent,'Masked');
equal(e('feedback').textContent.startsWith('Correct.'),true);
e('causal').checked = false;
e('causal').change();
equal(e('result').hidden,true);
equal(e('feedback').textContent,'');
submit();
equal(e('weight-2').textContent,'0.665');
equal(e('feedback').textContent.startsWith('Not quite.'),true);
console.log('PASS: '+n+' attention assertions');

import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mountQuotaLab} from './quota-lab-ui.mjs';
const html=fs.readFileSync(new URL('./quota-lab.html',import.meta.url),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),'missing anchor '+id);
for(const [,id] of html.matchAll(/\bfor="([^"]+)"/g))assert.ok(ids.includes(id),'missing labelled input '+id);
class Node {
  constructor(){this.value='';this.checked=false;this.textContent='';this.listeners={};this.children=[];}
  append(node){this.children.push(node);}
  replaceChildren(){this.children=[];}
  addEventListener(name,fn){this.listeners[name]=fn;}
  click(){assert.ok(this.listeners.click);this.listeners.click();}
}
const nodes=new Map(ids.map(id=>[id,new Node()]));
const doc={getElementById(id){assert.ok(nodes.has(id),'missing '+id);return nodes.get(id);},createElement(){return new Node();}};
const g=id=>nodes.get(id);
for(const [id,v] of Object.entries({'request-id':'r1',reserved:'70',actual:'40',minutes:'300','reset-id':'reset1',total:'40000',mismatch:'20'}))g(id).value=v;
const app=mountQuotaLab(doc);
assert.equal(g('short-used').textContent,'0 / 100');
g('reserve').click();assert.equal(g('short-used').textContent,'70 / 100');
g('reserve').click();assert.equal(g('short-used').textContent,'70 / 100');assert.match(g('notice').textContent,/Replayed/);
g('settle').click();assert.equal(g('short-used').textContent,'40 / 100');assert.equal(g('requests').children[0].children[5].textContent,'SETTLED');
g('next-id').click();assert.equal(g('request-id').value,'r2');
g('reserved').value='61';g('reserve').click();assert.match(g('notice').textContent,/five-hour/);
g('reset').click();assert.match(g('notice').textContent,/authorization/);
g('authorized').checked=true;g('reset').click();assert.equal(g('short-used').textContent,'0 / 100');assert.equal(g('week-used').textContent,'40 / 300');
g('reset').click();assert.match(g('notice').textContent,/Replayed/);
g('advance').click();assert.match(g('clock').textContent,/Minute 300/);
g('race').click();assert.match(g('race-result').textContent,/110 \/ 100/);
g('calculate').click();assert.match(g('accuracy-result').textContent,/Meets/);g('mismatch').value='21';g('calculate').click();assert.match(g('accuracy-result').textContent,/Misses/);
g('reserved').value='';g('reserve').click();assert.match(g('notice').textContent,/whole/);
g('restart').click();assert.equal(app.snapshot().weekly,0);assert.equal(g('week-bar').value,0);assert.equal(g('authorized').checked,false);
console.log('PASS: IDs, anchors, labels and all interactive controls with a DOM fixture; not a browser layout test');

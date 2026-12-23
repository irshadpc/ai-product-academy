import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(path.join(root,'production-case-studies.html'),'utf8');
const matches=[...html.matchAll(/<article class="card study" id="([^"]+)" data-category="([^"]+)">([\s\S]*?)<\/article>/g)];
assert.equal(matches.length,12);
assert.equal(new Set(matches.map(m=>m[1])).size,12);
for(const [,id,,body] of matches){
  assert.match(body,/<a class="source" href="https:\/\//);
  for(const heading of ['How it works','Worked transfer example','Where it breaks','Build challenge','Acceptance evidence'])assert.ok(body.includes(heading),id+': '+heading);
  assert.match(body,/<details><summary>Interview check:/);
  assert.ok(body.includes('data-complete="'+id+'"'));
}
assert.equal((html.match(/<li><a href=/g)||[]).length,27);
assert.ok(html.includes('cognition.com/blog/dont-build-multi-agents'));
for(const file of ['index.html','index.template.html','career.html'])assert.ok(fs.readFileSync(path.join(root,file),'utf8').includes('href="./production-case-studies.html"'),file);
const stores=new Map();
function element(extra={}){return {...extra,listeners:{},addEventListener(name,fn){this.listeners[name]=fn;}};}
function mount(blocked=false){
  const boxes=matches.map(m=>element({dataset:{complete:m[1]},checked:false}));
  const studies=matches.map(m=>element({id:m[1],dataset:{category:m[2].replace(/&amp;/g,'&')},textContent:m[3].replace(/<[^>]+>/g,' '),hidden:false}));
  const links=matches.map(m=>element({dataset:{case:m[1]},hidden:false}));
  const byId=Object.fromEntries(['progress','progress-text','search','category','match-count','empty'].map(id=>[id,element({value:'',hidden:false,textContent:''})]));
  const document={querySelectorAll(query){return {'[data-complete]':boxes,'.study':studies,'[data-case]':links}[query];},getElementById(id){return byId[id];}};
  const localStorage={getItem(key){if(blocked)throw Error('denied');return stores.get(key)||null;},setItem(key,val){if(blocked)throw Error('denied');stores.set(key,val);}};
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInNewContext(script,{document,localStorage});
  return {boxes,studies,links,byId};
}
let app=mount();
const set=(name,value,event)=>{app.byId[name].value=value;app.byId[name].listeners[event]();};
set('search','Notion','input');
assert.deepEqual(app.studies.filter(x=>!x.hidden).map(x=>x.id),['notion']);
assert.equal(app.links.filter(x=>!x.hidden).length,1);
set('search','no match 987654','input');assert.equal(app.byId.empty.hidden,false);
set('search','','input');set('category','Safety & evaluation','change');
assert.equal(app.studies.filter(x=>!x.hidden).length,3);
set('category','','change');
const meta=app.boxes.find(x=>x.dataset.complete==='meta');
meta.checked=true;meta.listeners.change();assert.equal(app.byId.progress.value,1);
app=mount();assert.equal(app.boxes.find(x=>x.dataset.complete==='meta').checked,true);
assert.equal(app.byId['progress-text'].textContent,'1 of 12 challenges completed');
app=mount(true);const first=app.boxes[0];first.checked=true;first.listeners.change();assert.equal(app.byId.progress.value,1);
console.log('PASS: 12 complete cases, 27 resources, source links, three navigation links, search/category/empty state, progress persistence and storage-denied fallback (DOM fixture, not browser)');

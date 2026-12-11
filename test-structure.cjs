'use strict';
function audit(f){
 const checks=[];const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label)};
 const data=f["data.js"];const get=(name)=>JSON.parse(data.match(new RegExp("(?:^|\\n)const "+name+"=(.*);(?:\\n|$)"))[1]);
 const stages=get("STAGES"),labs=get("LABS"),gold=get("GOLD"),career=JSON.parse(f["career-data.js"].trim().slice("window.CAREER_DATA=".length,-1));
 check(stages.length>=12,"12 stages minimum");check(stages.reduce((n,s)=>n+s[5].length,0)>=36,"36 lessons minimum");check(labs.length>=12,"12 labs minimum");check(gold.length>=50,"50 embedded golden cases minimum");check(JSON.stringify(gold)===JSON.stringify(JSON.parse(f["golden-dataset.json"])),"golden dataset parity");check(new Set(gold.map(x=>x.id)).size===gold.length,"unique golden IDs");check(f["index.template.html"].replace("/*__DATA__*/",data)===f["index.html"],"reproducible homepage");
 check(career.roles.length>=6,"career roles retained");check(career.skills.length>=16,"career skills retained");check(career.incidents.length>=6,"incident exercises retained");check(career.roles.every(r=>r[3].every(id=>career.skills.some(s=>s[0]===id))),"role skill references");
 for(const p of ["career.html","capacity-lab.html"]){for(const m of f[p].matchAll(/(?:href|src)="\.\/([^"#]+)(?:#[^"]*)?"/g))check(typeof f[m[1]]==="string",p+" local target "+m[1]);}
 check(f["index.html"].includes('href="./career.html"'),"homepage career link");check(f["career.html"].includes('href="./capacity-lab.html"'),"career lab link");return checks;
}
const fs=require('node:fs');
const path=require('node:path');
const files={};
for(const p of ["data.js","index.template.html","index.html","career-data.js","golden-dataset.json","career.html","capacity-lab.html","career.js","career.css","capacity-engine.js","capacity-ui.js","inference-deep-dive.html"]) files[p]=fs.readFileSync(path.join(__dirname,p),'utf8');
for(const p of ['career.html','capacity-lab.html']) for(const m of files[p].matchAll(/(?:href|src)="\.\/([^"#]+)(?:#[^"]*)?"/g)) if(!Object.hasOwn(files,m[1])) files[m[1]]=fs.readFileSync(path.join(__dirname,m[1]),'utf8');
const checks=audit(files); console.log('PASS: '+checks.length+' structural checks');

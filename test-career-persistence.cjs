'use strict';
// Exercises the actual Career Studio script with a deterministic DOM/storage fixture.
// No browser, filesystem writes or external services are required.
const fs=require('node:fs');
const path=require('node:path');
function testCareer(source,dataSource){
 const check=(ok,msg)=>{if(!ok)throw Error(msg);passed++};let passed=0;
 function fixture(){
  const data=JSON.parse(dataSource.trim().slice("window.CAREER_DATA=".length,-1));
  const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,{innerHTML:"",textContent:"",value:""});return elements.get(id)}};
  let raw=null,blocked=false;const localStorage={getItem(){return raw},setItem(key,value){if(blocked)throw Error("Simulated storage quota");raw=value}};
  const location={hash:"#skill/python"};const window={CAREER_DATA:data,addEventListener(){},scrollTo(){}};
  const app=new Function("window","document","localStorage","location",source+"\nreturn {recordEvidence,save,render,readRoute,getState:()=>state};")(window,document,localStorage,location);
  return {app,document,block(v){blocked=v},stored(){return raw}};
 }
 const a=fixture(),el=id=>a.document.getElementById(id);
 check(el("main").innerHTML.includes("Python &amp; software engineering"),"real skill route renders");
 el("evidence").value="first valid evidence";a.app.recordEvidence();
 check(el("saved").textContent==="Saved","successful evidence status");
 check(JSON.parse(a.stored()).evidence.python==="first valid evidence","durable value");
 a.block(true);el("evidence").value="session draft";a.app.recordEvidence();
 check(el("saved").textContent==="Session only — export your record","failed evidence status");
 check(el("storage").textContent===el("saved").textContent,"global status agrees");
 check(a.app.getState().evidence.python==="session draft","draft retained in session");
 check(JSON.parse(a.stored()).evidence.python==="first valid evidence","existing stored evidence untouched");
 a.block(false);a.app.recordEvidence();
 check(el("saved").textContent==="Saved","successful retry");
 check(el("storage").textContent==="Saved in this browser","global status recovers");
 check(JSON.parse(a.stored()).evidence.python==="session draft","retry persists draft");
 check(a.app.save()===true,"save reports success");
 a.block(true);check(a.app.save()===false,"save reports failure");
 return passed;
}
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
console.log('PASS: '+testCareer(read('career.js'),read('career-data.js'))+' Career Studio persistence assertions');

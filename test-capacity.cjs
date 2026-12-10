'use strict';
const {simulate,DEFAULTS}=require('./capacity-engine.js');
function runTests(simulate,defaults){
 let passed=0;
 function check(ok,label){if(!ok)throw new Error(label);passed++}
 function run(extra={}){return simulate({...defaults,...extra})}
 let a=run({arrival:10,workers:2,perWorker:10,cache:0,faultDuration:0});check(a.completed===600&&a.pending===0&&a.dropped===0&&a.p95===1,"steady");
 let b=run({arrival:30,workers:1,perWorker:10,cache:0,queueLimit:20,faultDuration:0});check(b.pending===20&&b.dropped===1180&&b.completed===600,"overload");
 let c=run({arrival:10,workers:1,perWorker:10,cache:0,queueLimit:100,faultStart:0,faultDuration:5,faultCapacity:0,seconds:10});check(c.completed===50&&c.pending===50&&c.p95===6,"outage and FIFO");
 let d=run({arrival:11,cache:33,seconds:60,faultDuration:0});check(d.cached===217,"fractional cache");
 let e=run({arrival:10,workers:1,perWorker:10,cache:0,queueLimit:0,faultStart:0,faultDuration:60,faultCapacity:0});check(e.completed===0&&e.pending===0&&e.dropped===600&&e.p95===null,"zero service");
 let f=run();check(f.series.filter(s=>s.fault).length===15,"fault boundaries");
 check(JSON.stringify(run())===JSON.stringify(run()),"determinism");
 for(let i=0;i<100;i++){let x=run({arrival:1+i,workers:1+i%12,cache:i%91,queueLimit:i*5,faultDuration:i%61,faultCapacity:i%101});check(x.offered===x.cached+x.completed+x.dropped+x.pending,"conservation "+i);check(x.series.every(s=>s.backlog>=0&&s.backlog<=i*5),"queue limit "+i);}
 let rejected=false;try{run({workers:0})}catch(e){rejected=e instanceof RangeError}check(rejected,"invalid input");
 return passed;
}
console.log('PASS: '+runTests(simulate,DEFAULTS)+' assertions');

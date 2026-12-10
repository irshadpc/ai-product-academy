'use strict';
function simulate(config) {
 const limits={arrival:[1,150],workers:[1,12],perWorker:[1,25],cache:[0,90],queueLimit:[0,5000],seconds:[10,120],faultStart:[0,120],faultDuration:[0,120],faultCapacity:[0,100]};
 for(const [k,[lo,hi]] of Object.entries(limits))if(!Number.isInteger(config[k])||config[k]<lo||config[k]>hi)throw new RangeError("Invalid "+k);
 let q=[],depth=0,offered=0,cached=0,completed=0,dropped=0,peak=0,remainder=0,latencies={},series=[];
 for(let t=0;t<config.seconds;t++){
  offered+=config.arrival;
  remainder+=config.arrival*config.cache;
  const hit=Math.floor(remainder/100);remainder%=100;
  cached+=hit;
  const fresh=config.arrival-hit;
  const fault=t>=config.faultStart&&t<config.faultStart+config.faultDuration;
  let cap=Math.floor(config.workers*config.perWorker*(fault?config.faultCapacity/100:1));
  // Capacity available during this tick plus permitted waiting backlog.
  const admitted=Math.min(fresh,Math.max(0,cap+config.queueLimit-depth));
  dropped+=fresh-admitted;
  if(admitted){q.push({time:t,n:admitted});depth+=admitted;}
  let served=0;
  while(cap>0&&q.length){
   const front=q[0],n=Math.min(cap,front.n),lat=t-front.time+1;
   latencies[lat]=(latencies[lat]||0)+n;
   front.n-=n;depth-=n;cap-=n;completed+=n;served+=n;
   if(!front.n)q.shift();
  }
  peak=Math.max(peak,depth);
  series.push({second:t+1,backlog:depth,served,cacheHits:hit,dropped,fault});
 }
 let p95=null,target=Math.ceil(completed*.95),seen=0;
 for(const k of Object.keys(latencies).map(Number).sort((a,b)=>a-b)){seen+=latencies[k];if(seen>=target){p95=k;break;}}
 return {offered,cached,completed,dropped,pending:depth,peak,p95,series};
}
const DEFAULTS={"arrival":30,"workers":4,"perWorker":10,"cache":20,"queueLimit":300,"seconds":60,"faultStart":20,"faultDuration":15,"faultCapacity":25};
if(typeof module==='object'&&module.exports)module.exports={simulate,DEFAULTS};

'use strict';
const $=id=>document.getElementById(id);
const fields=[['arrival','Incoming requests / second',1,150],['workers','Inference workers',1,12],['perWorker','Requests / worker / second',1,25],['cache','Eligible cache hit rate (%)',0,90],['queueLimit','Maximum waiting requests',0,5000],['seconds','Experiment duration (s)',10,120],['faultStart','Fault starts (s, zero-based)',0,120],['faultDuration','Fault duration (s)',0,120],['faultCapacity','Capacity during fault (%)',0,100]];
let previous=null,latest=null,previousConfig=null,latestConfig=null;
$('fields').innerHTML=fields.map(([k,t,min,max])=>'<div><label for="'+k+'">'+t+'</label><input required id="'+k+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+DEFAULTS[k]+'"></div>').join('');
const presets={healthy:{arrival:30,workers:4,cache:20,faultDuration:0},outage:{faultCapacity:0},overload:{arrival:90,cache:0,faultDuration:0},repair:{cache:50,queueLimit:120,faultCapacity:50}};
document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>{const v={...DEFAULTS,...presets[b.dataset.preset]};for(const [k] of fields)$(k).value=v[k];$('prediction').value='';$('error').textContent='Preset loaded. Predict, then run.';}));
function renderComparison(){
 if(!previous||!latest){$('compare').textContent='';return}
 const different=fields.filter(([k])=>previousConfig[k]!==latestConfig[k]);
 const workload=different.filter(([k])=>k==='arrival'||k==='seconds');
 const describe=items=>items.map(([k,label])=>label+' ('+previousConfig[k]+' → '+latestConfig[k]+')').join('; ');
 if(workload.length){
  $('compare').textContent='Comparison unavailable: '+describe(workload)+'. Match the arrival rate and duration before comparing raw totals. Equal total requests alone do not imply equal load.';
  return;
 }
 $('compare').textContent='Baseline comparison — Current minus saved baseline: pending '+(latest.pending-previous.pending)+', rejected '+(latest.dropped-previous.dropped)+', successful responses (including cache hits) '+((latest.cached+latest.completed)-(previous.cached+previous.completed))+', inference completions '+(latest.completed-previous.completed)+'. '+(different.length?'Changed settings: '+describe(different)+'. Change one factor at a time to isolate its effect.':'No settings changed.');
}
$('baseline').addEventListener('click',()=>{if(!latest){$('error').textContent='Run an experiment first.';return}previous=latest;previousConfig={...latestConfig};$('error').textContent='Current result saved as baseline for this page session.';renderComparison()});
$('controls').addEventListener('submit',event=>{
 event.preventDefault();
 try{
  const c=Object.fromEntries(fields.map(([k])=>[k,$(k).valueAsNumber]));const r=simulate(c);latest=r;latestConfig={...c};
  $('results').hidden=false;
  const items=[['Offered',r.offered],['Cache hits',r.cached],['Inference completed',r.completed],['Rejected',r.dropped],['Still pending',r.pending],['Peak backlog',r.peak],['Completed-only p95',r.p95===null?'N/A':r.p95+' s']];
  $('metrics').innerHTML=items.map(([k,v])=>'<div class="metric"><small>'+k+'</small><b>'+v+'</b></div>').join('');
  $('explain').textContent='Conservation check: '+r.offered+' = '+r.cached+' cached + '+r.completed+' completed + '+r.dropped+' rejected + '+r.pending+' pending. '+(r.dropped?'Load shedding occurred; inspect rejection and pending counts before interpreting latency.':r.pending?'The system has not drained its backlog.':'No requests remain queued at the end of the run.');
  const p=$('prediction').valueAsNumber;$('predResult').textContent=Number.isFinite(p)?'Your prediction: '+p+'; observed: '+r.pending+'; absolute error: '+Math.abs(p-r.pending)+'.':'No prediction entered.';
  const x=t=>30+540*t/c.seconds,y=d=>175-145*d/Math.max(1,r.peak);
  const start=Math.min(c.seconds,c.faultStart),end=Math.min(c.seconds,c.faultStart+c.faultDuration);
  $('chart').innerHTML='<rect x="'+x(start)+'" y="20" width="'+Math.max(0,x(end)-x(start))+'" height="155" fill="#d9b989" opacity=".35"/><path d="M30 20V175H570" fill="none" stroke="currentColor" opacity=".5"/><polyline points="30,175 '+r.series.map(s=>x(s.second)+','+y(s.backlog)).join(' ')+'" fill="none" stroke="#315f54" stroke-width="3"/><text x="34" y="16" fill="currentColor" font-size="11">Peak scale: '+r.peak+' requests</text><text x="30" y="193" fill="currentColor" font-size="11">0 s</text><text x="540" y="193" fill="currentColor" font-size="11">'+c.seconds+' s</text>';
  $('timeline').innerHTML=r.series.map(s=>'<tr><th scope="row">'+s.second+'</th><td>'+s.backlog+'</td><td>'+s.served+'</td><td>'+s.cacheHits+'</td><td>'+s.dropped+'</td></tr>').join('');
  $('error').textContent='Experiment complete.';renderComparison();$('result-title').focus({preventScroll:true});$('result-title').scrollIntoView({block:'nearest'});
 }catch(e){$('error').textContent='Invalid experiment configuration. Check the allowed ranges.';}
});
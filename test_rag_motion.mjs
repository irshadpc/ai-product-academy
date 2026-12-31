import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlayer} from './motion-player.mjs';
import {snapshot, steps, documents} from './rag-motion.mjs';
test('initial candidate order, reranked order, ground versus abstain',()=>{
  assert.deepEqual(snapshot(0).ranked,[]);
  assert.deepEqual(snapshot(2).ranked.map(d=>d.id),['A','B','C']);
  assert.deepEqual(snapshot(3).ranked.map(d=>d.id),['C','A','B']);
  assert.equal(snapshot(4).evidence.id,'C');
  assert.match(snapshot(4).answer,/\[C\]/);
  assert.equal(snapshot(4,false).evidence.id,'A');
  assert.match(snapshot(4,false).answer,/does not establish/);
  assert.deepEqual(documents.map(d=>d.id),['A','B','C']);
  assert.throws(()=>snapshot(5),RangeError);
});
test('playback uses one timer, pause/seek cancel, stops at last and replays',()=>{
  const timers=new Map(); let id=0; const frames=[];
  const player=createPlayer(steps.length,{render:s=>frames.push(s),schedule:fn=>{timers.set(++id,fn);return id;},cancel:key=>timers.delete(key)});
  const tick=()=>{const [key,fn]=timers.entries().next().value;timers.delete(key);fn();};
  assert.equal(timers.size,0); player.toggle(); assert.equal(timers.size,1);
  tick(); assert.equal(player.state().step,1);
  player.toggle();assert.equal(timers.size,0);
  player.toggle();player.seek(3);assert.equal(timers.size,0);
  player.toggle();tick();assert.deepEqual(player.state(),{step:4,playing:false,last:true});assert.equal(timers.size,0);
  player.toggle();assert.equal(player.state().step,0);assert.equal(timers.size,1);
  player.destroy();assert.equal(timers.size,0);
  player.seek(-5);assert.equal(player.state().step,0);player.seek(99);assert.equal(player.state().step,4);
  assert.ok(frames.length>5);
});

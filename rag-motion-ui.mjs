import {createPlayer} from './motion-player.mjs';
import {snapshot, steps} from './rag-motion.mjs';
const $ = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const cards = new Map();
function card(doc) {
  if (cards.has(doc.id)) return cards.get(doc.id);
  const li = document.createElement('li'); li.className = 'document'; li.dataset.id = doc.id;
  const id = document.createElement('span'); id.className = 'id'; id.textContent = doc.id;
  const content = document.createElement('div');
  const title = document.createElement('strong'); title.textContent = doc.title;
  const excerpt = document.createElement('p'); excerpt.textContent = doc.text;
  const score = document.createElement('span'); score.className = 'score';
  content.append(title, excerpt); li.append(id, content, score); cards.set(doc.id, li); return li;
}
function render({step, playing, last}) {
  const rerank = $('rerank').checked, data = snapshot(step, rerank);
  $('counter').textContent = `Step ${step+1} of ${steps.length}`;
  $('stage-title').textContent = steps[step][0];
  $('stage-description').textContent = step === 3 && !rerank
    ? 'Reranking is disabled. The original retrieval order stays A, B, C; only A will fit in the context.'
    : step === 2 && !rerank ? 'Without a reranker, we retain the first-pass similarity scores. These scores are fictional, not calibrated probabilities.' : steps[step][1];
  document.querySelectorAll('[data-step]').forEach(button => {
    if (+button.dataset.step === step) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  const list = $('documents');
  const before = new Map([...list.children].map(el => [el.dataset.id, el.getBoundingClientRect().top]));
  if (!data.ranked.length) list.replaceChildren();
  for (const [index,doc] of data.ranked.entries()) {
    const el = card(doc); el.getAnimations().forEach(a => a.cancel());
    el.classList.toggle('best', step >= 3 && index === 0);
    el.querySelector('.score').textContent = step >= 2 && rerank
      ? `Relevance ${doc.rerank.toFixed(2)}` : `Retrieval ${doc.retrieval.toFixed(2)}`;
    list.append(el);
  }
  if (!reducedMotion.matches) for (const el of list.children) {
    const old = before.get(el.dataset.id);
    if (old !== undefined) {
      const delta = old - el.getBoundingClientRect().top;
      if (delta) el.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:450,easing:'ease-out'});
    }
  }
  $('evidence').hidden = !data.evidence;
  $('selected').textContent = data.evidence ? `[${data.evidence.id}] ${data.evidence.text}` : '';
  $('answer').textContent = data.answer || '';
  $('prev').disabled = step === 0; $('next').disabled = last;
  $('play').textContent = playing ? 'Pause' : last ? 'Replay' : 'Play';
  $('announcement').textContent = `Step ${step+1}: ${$('stage-description').textContent}${data.answer ? ' '+data.answer : ''}`;
}
const player = createPlayer(steps.length,{render});
$('prev').onclick = () => player.seek(player.state().step - 1);
$('next').onclick = () => player.seek(player.state().step + 1);
$('play').onclick = () => player.toggle();
$('reset').onclick = () => player.seek(0);
$('rerank').onchange = () => player.seek(player.state().step);
$('steps').addEventListener('click',e => { const button=e.target.closest('[data-step]'); if(button) player.seek(+button.dataset.step); });
reducedMotion.addEventListener('change', () => { for (const el of cards.values()) el.getAnimations().forEach(a=>a.cancel()); });
document.addEventListener('visibilitychange',()=>{if(document.hidden) player.pause();});
window.addEventListener('pagehide',()=>player.pause());

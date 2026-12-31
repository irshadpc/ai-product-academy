// Reusable, deterministic sequence player. No autoplay; no DOM or model dependency.
export function createPlayer(length, {render, interval = 2200, schedule = setTimeout, cancel = clearTimeout} = {}) {
  if (!Number.isInteger(length) || length < 1 || typeof render !== 'function') throw new TypeError('Expected a nonempty sequence and render callback');
  let step = 0, playing = false, timer = null;
  const state = () => ({step, playing, last: step === length - 1});
  const publish = () => render(state());
  const clear = () => { if (timer !== null) cancel(timer); timer = null; };
  const pause = () => { clear(); playing = false; };
  const seek = value => {
    if (!Number.isInteger(value)) return;
    pause(); step = Math.max(0, Math.min(length - 1, value)); publish();
  };
  const tick = () => {
    timer = null;
    if (!playing) return;
    step++;
    if (step === length - 1) pause();
    publish();
    if (playing) timer = schedule(tick, interval);
  };
  const toggle = () => {
    if (playing) { pause(); publish(); return; }
    if (step === length - 1) step = 0;
    if (length > 1) { playing = true; timer = schedule(tick, interval); }
    publish();
  };
  publish();
  return {state, seek, toggle, pause: () => { pause(); publish(); }, destroy: pause};
}

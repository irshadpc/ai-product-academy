import {QuotaLedger, decisionAccuracy, raceExample} from './quota-lab.mjs';

export function mountQuotaLab(doc = document) {
  let ledger = new QuotaLedger(), sequence = 1, resetSequence = 1;
  const byId = id => doc.getElementById(id);
  const text = (id, value) => { byId(id).textContent = String(value); };
  const value = id => byId(id).value.trim();
  function integer(id) {
    const v = value(id);
    if (!v || !/^[0-9]+$/.test(v)) throw new Error('Enter a whole, non-negative number for ' + id);
    return Number(v);
  }
  function table(id, rows, columns, empty) {
    const body = byId(id);
    body.replaceChildren();
    if (!rows.length) {
      const tr = doc.createElement('tr'), td = doc.createElement('td');
      td.colSpan = columns; td.textContent = empty; tr.append(td); body.append(tr); return;
    }
    for (const row of rows) {
      const tr = doc.createElement('tr');
      for (const cell of row) { const td = doc.createElement('td'); td.textContent = String(cell); tr.append(td); }
      body.append(tr);
    }
  }
  function render() {
    const s = ledger.snapshot();
    text('clock', 'Minute ' + s.now + ' · epoch ' + s.epoch);
    text('short-used', s.short + ' / ' + s.limits.short);
    text('week-used', s.weekly + ' / ' + s.limits.weekly);
    text('short-left', s.shortRemaining + ' remaining');
    text('week-left', s.weeklyRemaining + ' remaining');
    byId('short-bar').value = s.short; byId('week-bar').value = s.weekly;
    table('requests', s.requests.slice(-30).reverse().map(r => [r.id, r.at, r.epoch, r.reserved,
      r.actual === null ? '—' : r.actual, !r.accepted ? r.decision.code : r.actual === null ? 'PENDING' : 'SETTLED']), 6, 'No requests yet.');
    table('events', s.events.slice(-20).reverse().map(e => [e.minute,e.action,e.id,e.code,e.replay?'Yes':'No']),5,'No decisions yet.');
  }
  const descriptions = {
    RESERVED:'Reservation accepted.', WEEKLY_LIMIT:'Denied: not enough weekly credits.', SHORT_LIMIT:'Denied: not enough five-hour credits.',
    SETTLED:'Settlement recorded.', ID_CONFLICT:'Denied: request ID reused with different intent.', SETTLEMENT_CONFLICT:'Denied: conflicting settled amount.',
    EXCEEDS_RESERVATION:'Denied: actual usage exceeds the reserved maximum.', NOT_RESERVED:'Denied: no accepted reservation.',
    UNAUTHORIZED:'Denied: reset authorization missing.', SHORT_RESET:'Short-window reset accepted; weekly credits unchanged.',
    RESET_COOLDOWN:'Denied: short reset is on a 24-hour cooldown.', CLOCK_ADVANCED:'Clock advanced; expired window entries no longer count.'
  };
  function run(fn) {
    try {
      const r = fn(); text('notice', (descriptions[r.code] || r.code) + (r.replay ? ' Replayed recorded decision; no additional effect.' : ''));
    } catch (error) { text('notice', error.message); }
    render();
  }
  const on = (id, handler) => byId(id).addEventListener('click', handler);
  on('reserve', () => run(() => ledger.reserve(value('request-id'), integer('reserved'))));
  on('settle', () => run(() => ledger.settle(value('request-id'), integer('actual'))));
  on('next-id', () => { do sequence++; while (ledger.requests.has('r' + sequence)); byId('request-id').value = 'r' + sequence; });
  on('advance', () => run(() => ledger.advance(integer('minutes'))));
  on('reset', () => run(() => ledger.resetShort(value('reset-id'), byId('authorized').checked)));
  on('restart', () => {
    ledger = new QuotaLedger(); sequence = 1; resetSequence++;
    byId('request-id').value = 'r1'; byId('reset-id').value = 'reset'+resetSequence;
    byId('authorized').checked = false; text('notice','Simulation restarted.'); render();
  });
  on('race', () => { const r = raceExample(); text('race-result',
    'Naïve read-then-write: '+r.naiveTotal+' / 100 used (overspends). Serialized check-and-reserve: '+r.atomicTotal+' / 100 used; second request '+r.second+'.'); });
  on('calculate', () => {
    try {
      const r = decisionAccuracy(integer('total'), integer('mismatch'));
      text('accuracy-result', r.accuracy.toFixed(5)+'% agreement · maximum '+r.allowed+' mismatches · '+(r.meetsTarget?'Meets':'Misses')+' 99.95% target.');
    } catch(error) { text('accuracy-result', error.message); }
  });
  render();
  return {snapshot: () => ledger.snapshot()};
}
if (typeof document !== 'undefined') mountQuotaLab();

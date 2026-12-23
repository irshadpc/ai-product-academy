// Educational reference model: one tenant, integer usage units, serialized operations.
// This is deliberately not a production rate limiter or a real vendor's policy.
export const SHORT = 300; // minutes
export const WEEK = 7 * 24 * 60;
export const RESET_COOLDOWN = 24 * 60;

function positiveInt(value, label, allowZero = false) {
  if (!Number.isSafeInteger(value) || value < (allowZero ? 0 : 1)) {
    throw new RangeError(label + ' must be a safe ' + (allowZero ? 'non-negative' : 'positive') + ' integer');
  }
}
function validId(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    throw new TypeError('Use an operation ID of 1–64 letters, digits, underscores or hyphens');
  }
}
const result = (ok, code, replay = false) => ({ok, code, replay});

export class QuotaLedger {
  constructor({shortLimit = 100, weeklyLimit = 300} = {}) {
    positiveInt(shortLimit, 'short limit');
    positiveInt(weeklyLimit, 'weekly limit');
    this.shortLimit = shortLimit;
    this.weeklyLimit = weeklyLimit;
    this.now = 0;
    this.epoch = 0;
    this.lastReset = null;
    this.requests = new Map();
    this.resets = new Map();
    this.events = [];
  }
  usage() {
    let short = 0, weekly = 0;
    for (const r of this.requests.values()) {
      if (!r.accepted) continue;
      const units = r.actual === null ? r.reserved : r.actual;
      if (r.at > this.now - WEEK && r.at <= this.now) weekly += units;
      if (r.at > this.now - SHORT && r.at <= this.now && r.epoch === this.epoch) short += units;
    }
    return {short, weekly, shortRemaining: this.shortLimit - short, weeklyRemaining: this.weeklyLimit - weekly};
  }
  record(action, id, response) {
    this.events.push({minute: this.now, action, id, ...response});
    return response;
  }
  reserve(id, units) {
    validId(id); positiveInt(units, 'reserved units');
    const existing = this.requests.get(id);
    if (existing) {
      return this.record('reserve', id, existing.reserved !== units
        ? result(false, 'ID_CONFLICT') : {...existing.decision, replay: true});
    }
    const u = this.usage();
    const code = units > u.weeklyRemaining ? 'WEEKLY_LIMIT' : units > u.shortRemaining ? 'SHORT_LIMIT' : 'RESERVED';
    const decision = result(code === 'RESERVED', code);
    this.requests.set(id, {id, at: this.now, epoch: this.epoch, reserved: units, actual: null, accepted: decision.ok, decision});
    return this.record('reserve', id, decision);
  }
  settle(id, actual) {
    validId(id); positiveInt(actual, 'actual units', true);
    const r = this.requests.get(id);
    if (!r || !r.accepted) return this.record('settle', id, result(false, 'NOT_RESERVED'));
    if (r.actual !== null) return this.record('settle', id, r.actual === actual
      ? result(true, 'SETTLED', true) : result(false, 'SETTLEMENT_CONFLICT'));
    if (actual > r.reserved) return this.record('settle', id, result(false, 'EXCEEDS_RESERVATION'));
    r.actual = actual;
    return this.record('settle', id, result(true, 'SETTLED'));
  }
  resetShort(id, authorized) {
    validId(id);
    // The caller in production must authenticate and authorize at the server boundary.
    if (authorized !== true) return this.record('reset', id, result(false, 'UNAUTHORIZED'));
    const existing = this.resets.get(id);
    if (existing) return this.record('reset', id, {...existing, replay: true});
    if (this.lastReset !== null && this.now - this.lastReset < RESET_COOLDOWN) {
      const decision = result(false, 'RESET_COOLDOWN');
      this.resets.set(id, decision);
      return this.record('reset', id, decision);
    }
    this.epoch++;
    this.lastReset = this.now;
    const decision = result(true, 'SHORT_RESET');
    this.resets.set(id, decision);
    return this.record('reset', id, decision);
  }
  advance(minutes) {
    positiveInt(minutes, 'advance minutes');
    if (!Number.isSafeInteger(this.now + minutes)) throw new RangeError('clock overflow');
    this.now += minutes;
    return this.record('advance', '-', result(true, 'CLOCK_ADVANCED'));
  }
  snapshot() {
    return {
      now: this.now, epoch: this.epoch, limits: {short: this.shortLimit, weekly: this.weeklyLimit},
      ...this.usage(),
      requests: Array.from(this.requests.values(), r => ({...r, decision: {...r.decision}})),
      events: this.events.map(e => ({...e}))
    };
  }
}

export function decisionAccuracy(total, mismatches) {
  positiveInt(total, 'evaluated decisions');
  positiveInt(mismatches, 'mismatches', true);
  if (mismatches > total) throw new RangeError('mismatches cannot exceed decisions');
  const allowed = Math.floor(total / 2000); // 0.05%, integer count; avoids rounding percentage
  return {accuracy: 100 * (total - mismatches) / total, allowed, meetsTarget: mismatches <= allowed};
}

export function raceExample() {
  const q = new QuotaLedger();
  q.reserve('prior', 70);
  // Two non-atomic readers both observe the same remaining capacity before either writes.
  const remaining = q.usage().shortRemaining;
  const naiveAdmits = [20, 20].filter(x => x <= remaining).length;
  const first = q.reserve('a', 20), second = q.reserve('b', 20);
  return {remaining, naiveAdmits, naiveTotal: 70 + naiveAdmits * 20,
    first: first.code, second: second.code, atomicTotal: q.usage().short};
}

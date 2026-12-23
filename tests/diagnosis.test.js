// Run: node --test
const test = require('node:test');
const assert = require('node:assert');
const { diagnose } = require('../src/diagnosis.js');

const line = (over = {}) => {
  const d = {
    status: 'active', portFailed: false, has5G: true,
    usage: { data: { used: 6, total: 40 }, abroad: { used: 0, total: 3 } },
    settings: { dataIL: true, roaming: true, simBlocked: false, deviceBlocked: false }
  };
  if (over.settings) Object.assign(d.settings, over.settings);
  if (over.usage) Object.assign(d.usage, over.usage);
  if (over.locks) d.locks = over.locks;
  for (const k of ['status', 'portFailed', 'has5G']) if (k in over) d[k] = over[k];
  return d;
};

test('a healthy line has no finding for any kind', () => {
  for (const kind of ['internet', 'signal', 'abroad', 'g5', 'esim']) {
    const r = diagnose(kind, line());
    assert.equal(r.finding, null, kind);
    assert.ok(r.checks.every(c => c.ok === true), kind);
  }
});

test('internet: data off in Israel', () => {
  const r = diagnose('internet', line({ settings: { dataIL: false } }));
  assert.equal(r.finding.code, 'data_off');
  assert.equal(r.finding.mode, 'auto');
  assert.equal(r.finding.auto.setting, 'dataIL');
});

test('internet: data used up, and unlimited data never is', () => {
  assert.equal(diagnose('internet', line({ usage: { data: { used: 40, total: 40 } } })).finding.code, 'data_used');
  assert.equal(diagnose('internet', line({ usage: { data: { used: 900, total: null } } })).finding, null);
});

test('the first failing check wins and later checks are not run', () => {
  const r = diagnose('internet', line({ status: 'disconnected', settings: { dataIL: false } }));
  assert.equal(r.finding.code, 'disconnected');
  assert.equal(r.finding.mode, 'agent');
  assert.deepEqual(r.checks.map(c => c.run), [true, false, false, false]);
});

test('line status findings', () => {
  assert.equal(diagnose('signal', line({ status: 'waiting' })).finding.code, 'not_activated');
  assert.equal(diagnose('signal', line({ status: 'porting' })).finding.code, 'porting');
  assert.equal(diagnose('signal', line({ status: 'porting', portFailed: true })).finding.code, 'port_failed');
});

test('blocked SIM or device', () => {
  assert.equal(diagnose('signal', line({ settings: { simBlocked: true } })).finding.code, 'blocked');
  assert.equal(diagnose('abroad', line({ settings: { deviceBlocked: true } })).finding.code, 'blocked');
});

test('abroad: roaming off, then no pack', () => {
  assert.equal(diagnose('abroad', line({ settings: { roaming: false } })).finding.code, 'roaming_off');
  assert.equal(diagnose('abroad', line({ usage: { abroad: null } })).finding.code, 'no_abroad_pack');
  assert.equal(diagnose('abroad', line({ usage: { abroad: { used: 3, total: 3 } } })).finding.code, 'no_abroad_pack');
});

test('5G: plan without 5G', () => {
  assert.equal(diagnose('g5', line({ has5G: false })).finding.code, 'no_5g');
});

test('eSIM: a line waiting for activation is fine, an active one skips activation', () => {
  const w = diagnose('esim', line({ status: 'waiting' }));
  assert.equal(w.finding, null);
  assert.equal(w.flags.needActivation, true);
  assert.equal(diagnose('esim', line()).flags.alreadyActive, true);
});

test('unknown kind throws', () => {
  assert.throws(() => diagnose('nope', line()));
});

test('fix modes: only free reversible settings are fixed by the wizard', () => {
  const mode = (kind, over) => diagnose(kind, line(over)).finding.mode;
  assert.equal(mode('abroad', { settings: { roaming: false } }), 'auto');
  assert.equal(mode('signal', { settings: { simBlocked: true } }), 'agent');
  assert.equal(mode('internet', { settings: { deviceBlocked: true } }), 'agent');
  assert.equal(mode('internet', { settings: { dataIL: false }, locks: { dataIL: true } }), 'agent');
  assert.equal(mode('abroad', { settings: { roaming: false }, locks: { roaming: true } }), 'agent');
  assert.equal(mode('abroad', { settings: { roaming: false }, usage: { abroad: null } }), 'buy');
  assert.equal(mode('internet', { usage: { data: { used: 40, total: 40 } } }), 'buy');
  assert.equal(mode('abroad', { usage: { abroad: null } }), 'buy');
  assert.equal(mode('g5', { has5G: false }), 'buy');
  assert.equal(mode('signal', { status: 'waiting' }), 'self');
  assert.equal(mode('signal', { status: 'porting' }), 'wait');
});

test('no usage figures in any finding text', () => {
  const r = diagnose('internet', line({ usage: { data: { used: 40, total: 40 } } }));
  assert.ok(!/\d/.test(r.finding.text));
});

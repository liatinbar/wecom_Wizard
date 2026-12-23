// Connects the wizard to a real checks server instead of the mock.
// Off by default: the public demo keeps using api.mock.js.
// On only when the page is opened with ?api=<server address>, e.g. ?api=http://localhost:8080
// Same function names as api.mock.js, so the rest of the wizard does not change.
(function (root) {
  const base = new URLSearchParams(location.search).get('api');
  if (!base || !/^https?:\/\/[^\s]+$/.test(base)) return;
  const BASE = base.replace(/\/+$/, '');
  // Local view only: 30% larger, easier to read on a desktop screen.
  document.documentElement.style.zoom = '1.3';

  // Demo test numbers on the local server. Choosing a scenario fills in its number.
  const SCENARIOS = {
    ok:            { label: 'קו תקין', phone: '0520000001' },
    dataOff:       { label: 'גלישה בארץ כבויה', phone: '0520000002' },
    dataUsed:      { label: 'חבילת הגלישה נוצלה', phone: '0520000003' },
    waiting:       { label: 'קו שעוד לא הופעל', phone: '0520000004' },
    porting:       { label: 'ניוד בתהליך', phone: '0520000005' },
    portFailed:    { label: 'ניוד נכשל', phone: '0520000006' },
    disconnected:  { label: 'קו מנותק', phone: '0520000007' },
    simBlocked:    { label: 'סים חסום', phone: '0520000008' },
    deviceBlocked: { label: 'מכשיר חסום', phone: '0520000009' },
    roamingOff:    { label: 'נדידה כבויה', phone: '0520000010' },
    noAbroad:      { label: 'אין חבילת חו״ל', phone: '0520000011' },
    no5g:          { label: 'חבילה בלי 5G', phone: '0520000012' },
    dataLocked:    { label: 'גלישה כבויה בכוונה (לא מתקנים)', phone: '0520000013' },
    roamingNoPack: { label: 'נדידה כבויה ואין חבילה', phone: '0520000014' }
  };

  let lineId = null, phone = '';

  async function call(method, path, body) {
    try {
      const res = await fetch(BASE + path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined
      });
      const data = await res.json().catch(() => ({}));
      return { status: res.status, data };
    } catch (e) {
      return { status: 0, data: { code: 'network' } };
    }
  }

  // The server returns pass/fail only, never usage figures. The wizard's own rules
  // (diagnosis.js) expect a line object, so we rebuild one that gives the same result.
  function lineFrom(r) {
    const d = {
      status: 'active', portFailed: false, has5G: true,
      usage: { data: { used: 0, total: null }, abroad: { used: 0, total: null } },
      settings: { dataIL: true, roaming: true, simBlocked: false, deviceBlocked: false },
      locks: {}
    };
    const code = r.finding && r.finding.code;
    const set = {
      not_activated: () => { d.status = 'waiting'; },
      porting: () => { d.status = 'porting'; },
      port_failed: () => { d.status = 'porting'; d.portFailed = true; },
      disconnected: () => { d.status = 'disconnected'; },
      line_unknown: () => { d.status = 'unknown'; },
      blocked: () => { d.settings.simBlocked = true; },
      data_off: () => { d.settings.dataIL = false; },
      data_locked: () => { d.settings.dataIL = false; d.locks.dataIL = true; },
      data_used: () => { d.usage.data = { used: 1, total: 1 }; },
      roaming_off: () => { d.settings.roaming = false; },
      roaming_locked: () => { d.settings.roaming = false; d.locks.roaming = true; },
      no_abroad_pack: () => { d.usage.abroad = null; },
      no_5g: () => { d.has5G = false; }
    }[code];
    if (set) set();
    return d;
  }

  const api = {
    SCENARIOS,
    scenario: 'ok',
    live: true,

    setScenario(key) {
      if (!SCENARIOS[key]) return;
      api.scenario = key;
      if (typeof form !== 'undefined') form.phone = SCENARIOS[key].phone;
      const el = document.getElementById('phone');
      if (el) el.value = SCENARIOS[key].phone;
    },

    async identify(number) {
      if (!/^05\d{8}$/.test(number)) return { ok: false, error: 'bad_number' };
      const r = await call('POST', '/wizard/lookup', { phone: number });
      if (r.status === 200) { lineId = r.data.lineId; phone = number; return { ok: true, lineId }; }
      return { ok: false, error: r.status === 404 ? 'not_found' : 'bad_number' };
    },

    async diagnostics(topic) {
      const r = await call('GET', `/wizard/lines/${encodeURIComponent(lineId)}/diagnostics?topic=${encodeURIComponent(topic)}`);
      if (r.status !== 200) return lineFrom({ finding: { code: 'line_unknown' } });
      return lineFrom(r.data);
    },

    async fix(setting) {
      const r = await call('POST', `/wizard/lines/${encodeURIComponent(lineId)}/fix`, { setting });
      if (r.status === 200) return { ok: true, sms: !!r.data.sms };
      return { ok: false, error: r.data.code || 'error' };
    },

    // Nothing to do: the next diagnostics call returns the real state of the line.
    resolve() {},

    // Returns a promise of the case number from the server.
    async openCase(record) {
      const r = await call('POST', '/wizard/cases', {
        lineId, topic: record.topic, reason: record.reason, device: record.device, did: record.tried
      });
      return r.status === 200 ? r.data.caseId : '';
    }
  };

  root.api = api;
})(this);

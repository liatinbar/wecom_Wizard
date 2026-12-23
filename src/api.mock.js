// Mock of the checks server, with demo data only. No real customer data, no network calls.
// The real server is described in docs/diagnostics.md: the same functions, the same answers.
// To connect it, replace this file with one that calls the server and keeps these function names.
(function (root) {
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // A healthy line. Usage in GB. total null = unlimited.
  function healthy() {
    return {
      lineId: 'demo-line-1',
      status: 'active',            // active | waiting | porting | disconnected
      portFailed: false,
      has5G: true,
      usage: { data: { used: 6.2, total: 40 }, abroad: { used: 0.4, total: 3 } },
      settings: { dataIL: true, roaming: true, simBlocked: false, deviceBlocked: false }
    };
  }

  // Demo scenarios. fix = the check that clears when the customer says they fixed it.
  const SCENARIOS = {
    ok:           { label: 'קו תקין', set: () => {} },
    dataOff:      { label: 'גלישה בארץ כבויה', fix: 'dataIL', set: d => { d.settings.dataIL = false; } },
    dataUsed:     { label: 'חבילת הגלישה נוצלה', fix: 'data', set: d => { d.usage.data = { used: 40, total: 40 }; } },
    waiting:      { label: 'קו שעוד לא הופעל', fix: 'line', set: d => { d.status = 'waiting'; } },
    porting:      { label: 'ניוד בתהליך', fix: 'line', set: d => { d.status = 'porting'; } },
    portFailed:   { label: 'ניוד נכשל', set: d => { d.status = 'porting'; d.portFailed = true; } },
    disconnected: { label: 'קו מנותק', set: d => { d.status = 'disconnected'; } },
    simBlocked:   { label: 'סים חסום', fix: 'block', set: d => { d.settings.simBlocked = true; } },
    roamingOff:   { label: 'נדידה כבויה', fix: 'roaming', set: d => { d.settings.roaming = false; } },
    noAbroad:     { label: 'אין חבילת חו״ל', fix: 'abroad', set: d => { d.usage.abroad = null; } },
    no5g:         { label: 'חבילה בלי 5G', fix: 'g5', set: d => { d.has5G = false; } }
  };

  const fixed = new Set();
  let phone = '';

  const api = {
    SCENARIOS,
    scenario: 'ok',

    setScenario(key) { if (SCENARIOS[key]) { api.scenario = key; fixed.clear(); } },

    // Sign-in step 1: send a one-time code by SMS, or by email when the line has no signal.
    async sendCode(number, via) {
      await wait(500);
      if (!/^05\d{8}$/.test(number)) return { ok: false, error: 'bad_number' };
      phone = number;
      return { ok: true, via };
    },

    // Sign-in step 2. Demo code: 1234.
    async checkCode(code) { await wait(400); return code === '1234'; },

    // GET /area/lines/{lineId}/diagnostics
    async diagnostics() {
      await wait(900);
      const d = healthy(), s = SCENARIOS[api.scenario];
      if (!(s.fix && fixed.has(s.fix))) s.set(d);
      return d;
    },

    // Demo only: the customer fixed the problem in the personal area, so the next check passes.
    // The real server needs no such call: the next diagnostics call simply returns the new state.
    resolve(check) { fixed.add(check); },

    // Opens a case for an agent with what the wizard already checked. Returns the case number.
    // Real server: POST /contact (creates the case in the CRM).
    openCase(record) {
      const id = 'WZ-' + String(Math.floor(100000 + Math.random() * 900000));
      try { localStorage.setItem('wizard:lastCase', JSON.stringify({ id, phoneEnd: phone.slice(-3), at: new Date().toISOString(), ...record })); } catch (e) {}
      return id;
    }
  };

  root.api = api;
})(this);

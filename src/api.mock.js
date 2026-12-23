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
    deviceBlocked:{ label: 'מכשיר חסום', fix: 'block', set: d => { d.settings.deviceBlocked = true; } },
    roamingOff:   { label: 'נדידה כבויה', fix: 'roaming', set: d => { d.settings.roaming = false; } },
    noAbroad:     { label: 'אין חבילת חו״ל', fix: 'abroad', set: d => { d.usage.abroad = null; } },
    no5g:         { label: 'חבילה בלי 5G', fix: 'g5', set: d => { d.has5G = false; } },
    // Turned off on purpose (kosher line, parental block, the customer's request): the wizard never switches it on.
    dataLocked:   { label: 'גלישה כבויה בכוונה (לא מתקנים)', set: d => { d.settings.dataIL = false; d.locks = { dataIL: true }; } },
    roamingNoPack:{ label: 'נדידה כבויה ואין חבילה', fix: 'roaming', set: d => { d.settings.roaming = false; d.usage.abroad = null; } }
  };

  const fixed = new Set();

  // The SMS sent to the line after a fix. Demo: kept in localStorage 'wizard:lastSms' instead of being sent.
  const SMS_TEXT = {
    dataIL: 'הגלישה בארץ הודלקה דרך אשף הבדיקות באתר wecom. לא אתם? התקשרו למוקד.',
    roaming: 'הנדידה בחו"ל הודלקה דרך אשף הבדיקות באתר wecom. לא אתם? התקשרו למוקד.'
  };
  let phone = '';

  const api = {
    SCENARIOS,
    scenario: 'ok',

    setScenario(key) { if (SCENARIOS[key]) { api.scenario = key; fixed.clear(); } },

    // Identification by phone number only, no code: the server matches the number to a subscriber in the CRM.
    // Demo: any 05 number is found, except numbers ending in 0000.
    async identify(number) {
      await wait(600);
      if (!/^05\d{8}$/.test(number)) return { ok: false, error: 'bad_number' };
      if (/0000$/.test(number)) return { ok: false, error: 'not_found' };
      phone = number;
      return { ok: true, lineId: 'demo-line-1' };
    },

    // GET /area/lines/{lineId}/diagnostics
    async diagnostics() {
      await wait(900);
      const d = healthy(), s = SCENARIOS[api.scenario];
      if (!(s.fix && fixed.has(s.fix))) s.set(d);
      return d;
    },

    // Safe fix done by the wizard itself. Only these settings, only switching them on.
    // After every fix the server sends an SMS to the line itself, so the real owner of the line
    // learns about the change and can undo it (there is no code, so the person at the screen may not be the owner).
    // Real server: POST /wizard/lines/{lineId}/fix { setting } -> { ok, sms }.
    async fix(setting) {
      await wait(700);
      if (!['dataIL', 'roaming'].includes(setting)) return { ok: false, error: 'not_allowed' };
      fixed.add(setting);
      const text = SMS_TEXT[setting];
      try { localStorage.setItem('wizard:lastSms', JSON.stringify({ phoneEnd: phone.slice(-3), text, at: new Date().toISOString() })); } catch (e) {}
      return { ok: true, sms: true };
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

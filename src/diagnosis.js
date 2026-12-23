// Turns the line's data into a list of checks and one finding.
// Pure: no screen and no server, so it runs the same in the browser and in tests (tests/diagnosis.test.js).
// The input is the diagnostics response described in docs/diagnostics.md.
(function (root) {
  const PA = 'https://service.we-com.co.il/he/personal-area';

  // Which checks run for each kind of problem, in this order. The first failing check is the finding.
  const KINDS = {
    internet: ['line', 'block', 'dataIL', 'data'], // signal, but no internet in Israel
    signal: ['line', 'block'],                      // "אין שירות" or SOS in Israel
    abroad: ['line', 'block', 'roaming', 'abroad'], // no service abroad
    g5: ['line', 'g5'],                             // no 5G
    esim: ['line', 'block']                         // after installing an eSIM, before activation
  };

  const LABELS = {
    line: 'הקו פעיל',
    block: 'אין חסימה על הסים או על המכשיר',
    dataIL: 'הגלישה בארץ פתוחה בקו',
    data: 'נשארה גלישה בחבילה',
    roaming: 'הנדידה בחו״ל פתוחה בקו',
    abroad: 'יש חבילת חו״ל פעילה',
    g5: 'החבילה כוללת 5G'
  };

  function label(id, kind) {
    if (id === 'line' && kind === 'esim') return 'הקו קיים במערכת ומוכן';
    return LABELS[id];
  }

  // A meter has something left: unlimited (total null) or used under total.
  const left = m => !!m && (m.total === null || (m.total > 0 && m.used < m.total));

  function pass(id, d, kind) {
    const s = d.settings || {};
    switch (id) {
      case 'line': return kind === 'esim' ? (d.status === 'active' || d.status === 'waiting') : d.status === 'active';
      case 'block': return !s.simBlocked && !s.deviceBlocked;
      case 'dataIL': return s.dataIL === true;
      case 'data': return left(d.usage && d.usage.data);
      case 'roaming': return s.roaming === true;
      case 'abroad': return left(d.usage && d.usage.abroad);
      case 'g5': return d.has5G === true;
    }
    return false;
  }

  // What the customer sees when a check fails. The customer is identified by phone number only (no code),
  // so the wizard may change only safe, free, reversible settings by itself.
  // mode: auto  = the wizard fixes it (turns a setting on), then checks again
  //       self  = the customer does it in the personal area, which has its own sign-in
  //       buy   = costs money: an agent, or the customer in the personal area
  //       agent = only an agent (also every block: unblocking without verification is unsafe)
  //       wait  = nothing to fix yet, check again later
  // No usage figures in any text: the customer is not verified.
  function finding(id, d) {
    switch (id) {
      case 'line':
        if (d.status === 'waiting') return { check: id, code: 'not_activated', mode: 'self', title: 'הקו עוד לא הופעל', text: 'הקו נקנה, אבל עוד לא הופעל. מפעילים אותו באזור האישי: <b>הפעלת SIM</b>.', fixDid: 'הפעלת הקו באזור האישי', why: 'הקו לא הופעל' };
        if (d.status === 'porting' && d.portFailed) return { check: id, code: 'port_failed', mode: 'agent', title: 'יש בעיה בתהליך הניוד', text: 'הניוד של המספר ל-wecom לא הושלם. נציג יבדוק ויסדר את זה.', why: 'בעיה בתהליך הניוד' };
        if (d.status === 'porting') return { check: id, code: 'porting', mode: 'wait', title: 'הניוד עוד לא הסתיים', text: 'המספר עדיין עובר ל-wecom. עד שהניוד מסתיים, הקו לא עובד במלואו.', fixDid: 'המתנה לסיום הניוד', why: 'הניוד לא הסתיים' };
        if (d.status === 'disconnected') return { check: id, code: 'disconnected', mode: 'agent', title: 'הקו מנותק', text: 'הקו הזה מנותק, ולכן אין בו שירות. נציג יבדוק איתכם מה אפשר לעשות.', why: 'הקו מנותק' };
        return { check: id, code: 'line_unknown', mode: 'agent', title: 'הקו לא פעיל', text: 'הקו לא פעיל כרגע. נציג יבדוק את זה איתכם.', why: 'הקו לא פעיל' };
      case 'block':
        return { check: id, code: 'blocked', mode: 'agent', title: 'יש חסימה על הקו', text: 'הסים או המכשיר חסומים. מטעמי אבטחה אי אפשר לשחרר חסימה מכאן. נציג יאמת את הזהות שלכם וישחרר אותה.', why: 'הסים או המכשיר חסומים' };
      case 'dataIL':
        // Turned off on purpose (kosher line, parental block, the customer's own request): never switched on from here.
        if (d.locks && d.locks.dataIL) return { check: id, code: 'data_locked', mode: 'agent', title: 'הגלישה בארץ חסומה בקו', text: 'הגלישה בארץ נחסמה בקו בכוונה, למשל בקו כשר, בחסימת הורים או לבקשתכם. אי אפשר לפתוח אותה מכאן. נציג יבדוק את זה איתכם.', why: 'הגלישה בארץ חסומה בקו' };
        return { check: id, code: 'data_off', mode: 'auto', title: 'הגלישה בארץ כבויה בקו', text: 'האינטרנט לא עובד כי הגלישה בארץ כבויה בהגדרות הקו. אפשר להדליק אותה מכאן, עכשיו.', auto: { label: 'להדליק את הגלישה בארץ', setting: 'dataIL', did: 'הדלקת גלישה בארץ (בוצע באשף)' }, why: 'הגלישה בארץ כבויה בקו' };
      case 'data':
        return { check: id, code: 'data_used', mode: 'buy', title: 'חבילת הגלישה נוצלה', text: 'ניצלתם את כל הגלישה בחבילה החודשית. הוספת גלישה כרוכה בתשלום, ולכן היא נעשית מול נציג או באזור האישי: <b>חבילות ותוספות</b>.', fixDid: 'הוספת גלישה', why: 'חבילת הגלישה נוצלה' };
      case 'roaming':
        // Roaming off and no abroad pack: switching roaming on alone would not help, so the pack comes first.
        if (!d.usage || !d.usage.abroad) return { ...finding('abroad', d), check: id };
        if (d.locks && d.locks.roaming) return { check: id, code: 'roaming_locked', mode: 'agent', title: 'הנדידה בחו״ל חסומה בקו', text: 'הנדידה נחסמה בקו בכוונה, למשל לבקשתכם. אי אפשר לפתוח אותה מכאן. נציג יבדוק את זה איתכם.', why: 'הנדידה בחו״ל חסומה בקו' };
        return { check: id, code: 'roaming_off', mode: 'auto', title: 'הנדידה בחו״ל כבויה בקו', text: 'בחו״ל הטלפון עובד רק כשהנדידה פתוחה. אפשר להדליק אותה מכאן, עכשיו.', auto: { label: 'להדליק את הנדידה', setting: 'roaming', did: 'הדלקת נדידה (בוצע באשף)' }, why: 'הנדידה בחו״ל כבויה בקו' };
      case 'abroad':
        return { check: id, code: 'no_abroad_pack', mode: 'buy', title: 'אין חבילת חו״ל פעילה', text: 'לא מצאנו בקו חבילת חו״ל פעילה. חבילת wefly כרוכה בתשלום, ולכן היא נרכשת מול נציג או באזור האישי: <b>חבילות ותוספות</b>.', fixDid: 'רכישת חבילת חו״ל', why: 'אין חבילת חו״ל פעילה' };
      case 'g5':
        return { check: id, code: 'no_5g', mode: 'buy', title: 'החבילה שלכם לא כוללת 5G', text: 'שדרוג ל-5G כרוך בתשלום, ולכן הוא נעשה מול נציג או באזור האישי: <b>חבילות ותוספות</b>.', fixDid: 'שדרוג ל-5G', why: 'החבילה לא כוללת 5G' };
    }
    return null;
  }

  function labels(kind) { return KINDS[kind].map(id => label(id, kind)); }

  // checks: every check in order, run: false for checks after the first failure (not reached).
  function diagnose(kind, d) {
    if (!KINDS[kind]) throw new Error('Unknown kind: ' + kind);
    let failed = false;
    const checks = KINDS[kind].map(id => {
      if (failed) return { id, label: label(id, kind), ok: null, run: false };
      const ok = pass(id, d, kind);
      if (!ok) failed = true;
      return { id, label: label(id, kind), ok, run: true };
    });
    const bad = checks.find(c => c.ok === false);
    return {
      kind,
      checks,
      finding: bad ? finding(bad.id, d) : null,
      flags: { alreadyActive: kind === 'esim' && d.status === 'active', needActivation: d.status === 'waiting' }
    };
  }

  const api = { diagnose, labels, KINDS, PA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Diagnosis = api;
})(this);

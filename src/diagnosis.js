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

  const gb = m => `${m.used} מתוך ${m.total} GB`;
  const toPA = { label: 'לאזור האישי', href: PA };

  // What the customer sees when a check fails.
  // agent: true = only an agent can fix it. fixDid: goes into "what was done" when the customer fixes it.
  function finding(id, d) {
    switch (id) {
      case 'line':
        if (d.status === 'waiting') return { check: id, code: 'not_activated', title: 'הקו עוד לא הופעל', text: 'הקו נקנה, אבל עוד לא הופעל. מפעילים אותו באזור האישי: <b>הפעלת SIM</b>.', action: toPA, agent: false, fixDid: 'הפעלת הקו באזור האישי', why: 'הקו לא הופעל' };
        if (d.status === 'porting' && d.portFailed) return { check: id, code: 'port_failed', title: 'יש בעיה בתהליך הניוד', text: 'הניוד של המספר שלכם ל-wecom לא הושלם. נציג יבדוק ויסדר את זה.', action: null, agent: true, why: 'בעיה בתהליך הניוד' };
        if (d.status === 'porting') return { check: id, code: 'porting', title: 'הניוד עוד לא הסתיים', text: 'המספר שלכם עדיין עובר ל-wecom. עד שהניוד מסתיים, הקו לא עובד במלואו.', action: null, agent: false, fixDid: 'המתנה לסיום הניוד', why: 'הניוד לא הסתיים' };
        if (d.status === 'disconnected') return { check: id, code: 'disconnected', title: 'הקו מנותק', text: 'הקו הזה מנותק, ולכן אין בו שירות. נציג יבדוק איתכם מה אפשר לעשות.', action: null, agent: true, why: 'הקו מנותק' };
        return { check: id, code: 'line_unknown', title: 'הקו לא פעיל', text: 'הקו לא פעיל כרגע. נציג יבדוק את זה איתכם.', action: null, agent: true, why: 'הקו לא פעיל' };
      case 'block':
        return { check: id, code: 'blocked', title: 'יש חסימה על הקו', text: 'הסים או המכשיר חסומים. חסמתם בעצמכם, למשל אחרי אובדן? משחררים את החסימה באזור האישי: <b>ניהול הקו</b>. לא חסמתם? פנו לנציג.', action: toPA, agent: false, fixDid: 'שחרור חסימה באזור האישי', why: 'הסים או המכשיר חסומים' };
      case 'dataIL':
        return { check: id, code: 'data_off', title: 'הגלישה בארץ כבויה בקו', text: 'האינטרנט לא עובד כי הגלישה בארץ כבויה בהגדרות הקו. מדליקים אותה באזור האישי: <b>ניהול הקו</b>, ואז <b>גלישה בארץ</b>.', action: toPA, agent: false, fixDid: 'הפעלת גלישה בארץ באזור האישי', why: 'הגלישה בארץ כבויה בקו' };
      case 'data':
        return { check: id, code: 'data_used', title: 'חבילת הגלישה נוצלה', text: `ניצלתם את כל הגלישה בחבילה החודשית (${gb(d.usage.data)}). מוסיפים גלישה באזור האישי: <b>חבילות ותוספות</b>.`, action: toPA, agent: false, fixDid: 'הוספת גלישה באזור האישי', why: 'חבילת הגלישה נוצלה' };
      case 'roaming':
        return { check: id, code: 'roaming_off', title: 'הנדידה בחו״ל כבויה בקו', text: 'בחו״ל הטלפון עובד רק כשהנדידה פתוחה. מדליקים אותה באזור האישי: <b>ניהול הקו</b>, ואז <b>נדידה בחו״ל</b>.', action: toPA, agent: false, fixDid: 'הפעלת נדידה באזור האישי', why: 'הנדידה בחו״ל כבויה בקו' };
      case 'abroad':
        return { check: id, code: 'no_abroad_pack', title: 'אין חבילת חו״ל פעילה', text: 'לא מצאנו בקו חבילת חו״ל, או שהיא נוצלה. רוכשים חבילת wefly באזור האישי: <b>חבילות ותוספות</b>.', action: toPA, agent: false, fixDid: 'רכישת חבילת חו״ל באזור האישי', why: 'אין חבילת חו״ל פעילה' };
      case 'g5':
        return { check: id, code: 'no_5g', title: 'החבילה שלכם לא כוללת 5G', text: 'אפשר להוסיף שדרוג 5G באזור האישי: <b>חבילות ותוספות</b>.', action: toPA, agent: false, fixDid: 'הוספת שדרוג 5G באזור האישי', why: 'החבילה לא כוללת 5G' };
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

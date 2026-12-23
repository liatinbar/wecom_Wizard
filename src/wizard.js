// wecom Wizard: the customer guide (we-com.co.il/guide) plus checks on the line in wecom's systems.
// Device steps below are copied from the live guide. The checks run through api (src/api.mock.js for now) and Diagnosis (src/diagnosis.js).
// ---- Device steps (copied from the live guide) ----
const DEV={iphone:'iPhone',samsung:'Samsung',xiaomi:'Xiaomi / Redmi / POCO',pixel:'Google Pixel',huawei:'Huawei',other:'מכשיר אחר'};
const WE='בשם וב-APN כותבים <b dir="ltr">we</b>, באותיות קטנות.';
const AND_END=['לוחצים על שלוש הנקודות ובוחרים <b>שמור</b>.','חוזרים לרשימה ומוודאים ש-<b dir="ltr">we</b> מסומן.'];
const APN={
iphone:['נכנסים ל<b>הגדרות</b> ואז ל<b>סלולרי</b>.','אם יש לכם שני קווים, בוחרים את הקו של wecom.','לוחצים על <b>רשת נתונים סלולרית</b>.','בשדה APN הראשון כותבים <b dir="ltr">we</b>, באותיות קטנות.','יוצאים מההגדרות. זה נשמר לבד.'],
samsung:['נכנסים ל<b>הגדרות</b> ואז ל<b>חיבורים</b>.','בוחרים <b>רשתות תקשורת סלולרית</b>.','לוחצים על <b>שמות נקודות גישה</b>.','לוחצים על <b>הוסף</b> (או על הפלוס).',WE,...AND_END],
xiaomi:['נכנסים ל<b>הגדרות</b> ואז ל<b>כרטיסי SIM ורשתות סלולריות</b>.','בוחרים את הקו של wecom.','לוחצים על <b>שמות נקודות גישה</b>.','לוחצים על <b>APN חדש</b>.',WE,...AND_END],
pixel:['נכנסים ל<b>הגדרות</b> ואז ל<b>רשת ואינטרנט</b>.','בוחרים <b>כרטיסי SIM</b> ואז את הקו של wecom.','לוחצים על <b>שמות נקודות גישה</b>.','לוחצים על הפלוס.',WE,...AND_END],
huawei:['נכנסים ל<b>הגדרות</b> ואז ל<b>רשת סלולרית</b>.','בוחרים <b>נתונים סלולריים</b>.','לוחצים על <b>שמות נקודות גישה</b>. אם יש שני קווים, בוחרים את הקו של wecom.','לוחצים על <b>APN חדש</b>.',WE,...AND_END],
other:['פותחים את ה<b>הגדרות</b> ומחפשים <b dir="ltr">APN</b> או "שמות נקודות גישה".','מוסיפים נקודת גישה חדשה.',WE,'שומרים, ומוודאים ש-<b dir="ltr">we</b> מסומן ברשימה.']};
const RESET={
iphone:['הגדרות','כללי','העברה או איפוס iPhone','איפוס','איפוס הגדרות רשת'],
samsung:['הגדרות','ניהול כללי','איפוס','איפוס הגדרות רשת סלולרית'],
xiaomi:['הגדרות','אפשרויות קישוריות נוספות','איפוס Wi-Fi, רשתות סלולריות ו-Bluetooth','איפוס הגדרות'],
pixel:['הגדרות','מערכת','אפשרויות איפוס','איפוס הגדרות רשת סלולרית'],
huawei:['הגדרות','מערכת ועדכונים','איפוס','איפוס הגדרות רשת']};
const SCAN={
iphone:['נכנסים ל<b>הגדרות</b> ואז ל<b>סלולרי</b>.','לוחצים על <b>הוספת eSIM</b> (או "הגדרת שירות סלולרי").','בוחרים <b>שימוש בקוד QR</b> וסורקים את הקוד מהמסך השני.'],
samsung:['נכנסים ל<b>הגדרות</b> ואז ל<b>חיבורים</b>.','בוחרים <b>מנהל SIM</b> ואז <b>הוספת eSIM</b>.','לוחצים על <b>סריקת קוד QR</b> וסורקים את הקוד מהמסך השני.'],
xiaomi:['נכנסים ל<b>הגדרות</b> ואז ל<b>רשתות סלולריות</b>.','בוחרים <b dir="ltr">eSIM</b> ואז <b>הוספת eSIM</b>.','סורקים את הקוד מהמסך השני.'],
pixel:['נכנסים ל<b>הגדרות</b> ואז ל<b>רשת ואינטרנט</b>.','בוחרים <b>כרטיסי SIM</b> ואז <b>הוספת SIM</b>.','בוחרים <b>הגדרת eSIM</b> וסורקים את הקוד מהמסך השני.'],
other:['פותחים את ה<b>הגדרות</b> ומחפשים <b dir="ltr">eSIM</b>.','בוחרים <b>הוספת eSIM</b>.','סורקים את הקוד מהמסך השני.']};
SCAN.huawei=SCAN.other;
const VPN={
iphone:['נכנסים ל<b>הגדרות</b> ואז ל<b>כללי</b>.','לוחצים על <b dir="ltr">VPN</b> (או "VPN וניהול מכשיר").','אם ה-VPN דלוק, מכבים אותו.'],
samsung:['נכנסים ל<b>הגדרות</b> ואז ל<b>חיבורים</b>.','בוחרים <b>הגדרות חיבור נוספות</b> ואז <b dir="ltr">VPN</b>.','אם ה-VPN דלוק, מכבים אותו.'],
xiaomi:['נכנסים ל<b>הגדרות</b> ואז ל<b>חיבור ושיתוף</b> (או "אפשרויות קישוריות נוספות").','לוחצים על <b dir="ltr">VPN</b>.','אם ה-VPN דלוק, מכבים אותו.'],
pixel:['נכנסים ל<b>הגדרות</b> ואז ל<b>רשת ואינטרנט</b>.','לוחצים על <b dir="ltr">VPN</b>.','אם ה-VPN דלוק, מכבים אותו.'],
other:['פותחים את ה<b>הגדרות</b> ומחפשים <b dir="ltr">VPN</b>.','אם ה-VPN דלוק, מכבים אותו.']};
VPN.huawei=VPN.other;
const G5={
iphone:['נכנסים ל<b>הגדרות</b> ואז ל<b>סוללה</b>, ומכבים את מצב החיסכון בסוללה.','חוזרים ל<b>הגדרות</b> ונכנסים ל<b>סלולרי</b>.','יש לכם קו אחד? לוחצים על <b>אפשרויות נתונים סלולריים</b>. יש שני קווים? בוחרים את הקו של wecom.','לוחצים על <b>קול ונתונים</b> (או "שיחות ונתונים").','בוחרים <b>5G פעיל</b>.'],
samsung:['מכבים את החיסכון בסוללה.','נכנסים ל<b>הגדרות</b> ואז ל<b>חיבורים</b>.','בוחרים <b>רשתות תקשורת סלולרית</b>.','לוחצים על <b>מצב רשת</b>. אם יש שני קווים, בוחרים את הקו של wecom.','בוחרים באפשרות שכוללת 5G, למשל <b dir="ltr">5G/LTE/3G/2G</b>.'],
xiaomi:['מכבים את החיסכון בסוללה.','נכנסים ל<b>הגדרות</b> ואז ל<b>כרטיסי SIM ורשתות סלולריות</b>.','בוחרים את הקו של wecom.','לוחצים על <b>סוג רשת מועדף</b>.','בוחרים <b>העדף 5G</b>.'],
other:['מכבים את החיסכון בסוללה.','פותחים את ה<b>הגדרות</b> ומחפשים "סוג רשת מועדף" או "מצב רשת".','בוחרים באפשרות שכוללת 5G.']};
G5.huawei=G5.other;
const LINE={
iphone:'ב<b>הגדרות</b>, תחת <b>סלולרי</b>, מפעילים את הקו החדש ובוחרים אותו לשיחות ולנתונים סלולריים.',
samsung:'ב<b>הגדרות</b>, תחת <b>חיבורים</b> ו<b>מנהל SIM</b>, מפעילים את הקו החדש ובוחרים אותו לשיחות, להודעות ולנתונים.',
other:'בהגדרות כרטיסי ה-SIM מפעילים את הקו החדש ובוחרים אותו לשיחות, להודעות ולנתונים סלולריים.'};

const IC={net:'<path d="M2 8.5a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16.3a5 5 0 0 1 6 0M12 20h.01"/>',g5:'<path d="M4 20v-4M9.3 20v-8M14.7 20V8M20 20V4"/>',sim:'<path d="M6 2.5h8l5 5v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z"/><path d="M8 11.5h7v6H8zM11.5 11.5v6"/>'};
const L=t=>'<b dir="ltr">'+t+'</b>';
// SIM menu (STK). net: the network name the customer picks, in Israel or abroad.
function stk(net){const abroad=net==='Roaming';return '<p><b>אם אתם בשיחה, סיימו אותה קודם.</b> אי אפשר לעשות את זה בזמן שיחה.</p>'+list([
'מכבים את ה-Wi-Fi. המדריך יישאר פתוח.',
...(dev==='iphone'?['נכנסים ל<b>הגדרות</b> ואז ל<b>סלולרי</b>.','אם יש לכם כמה קווים, בוחרים את הקו של wecom.','לוחצים על <b>יישומי סים</b>.']:['מחפשים בטלפון אפליקציה עם ציור של כרטיס סים. היא כבר מותקנת, ולא צריך להוריד אותה מחנות האפליקציות.','פותחים אותה. השם שלה יכול להיות <b dir="ltr">wecom</b>, <b dir="ltr">we</b>, <b dir="ltr">SIM Toolkit</b>, "ערכת כלים לסים" או "ערכת סים".']),
'בוחרים '+L('Multi account')+' ואז '+L('Selection mode')+'.',
'בוחרים '+L('Manual')+' ואז '+L(net)+'.',
...(abroad?['מחכים עד שהטלפון מתחבר לרשת, ורק אז ממשיכים. לא התחבר? עוצרים כאן ובוחרים למטה "עדיין לא".']:[]),
'חוזרים ל-'+L('Multi account')+' ובוחרים '+L('Automatic')+'.',

'מכבים את הטלפון ומדליקים אותו.'])}
const PHONES=next=>[['iPhone',next,{dev:'iphone'}],['Android: Samsung, Xiaomi, Pixel ועוד',next,{dev:'android'}]];
const LOCKOK='בדיקת נעילה למפעיל (ללא הגבלות SIM)';
// iPhone only: a phone locked to another carrier can't install our eSIM.
const lock=(next,x)=>({h:'בודקים שה-iPhone לא נעול',b:'<p>iPhone שנעול לחברה אחרת לא יכול להתקין eSIM של wecom.</p>'+list(['נכנסים ל<b>הגדרות</b> ואז ל<b>כללי</b>.','לוחצים על <b>מידע</b>.','גוללים למטה עד <b>הגבלה למפעיל מסוים</b>.'])+'<p class="ask">מה כתוב שם?</p>',o:[['ללא הגבלות SIM',next,x],['משהו אחר','eL']]});
const list=(a,t='ol')=>`<${t}>${a.map(x=>`<li>${x}</li>`).join('')}</${t}>`;
const devices=(title,next)=>({h:title,b:'',o:Object.keys(DEV).map(k=>[DEV[k],next,{dev:k}])});

// ---- State ----
let dev=null,tried=[],reason='',hist=[],cur='home',topic='';
let session=null;   // identified (mock): {phone,lineId}
let pend=null;      // the check in progress: {kind,next}
let dx=null;        // the last diagnosis: Diagnosis.diagnose()
let found=[];       // every finding on the way: {title,resolved}
let caseId='';
let sms=false;      // an SMS about a fix was sent to the line
let form={phone:'',err:''};
let runId=0;
const $=id=>document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// Starts a check on the line. Signs in first when needed. next = the guide screen to go on to.
const check=(kind,next,x={})=>()=>go(session?'chk':'idn',{...x,pend:{kind,next}});

function field(id,label,ph,val){const ac=id==='phone'?'tel':'one-time-code';
return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="tel" inputmode="numeric" autocomplete="${ac}" dir="ltr" placeholder="${ph}" value="${val}"></div>`+(form.err?`<p class="err" role="alert">${form.err}</p>`:'')}

function checkRows(cls){return `<ul class="checks" id="ck">${cls.map(([c,t])=>`<li class="${c}">${t}</li>`).join('')}</ul>`}

// The diagnosis card: what was checked, what was found, what was done, and the outcome.
// Shown after a fix: why the line gets an SMS.
const SMSNOTE='<div class="note">שלחנו הודעת SMS למספר הקו על השינוי. כך בעל הקו יודע מה השתנה, ויכול לבטל אם זה לא הוא.</div>';

function dxCard(end){
const rows=dx?dx.checks.map(c=>[c.ok===true?'ok':c.ok===false?'bad':'skip',c.label]):[];
return `<div class="dx"><h2>הדיאגנוזה</h2>`+
(end==='help'&&caseId?`<p><b>מספר פנייה:</b> <span dir="ltr">${caseId}</span></p>`:'')+
(dx?checkRows(rows).replace(' id="ck"',''):'<p>לא בוצעה בדיקה בקו.</p>')+
`<p><b>ממצא:</b> ${findText()}</p>`+
(tried.length?`<p><b>מה כבר נעשה:</b> ${tried.join(', ')}</p>`:'')+
(sms?'<p><b>הודעה לקו:</b> שלחנו SMS למספר הקו עם עדכון על השינוי</p>':'')+
`<p><b>תוצאה:</b> ${end==='help'?'עובר לנציג עם הבדיקות שכבר בוצעו':'התקלה נפתרה'}</p></div>`}

function findText(){
if(!found.length)return dx?'לא נמצאה בעיה בקו':'לא ידוע, הבדיקה בקו לא בוצעה';
return found.map(f=>f.title+(f.resolved?' (טופל)':'')).join(', ')}

const S={
home:()=>({h:'מה מסדרים היום?',b:'<p>נבדוק את הקו שלכם במערכות שלנו, ונמשיך יחד צעד אחרי צעד.</p>',o:[['האינטרנט בטלפון לא עובד','n1',{i:'net',d:'בדיקה בקו, בדיקות מהירות והגדרת APN',topic:'internet'}],['הטלפון לא מתחבר ל-5G',check('g5','g1',{topic:'5g'}),{i:'g5',d:'בדיקה שהחבילה כוללת 5G, והגדרות בטלפון'}],['קיבלתי eSIM ואני רוצה להתקין אותו','e1',{i:'sim',d:'סריקת הקוד, בדיקה בקו והפעלה',topic:'esim'}]]}),
n1:()=>({h:'יש לכם קליטה?',b:'<p>בודקים בפס העליון של הטלפון, ליד הסוללה.</p>',o:[['יש קליטה, אבל אין אינטרנט',check('internet','n2')],['כתוב "אין שירות" או SOS',check('signal','k1')],['אני בחו״ל',check('abroad','a0')]]}),

// ---- Identification: phone number only, matched to a subscriber in the CRM. No code. ----
idn:()=>({h:'נבדוק קודם את הקו שלכם',b:'<p>מקלידים את מספר הטלפון של הקו, ונבדוק במערכות של wecom שהקו פעיל, שאין עליו חסימה ושהחבילה מתאימה.</p>'+field('phone','מספר הטלפון של הקו','05XXXXXXXX',form.phone),o:[['בדיקת הקו',lookup,{main:1}],['לדלג על הבדיקה',pend.next]],run:enter}),

// ---- The check ----
chk:()=>({h:'בודקים את הקו שלכם',b:checkRows(Diagnosis.labels(pend.kind).map((t,i)=>[i?'wait':'run',t]))+'<div id="ckmsg"></div>',o:[],run:runChecks}),
fnd:()=>{const f=dx.finding,PA=Diagnosis.PA,o=[];
if(f.mode==='auto')o.push([f.auto.label,autoFix,{main:1}],['להמשיך לנציג','help',{why:f.why}]);
else if(f.mode==='self')o.push(['לאזור האישי',null,{href:PA,main:1}],['סידרתי, בודקים שוב',recheck],['להמשיך לנציג','help',{why:f.why}]);
else if(f.mode==='buy')o.push(['להמשיך לנציג','help',{main:1,why:f.why}],['לאזור האישי',null,{href:PA}],['הוספתי, בודקים שוב',recheck]);
else if(f.mode==='wait')o.push(['הניוד הסתיים, בודקים שוב',recheck],['להמשיך לנציג','help',{why:f.why}]);
else o.push(['להמשיך לנציג','help',{main:1,why:f.why}],['לסדר משהו אחר','home',{reset:1}]);
return {h:f.title,b:`<p>${f.text}</p>`+checkRows(dx.checks.map(c=>[c.ok===true?'ok':c.ok===false?'bad':'skip',c.label])),o}},

k1:()=>({h:'איזה טלפון יש לכם?',b:'<p>הקו תקין במערכות שלנו. נחבר את הטלפון מחדש לרשת של wecom.</p>',o:PHONES('k2')}),
k2:()=>({h:'מתחברים מחדש לרשת',b:stk('WECOM')+'<p class="ask">חזרה הקליטה?</p>',o:[['כן, הכול עובד','done'],['יש קליטה, אבל אין אינטרנט','n2',{did:'חיבור מחדש לרשת (STK)'}],['עדיין אין קליטה','help',{did:'חיבור מחדש לרשת (STK)',why:'אין קליטה בארץ אחרי תפעול STK'}],['לא מצאתי את התפריט','help',{why:'אין קליטה בארץ, תפריט הסים לא נמצא'}]]}),
a0:()=>({h:'מופיע בטלפון השם Partner?',b:'<p>בודקים את שם הרשת בפס העליון או במסך הנעילה.</p>',o:[['לא, השם Partner לא מופיע','a1'],['כן, כתוב Partner','help',{why:'אין שירות בחו״ל, במכשיר כבר מופיעה זהות פרטנר (לא לבצע STK)'}],['לא בטוחים','help',{why:'אין שירות בחו״ל, לא ברור אם יש במכשיר זהות פרטנר (לבדוק לפני STK)'}]]}),
a1:()=>({h:'איזה טלפון יש לכם?',b:'<p>נחבר אותו לרשת בחו״ל.</p>',o:PHONES('a2')}),
a2:()=>({h:'מתחברים לרשת בחו״ל',b:stk('Roaming')+'<p class="ask">עכשיו זה עובד?</p>',o:[['כן, עובד','done'],['עדיין לא','help',{did:'חיבור לרשת בחו״ל (STK)',why:'אין שירות בחו״ל אחרי תפעול STK'}],['לא מצאתי את התפריט','help',{why:'אין שירות בחו״ל, תפריט הסים לא נמצא'}]]}),
n2:()=>({h:'כמה בדיקות מהירות',b:list(['מכבים את ה-Wi-Fi.','מוודאים שהנתונים הסלולריים פועלים.','יש לכם יותר מקו טלפון אחד? מכבים כל קו אחר מלבד זה של wecom.','מפעילים מצב טיסה לכמה דקות ואז מכבים אותו.','מנסים לפתוח אתר או אפליקציה.'])+'<div class="note">המדריך ימשיך לעבוד גם כשאין אינטרנט. רק אל תסגרו או תרעננו את הדף.</div><p class="ask">עכשיו זה עובד?</p>',o:[['כן, עובד','done'],['עדיין לא','n3',{did:'כיבוי Wi-Fi וקווים אחרים, בדיקת נתונים סלולריים ומצב טיסה'}]]}),
n3:()=>devices('איזה טלפון יש לכם?','v1'),
v1:()=>({h:'בודקים אם יש VPN פעיל',b:'<p>VPN הוא שירות שמעביר את הגלישה דרך שרת אחר, ולפעמים הוא חוסם את האינטרנט.</p>'+list(VPN[dev])+'<div class="note">רק מכבים את ה-VPN, לא מוחקים אותו. ככה אפשר להדליק אותו שוב אחר כך.</div><p class="ask">מה מצאתם?</p>',o:[['אין VPN, או שהוא כבר כבוי','n4',{did:'בדיקת VPN (לא היה פעיל)'}],['כיביתי אותו, ועכשיו זה עובד','doneV',{did:'כיבוי VPN'}],['כיביתי אותו, ועדיין אין אינטרנט','n4',{did:'כיבוי VPN'}]]}),
g1:()=>devices('איזה טלפון יש לכם?','g2'),
g2:()=>dev==='pixel'?{h:'5G ב-Google Pixel? בודקים עם נציג',b:'<p>נציג יבדוק אם אפשר להפעיל 5G בדגם שלכם. כשאתם פונים, כתבו גם איזה דגם יש לכם.</p>',o:[['להמשיך לנציג','help',{main:1,why:'בדיקה אם אפשר להפעיל 5G במכשיר Google Pixel'}],['לסדר משהו אחר','home',{reset:1}]]}:{h:'מפעילים 5G',b:'<p>החבילה שלכם כוללת 5G. עכשיו נוודא שהטלפון מוגדר נכון. 5G עובד רק במקום שיש בו כיסוי 5G.</p>'+list([...G5[dev],'מכבים את ה-Wi-Fi, מחכים דקה ובודקים אם מופיע 5G בפס העליון.'])+'<p class="ask">מופיע 5G?</p>',o:[['כן, מופיע','done'],['עדיין לא','help',{did:'כיבוי חיסכון בסוללה ובחירת רשת 5G',why:'אין 5G אחרי בדיקת ההגדרות'}],['אין לי אפשרות לבחור 5G','help',{why:'אין במכשיר אפשרות לבחור 5G'}]]},
n4:()=>({h:'מגדירים את החיבור לאינטרנט',b:'<p>ההגדרה נקראת APN, והיא מחברת את הטלפון לאינטרנט של wecom. <b>אם אתם בשיחה, סיימו אותה קודם.</b> אי אפשר להגדיר את זה בזמן שיחה.</p>'+list([...APN[dev],'מפעילים מצב טיסה ומכבים אותו.'])+'<p>השמות בתפריט יכולים להיות קצת שונים אצלכם. לא מוצאים? חפשו APN בחיפוש של ההגדרות.</p><p class="ask">עכשיו זה עובד?</p>',o:[['כן, עובד','done'],['עדיין לא',RESET[dev]?'n5':'help',{did:'הגדרת APN',why:'אין גלישה אחרי הגדרת APN'}],['אין לי אפשרות להוסיף או לשנות APN','help',{why:'אין אפשרות לערוך APN במכשיר'}]]}),
n5:()=>({h:'איפוס הגדרות רשת',b:'<p>התמונות והאפליקציות נשארות. סיסמאות Wi-Fi ומכשירי Bluetooth שמורים עלולים להימחק, אז כדאי שהסיסמה תהיה לידכם.</p>'+list(RESET[dev].map(x=>`<b>${x}</b>`))+'<div class="note">בוחרים רק באיפוס הגדרות <b>רשת</b>, לא באיפוס של כל הטלפון.</div><p>אחרי האיפוס בודקים שה-APN עדיין <b dir="ltr">we</b>. אם הוא נמחק, מגדירים אותו שוב.</p><p class="ask">עכשיו זה עובד?</p>',o:[['כן, עובד','done'],['צריך להגדיר שוב APN','n4'],['עדיין לא','help',{did:'איפוס הגדרות רשת',why:'אין גלישה אחרי הגדרת APN ואיפוס רשת'}],['לא רוצה לאפס','help',{why:'אין גלישה אחרי הגדרת APN'}]]}),
e1:()=>({h:'קוד ה-QR הגיע אליכם למייל?',b:'<p>זה ריבוע שחור-לבן ש-wecom שלחה לכתובת המייל שמסרתם.</p>',o:[['כן, הוא אצלי','e2'],['לא מצאתי אותו','e1b'],['כבר סרקתי אותו, וזה לא הצליח','help',{why:'קוד ה-QR כבר נסרק וההתקנה לא הושלמה'}]]}),
e1b:()=>({h:'מחפשים את הקוד',b:list(['בודקים בתיקיית הספאם ובתיקיית קידומי המכירות.','מחפשים במייל את המילה wecom.','בודקים גם בכתובות מייל אחרות שלכם.'],'ul'),o:[['מצאתי','e2'],['הוא לא הגיע','help',{why:'קוד ה-QR לא התקבל במייל'}]]}),
e2:()=>({h:'לפני שסורקים',b:list(['פותחים את הקוד על <b>מסך אחר</b>: מחשב, טאבלט או טלפון נוסף.','מחברים את הטלפון ל-Wi-Fi.','מסיימים שיחות. אי אפשר לסרוק באמצע שיחה.','משאירים את הסים הישן במקום. אם יש לכם eSIM קודם, לא מוחקים אותו עדיין.'],'ul')+'<div class="note">כל קוד מיועד לטלפון אחד ולמספר אחד.</div>',o:[['הכול מוכן','e3',{main:1}]]}),
e3:()=>devices('על איזה טלפון מתקינים?','e4'),
e4:()=>({h:'סורקים את הקוד',b:list([...SCAN[dev],'מחכים עד שהקו החדש מופיע ברשימת הקווים.'])+'<p class="ask">הקו החדש מופיע ברשימה?</p>',o:[['כן, הוא מופיע',check('esim','e5',{did:'התקנת eSIM'})],['הקוד לא נסרק',dev==='iphone'?'e4c':'e4b'],dev==='iphone'?['אין לי אפשרות להוסיף eSIM','e4d']:['אין לי אפשרות להוסיף eSIM','help',{why:'אין במכשיר אפשרות להוסיף eSIM'}],['הקוד נסרק, אבל הקו לא מופיע','help',{why:'קוד ה-QR נסרק וההתקנה לא הושלמה'}]]}),
e4c:()=>lock('e4b',{did:LOCKOK}),
e4d:()=>lock('help',{did:LOCKOK,why:'אין במכשיר אפשרות להוסיף eSIM'}),
eL:()=>({h:'הטלפון נעול לחברה אחרת',b:'<p>כל עוד הוא נעול, אי אפשר להתקין בו eSIM של wecom. פנו לחברה או לחנות שבה קניתם אותו ובקשו לפתוח את הנעילה.</p>',o:[['הנעילה נפתחה, ממשיכים','e4',{main:1}],['צריך עזרה מנציג','help',{why:'ה-iPhone נעול למפעיל אחר (מופיעה הגבלת SIM)'}]]}),
e4b:()=>({h:'הקוד לא נסרק? בודקים ארבעה דברים',b:list(['כל הקוד מופיע על המסך, והוא חד וברור.','הבהירות של המסך עם הקוד גבוהה.','הטלפון מחובר ל-Wi-Fi.','מערכת ההפעלה של הטלפון מעודכנת.'],'ul'),o:[['לנסות לסרוק שוב','e4',{main:1,did:'בדיקת תנאי הסריקה'}],['ניסיתי, עדיין לא נסרק','help',{why:'קוד ה-QR לא נסרק'}]]}),
e5:()=>({h:'מפעילים את הקו',b:'<p>הבדיקה הראתה שהקו עוד לא הופעל. ההפעלה נעשית באזור האישי <b>באתר wecom</b>.</p>'+list(['נכנסים ל<a href="https://service.we-com.co.il/he/personal-area" target="_blank" rel="noopener">אזור האישי</a>.','בוחרים <b>הפעלת SIM</b> ואז <b dir="ltr">eSIM</b>.','ממלאים מספר טלפון, תעודת זהות ו-4 ספרות אחרונות של אמצעי התשלום.','עוברים אלינו מחברה אחרת? אם מופיעה בחירת מועד, בוחרים מתי לעבור.','מסיימים את ההפעלה.']),o:[['הפעלתי','e6',{main:1,did:'הפעלה באזור האישי'}],['ההפעלה לא הצליחה','help',{why:'ההפעלה באזור האישי לא הושלמה'}]]}),
e6:()=>({h:'בודקים שהכול עובד',b:(dx&&dx.flags.alreadyActive?'<p>הבדיקה הראתה שהקו כבר פעיל, אז אין צורך להפעיל אותו.</p>':'')+list(['אם הסים הישן עדיין פועל, מחכים עד שהקליטה בו נעלמת. בחרתם מועד מעבר? זה יקרה במועד הזה.',LINE[dev]||LINE.other,'מכבים את הטלפון ומדליקים אותו.','מכבים Wi-Fi ובודקים גלישה, שיחה והודעה.'])+'<p class="ask">הכול עובד?</p>',o:[['כן, הכול עובד','done'],['יש קליטה, אבל אין אינטרנט','v1'],['אין קליטה','help',{why:'eSIM הותקן והופעל, אין קליטה'}]]}),
done:()=>({h:'מעולה, מסודר!',b:'<p>כיביתם Wi-Fi או קו נוסף? אפשר להדליק אותם בחזרה.</p>'+dxCard('done'),o:[['לסדר עוד משהו','home',{reset:1}]]}),
doneV:()=>({h:'מעולה, מסודר!',b:'<p>ה-VPN הוא שחסם את האינטרנט. אם תדליקו אותו שוב, התקלה יכולה לחזור.</p>'+dxCard('done'),o:[['לסדר עוד משהו','home',{reset:1}]]}),
help:()=>({h:'מכאן נציג ימשיך איתכם',b:'<p>פתחנו לכם פנייה עם כל מה שכבר בדקנו, כדי שלא תצטרכו להתחיל מהתחלה.</p>'+dxCard('help')+'<pre id="sum" class="sr" aria-hidden="true"></pre>',o:[['העתקת הסיכום','copy',{main:1}],['להתחיל מחדש','home',{reset:1}]]})};

// ---- Sign-in actions ----
function enter(m){const i=m.querySelector('input');if(!i)return;i.focus();i.addEventListener('keydown',e=>{if(e.key==='Enter')m.querySelector('.opt.main').click()})}
async function lookup(b){form.phone=$('phone').value.replace(/\D/g,'');b.disabled=true;b.textContent='מחפשים את הקו...';
const r=await api.identify(form.phone);
if(!r.ok){form.err=r.error==='not_found'?'לא מצאנו קו של wecom במספר הזה. בדקו את המספר ונסו שוב.':'מספר הטלפון צריך להיות 10 ספרות ולהתחיל ב-05.';render();$('phone').focus();return}
form.err='';session={phone:form.phone,lineId:r.lineId};go('chk',{replace:1})}

// Safe fix by the wizard: switches one allowed setting on, then checks the line again.
async function autoFix(b){const f=dx.finding;b.disabled=true;b.textContent='מדליקים...';
const r=await api.fix(f.auto.setting);
if(!r.ok){go('help',{why:f.why+' (ההדלקה מהאשף לא הצליחה)'});return}
if(!tried.includes(f.auto.did))tried.push(f.auto.did);if(r.sms)sms=true;go('chk',{replace:1})}

// ---- Running the checks: one row at a time, then the finding or "all fine" ----
async function runChecks(){const id=runId,lis=[...document.querySelectorAll('#ck li')];
const d=await api.diagnostics(pend.kind);if(id!==runId)return;
const r=Diagnosis.diagnose(pend.kind,d);
for(let i=0;i<r.checks.length;i++){const c=r.checks[i];if(i)lis[i].className='run';await wait(400);if(id!==runId)return;
lis[i].className=c.ok===true?'ok':c.ok===false?'bad':'skip';if(c.ok===false){for(const l of lis.slice(i+1))l.className='skip';break}}
dx=r;
if(r.finding){if(!found.some(f=>f.title===r.finding.title))found.push({title:r.finding.title,resolved:false});await wait(600);if(id===runId)go('fnd',{replace:1});return}
found.forEach(f=>f.resolved=true);
const next=r.flags.alreadyActive?'e6':pend.next;
$('ckmsg').innerHTML='<div class="note">הקו תקין במערכות שלנו. ממשיכים לבדיקות בטלפון.</div>'+(sms?SMSNOTE:'');
addOpts($('main'),[['ממשיכים',next,{main:1,replace:1}]]);$('main').querySelector('.opt.main').focus()}

function recheck(){const f=dx.finding;if(f.fixDid&&!tried.includes(f.fixDid))tried.push(f.fixDid);api.resolve(f.check);go('chk',{replace:1})}

// ---- Rendering ----
function addOpts(m,o){const box=m.querySelector('.opts');
for(const [t,to,x={}] of o){let b;
if(x.href){b=document.createElement('a');b.href=x.href;b.target='_blank';b.rel='noopener'}
else{b=document.createElement('button');b.type='button';b.onclick=()=>to==='copy'?copy(b):typeof to==='function'?to(b):go(to,x)}
b.className='opt'+(x.main?' main':'');
if(x.i){b.classList.add('rich');b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[x.i]}</svg><span><strong>${t}</strong><small>${x.d}</small></span>`}else b.textContent=t;
box.append(b)}}

function summary(){const a=[];if(caseId)a.push('מספר פנייה: '+caseId);if(reason)a.push('תיאור תקלה: '+reason);
if(dev)a.push('סוג מכשיר: '+(DEV[dev]||'Android'));if(tried.length)a.push('מה כבר ניסיתי: '+tried.join(', '));if(sms)a.push('נשלח SMS לקו על השינוי');
if(dx)a.push('בדיקות בקו: '+dx.checks.filter(c=>c.run).map(c=>(c.ok?'✓ ':'✗ ')+c.label).join(' | '));
a.push('ממצא: '+findText());return a.join('\n')}

function render(){const s=S[cur](),m=$('main');m.className=/<[ou]l|<pre|class="(dx|field)"/.test(s.b)?'':'short';
m.innerHTML=`<h1 tabindex="-1">${s.h}</h1>${s.b.replace(/(ה-)?Wi-Fi/g,'<span class="nw">$&</span>')}<div class="opts"></div>`;
addOpts(m,s.o);
if(cur==='help'){$('sum').textContent=summary();
const p=document.createElement('p');p.className='wa';p.innerHTML='תודה שפניתם ל-<span dir="ltr">wecom</span>. את הסיכום אפשר לשלוח לנו בוואטסאפ: <a target="_blank" rel="noopener" dir="ltr">051-5445444</a>';
const a=p.querySelector('a');a.href='https://api.whatsapp.com/send?phone=972515445444&text='+encodeURIComponent('הגעתי מאשף הבדיקות\n'+summary());a.setAttribute('aria-label','שליחת הסיכום בוואטסאפ למספר 051-5445444');m.append(p)}
$('back').hidden=!hist.length;
if(s.run)s.run(m)}

function go(to,x={}){
if(!x.replace)hist.push({cur,dev,tried:[...tried],reason,dx,pend,found:found.map(f=>({...f})),caseId,sms});
if(x.reset){dev=null;tried=[];reason='';hist=[];dx=null;pend=null;found=[];caseId='';topic='';sms=false}
if(x.topic)topic=x.topic;if(x.pend)pend=x.pend;if(x.dev)dev=x.dev;if(x.did&&!tried.includes(x.did))tried.push(x.did);if(x.why)reason=x.why;
if(to==='help'){const c=api.openCase({topic,reason,device:dev,tried:[...tried],checks:dx?dx.checks:null,finding:findText(),sms});
if(c&&c.then){caseId='';c.then(id=>{caseId=id;if(cur==='help'&&id)render()})}else caseId=c}
cur=to;show()}

function show(){runId++;render();scrollTo(0,0);document.querySelector('h1').focus()}
async function copy(b){try{await navigator.clipboard.writeText(summary());b.textContent='הועתק'}catch(e){getSelection().selectAllChildren($('sum'));b.textContent='הסיכום מסומן, אפשר להעתיק'}}
// Back skips the sign-in screens once the customer is signed in.
$('back').onclick=()=>{while(session&&hist.length>1&&/^idn$/.test(hist[hist.length-1].cur))hist.pop();({cur,dev,tried,reason,dx,pend,found,caseId,sms}=hist.pop());form.err='';show()};

// ---- Demo bar: choose what the mock line returns ----
(function(){const sel=$('scn'),q=new URLSearchParams(location.search).get('s');
for(const [k,v] of Object.entries(api.SCENARIOS)){const o=document.createElement('option');o.value=k;o.textContent=v.label;sel.append(o)}
let start=q||'ok';try{start=q||localStorage.getItem('wizard:scenario')||'ok'}catch(e){}
if(api.live){start=q||'ok';const h=document.querySelector('.demo-hint');if(h)h.innerHTML='מחובר לשרת. מספרי בדיקה: <b dir="ltr">0520000001</b> עד <b dir="ltr">0520000014</b>'}
api.setScenario(start);sel.value=api.scenario;
sel.onchange=()=>{api.setScenario(sel.value);try{localStorage.setItem('wizard:scenario',sel.value)}catch(e){}}})();

render();

const $ = s => document.querySelector(s);
const app = $('#app');

const renderPlanBody = txt => esc(txt).replace(/(https?:\/\/[^\s<]+)/g, u =>
  `<a href="${u}" target="_blank" rel="noopener" class="btn small ghost" style="margin:2px 4px">🎥 فيديو</a>`);

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let lang = 'ar';
try { lang = localStorage.getItem('pt_lang') || 'ar'; } catch {}
let token = null, me = null, current = null, tab = 'plans', coachTab = 'overview', authMode = 'login';
let clientQuery = '', clientFilter = 'all', editingPlanId = null;
let packages = [], siteSettings = {}, restInterval = null, restLeft = 90;
try { token = localStorage.getItem('pt_token'); } catch {}
const setToken = t => { token = t; try { t ? localStorage.setItem('pt_token', t) : localStorage.removeItem('pt_token'); } catch {} };

const PLAN_TEMPLATES = {
  push: { kind: 'workout', title: 'يوم الصدر والكتف والتراي (Push)', body: 'Barbell Bench Press - 4×8-10 - 90s\nIncline Dumbbell Press - 3×10-12 - 75s\nOverhead Press - 3×8-10 - 90s\nCable Lateral Raise - 3×12-15 - 60s\nTriceps Rope Pushdown - 3×12 - 60s' },
  pull: { kind: 'workout', title: 'يوم الظهر والباي (Pull)', body: 'Lat Pulldown - 4×10-12 - 90s\nSeated Cable Row - 3×10-12 - 75s\nSingle Arm DB Row - 3×10 - 75s\nFace Pulls - 3×15 - 60s\nIncline DB Curl - 3×12 - 60s' },
  legs: { kind: 'workout', title: 'يوم الأرجل والبطن (Legs)', body: 'Squat / Leg Press - 4×8-10 - 120s\nRomanian Deadlift - 3×10 - 90s\nLeg Extension - 3×12-15 - 60s\nStanding Calf Raise - 4×15 - 60s\nPlank - 3×45s' },
  diet: { kind: 'nutrition', title: 'نظام تنشيف متوازن', body: 'الفطار: 3 بيضات + 50 جم شوفان + موزة\nالغداء: 200 جم صدور دجاج + 150 جم أرز + سلطة خضراء\nسناك: زبادي يوناني + تفاحة\nالعشاء: علبة تونة مصفاة + 2 توست بني + خضار' }
};

const I18N = {
  ar: {
    brandTitle: 'COACH YOUSSEF KAMAR', brandSub: 'YK ONLINE COACHING',
    navMe: 'حسابي', navOut: 'خروج', navLogin: 'دخول',
    heroBadge: 'TRAIN • FOCUS • TRANSFORM',
    heroTitle: 'جسمك.. هدفك.. <span>ومهمتنا نوصل له سوا</span>',
    heroDesc: 'برنامج تمرين وتغذية مفصّل على حسب جسمك وهدفك، مع متابعة أسبوعية وبروفايل خاص بك على المنصة.',
    heroPts: ['خطة تمرين مخصصة', 'بناء عضلات وخسارة دهون', 'متابعة أسبوعية 1:1', 'نتائج حقيقية ومستمرة'],
    startNow: 'ابدأ رحلتك الآن', viewPkgs: 'استعرض الباقات',
    transformsTitle: 'نتائج وتحولات حقيقية', feedbackTitle: 'آراء العملاء بعد التجربة', pkgsTitle: 'باقات التدريب الأونلاين',
    askCoach: 'السعر عند الكوتش', egp: 'ج.م', days: 'يوم', subscribe: 'اشترك الآن',
    authTitle: 'أهلاً بك في YK Coaching', authSub: 'سجّل دخول أو اعمل حساب جديد عشان تبدأ رحلتك',
    tabLogin: 'دخول', tabRegister: 'حساب جديد',
    nameLbl: 'الاسم بالكامل', phoneLbl: 'رقم الموبايل (أرقام إنجليزي)', passLbl: 'الباسورد', passHint: '8 حروف أو أرقام على الأقل',
    btnLogin: 'دخول للحساب', btnRegister: 'إنشاء حساب جديد',
    coachTabs: { overview: 'نظرة عامة', clients: 'العملاء', packages: 'الباقات والعروض', settings: 'محتوى الموقع', account: 'الحساب' },
    kpiTotal: 'إجمالي العملاء', kpiActive: 'مشتركين نشطين', kpiPending: 'طلبات معلّقة', kpiExp: 'تنتهي خلال 7 أيام',
    searchPh: 'ابحث بالاسم أو الرقم...', fAll: 'الكل', fPending: 'معلّق', fActive: 'مفعّل', fNone: 'بدون اشتراك',
    openProfile: 'فتح البروفايل', waChat: 'واتساب', approve: 'تفعيل', reject: 'رفض', extend30: '+30 يوم',
    noSub: 'بدون اشتراك', addPkg: 'إضافة باقة جديدة', save: 'حفظ', hide: 'إخفاء', show: 'إظهار', hiddenTag: 'مخفية',
    siteSettings: 'تعديل محتوى الموقع وروابط التواصل', heroTitleLbl: 'عنوان الموقع', heroDescLbl: 'الوصف تحت العنوان',
    waUrlLbl: 'رابط واتساب', igUrlLbl: 'رابط إنستجرام', fbUrlLbl: 'رابط فيسبوك',
    myAccount: 'إعدادات الحساب', curPass: 'الباسورد الحالي', newPass: 'الباسورد الجديد', changePass: 'تغيير الباسورد',
    passChanged: 'تم تغيير الباسورد وتسجيل خروج الأجهزة القديمة',
    tabs: { plans: 'البرنامج', progress: 'المتابعة', files: 'الملفات', chat: 'الشات', info: 'بياناتي', sub: 'الاشتراك', account: 'الحساب' },
    workout: 'تمرين', nutrition: 'تغذية', add: 'إضافة', edit: 'تعديل', cancel: 'إلغاء', del: 'حذف',
    templatesLbl: 'قوالب سريعة بضغطة واحدة:', noPlans: 'لسه مفيش برنامج.', plansLocked: 'البرنامج بيظهر بعد تفعيل الاشتراك.',
    restTitle: 'مؤقت الراحة', restStart: 'بدأت الراحة', restDone: 'يلا المجموعة الجاية 💪', pause: 'إيقاف',
    weightPh: 'الوزن (كجم)', waistPh: 'محيط الوسط (اختياري)', notesPh: 'ملاحظات الأسبوع', logBtn: 'تسجيل القياس',
    chartTitle: 'تطور الوزن (كجم)', noChecks: 'لسه مفيش قياسات مسجلة.',
    uploadBtn: 'رفع ملف (JPG/PNG/PDF حتى 5MB)', download: 'تحميل', msgPh: 'اكتب رسالتك هنا...', send: 'إرسال', reload: 'تحديث',
    goalLbl: 'هدفك التدريبي', healthQ: 'هل عندك مرض قلب أو ضغط أو سكر، دوخة أو ألم في الصدر، إصابة، أو بتاخد أدوية؟ اكتب التفاصيل هنا.',
    resetClientPass: 'باسورد جديد للعميل',
    subNote: 'حوّل InstaPay أو فودافون كاش بعد التأكيد مع الكوتش على واتساب (من الأيقونة تحت)، وارفع صورة الإيصال (إجباري).',
    sendReq: 'إرسال طلب الاشتراك', receiptReq: 'لازم ترفع صورة إيصال التحويل',
    saved: 'تم الحفظ بنجاح', sessionExp: 'سجّل دخول تاني', errGeneric: 'حصل خطأ، حاول تاني', rateLimit: 'استنى دقيقة وجرب تاني',
    states: { pending: 'قيد المراجعة', active: 'مفعّل', rejected: 'مرفوض' },
    stepsTitle: 'إزاي بنشتغل معاك؟ (4 خطوات بسيطة)',
    steps: [
      { n: '1', t: 'اختر باقتك وسجّل حسابك', d: 'اعمل حساب في دقيقة، اختار الباقة المناسبة، وابعت إيصال التحويل لتفعيل بروفايلك.' },
      { n: '2', t: 'تقييم شامل واستمارة صحية', d: 'بنراجع هدفك، سنك، وزنك، جدول يومك، وأي إصابات أو ملاحظات صحية (PAR-Q+).' },
      { n: '3', t: 'استلم خطتك المخصصة', d: 'الكوتش يرفع لك برنامج تمرين وتغذية مفصّل ليك على بروفايلك الخاص مع كل التفاصيل.' },
      { n: '4', t: 'متابعة أسبوعية وتعديل مستمر', d: 'تسجّل وزنك ومقاساتك كل أسبوع، ونتواصل معاك على الشات لتعديل الخطة حسب استجابتك.' }
    ],
    faqTitle: 'أسئلة شائعة قبل ما تبدأ',
    faqs: [
      { q: 'هل لازم أكون مشترك في جيم؟', a: 'الأفضل جيم عشان التطور في الأوزان يكون أسرع، لكن لو هتتمرن في البيت نقدر نصمم لك جدول مناسب بالأدوات المتاحة عندك.' },
      { q: 'إزاي بدفع الاشتراك؟', a: 'الدفع حالياً تحويل يدوي عن طريق InstaPay أو فودافون كاش بعد التأكيد مع الكوتش على واتساب، وترفع صورة الإيصال جوه بروفايلك فيتم التفعيل.' },
      { q: 'الخطة بتتحدّث كل قد إيه؟', a: 'التقييم (Check-in) أسبوعي، وأي تعديل في التمرين أو السعرات بيتعمل فوراً حسب تطور جسمك والتزامك.' },
      { q: 'لو عندي إصابة في الظهر أو الركبة؟', a: 'اكتب التفاصيل في قسم "بياناتي" (الاستبيان الصحي) قبل ما تبدأ، وهيتظبط لك تمارين بديلة وآمنة مناسبة لحالتك.' }
    ],
    ctaBannerTitle: 'جاهز تبدأ التغيير الحقيقي؟',
    ctaBannerSub: 'خطوتك الأولى بتبدأ النهاردة — سجّل حسابك وخلينا نبني أفضل نسخة منك.',
    capTrans: ['تحول شهرين', 'نتيجة أبطال', 'تم الإنجاز']
  },
  en: {
    brandTitle: 'COACH YOUSSEF KAMAR', brandSub: 'YK ONLINE COACHING',
    navMe: 'Account', navOut: 'Logout', navLogin: 'Login',
    heroBadge: 'TRAIN • FOCUS • TRANSFORM',
    heroTitle: 'Your Body. Your Goals. <span>My Mission.</span>',
    heroDesc: 'Personalized workout and nutrition plans built for your goal, with weekly check-ins and your own private client portal.',
    heroPts: ['Personalized workout plan', 'Strength & fat loss', '1-on-1 weekly follow-up', 'Results that last'],
    startNow: 'Start Your Journey', viewPkgs: 'View Packages',
    transformsTitle: 'Real Transformations', feedbackTitle: 'Client Feedback', pkgsTitle: 'Coaching Packages',
    askCoach: 'Contact for price', egp: 'EGP', days: 'days', subscribe: 'Subscribe Now',
    authTitle: 'Welcome to YK Coaching', authSub: 'Sign in or create a new account to get started',
    tabLogin: 'Login', tabRegister: 'Create Account',
    nameLbl: 'Full Name', phoneLbl: 'Phone Number (digits)', passLbl: 'Password', passHint: 'At least 8 characters',
    btnLogin: 'Sign In', btnRegister: 'Create Account',
    coachTabs: { overview: 'Overview', clients: 'Clients', packages: 'Packages & Offers', settings: 'Site CMS', account: 'Account' },
    kpiTotal: 'Total Clients', kpiActive: 'Active Subs', kpiPending: 'Pending', kpiExp: 'Expiring ≤7d',
    searchPh: 'Search name or phone...', fAll: 'All', fPending: 'Pending', fActive: 'Active', fNone: 'No Sub',
    openProfile: 'Open Profile', waChat: 'WhatsApp', approve: 'Approve', reject: 'Reject', extend30: '+30 days',
    noSub: 'No subscription', addPkg: 'Add New Package', save: 'Save', hide: 'Hide', show: 'Show', hiddenTag: 'Hidden',
    siteSettings: 'Edit Site Content & Social Links', heroTitleLbl: 'Hero Headline', heroDescLbl: 'Hero Subtitle',
    waUrlLbl: 'WhatsApp URL', igUrlLbl: 'Instagram URL', fbUrlLbl: 'Facebook URL',
    myAccount: 'Account Settings', curPass: 'Current Password', newPass: 'New Password', changePass: 'Change Password',
    passChanged: 'Password updated and old sessions revoked',
    tabs: { plans: 'Plans', progress: 'Progress', files: 'Files', chat: 'Chat', info: 'Profile', sub: 'Plan', account: 'Account' },
    workout: 'Workout', nutrition: 'Nutrition', add: 'Add', edit: 'Edit', cancel: 'Cancel', del: 'Delete',
    templatesLbl: 'One-tap templates:', noPlans: 'No plans assigned yet.', plansLocked: 'Plans appear once your subscription is active.',
    restTitle: 'Rest Timer', restStart: 'Rest started', restDone: 'Time for the next set! 💪', pause: 'Stop',
    weightPh: 'Weight (kg)', waistPh: 'Waist (optional)', notesPh: 'Weekly notes', logBtn: 'Log Check-in',
    chartTitle: 'Weight Progress (kg)', noChecks: 'No check-ins logged yet.',
    uploadBtn: 'Upload (JPG/PNG/PDF max 5MB)', download: 'Download', msgPh: 'Write your message...', send: 'Send', reload: 'Refresh',
    goalLbl: 'Training Goal', healthQ: 'Any heart/BP/diabetes conditions, dizziness or chest pain, injuries, or medications? Note details here.',
    resetClientPass: 'New client password',
    subNote: 'Transfer via InstaPay or Vodafone Cash after confirming via the WhatsApp icon below, then upload the receipt (required).',
    sendReq: 'Submit Request', receiptReq: 'Please attach the transfer receipt',
    saved: 'Saved successfully', sessionExp: 'Please sign in again', errGeneric: 'Something went wrong', rateLimit: 'Please wait a minute and retry',
    states: { pending: 'Pending', active: 'Active', rejected: 'Rejected' },
    stepsTitle: 'How Coaching Works (4 Simple Steps)',
    steps: [
      { n: '1', t: 'Pick a Plan & Sign Up', d: 'Create your account in a minute, choose your package, and upload your transfer receipt.' },
      { n: '2', t: 'Full Intake & PAR-Q+', d: 'We review your goals, stats, schedule, and any injuries or health notes.' },
      { n: '3', t: 'Get Your Custom Plan', d: 'Your coach uploads a personalized workout and nutrition plan right to your profile.' },
      { n: '4', t: 'Weekly Check-ins & Updates', d: 'Log weekly weight and notes, chat directly, and get ongoing adjustments as you progress.' }
    ],
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      { q: 'Do I need a gym membership?', a: 'A gym gives the best resistance variety, but we can also build a home workout based on your available equipment.' },
      { q: 'How do I pay for my subscription?', a: 'Payments are handled manually via InstaPay or Vodafone Cash after confirming on WhatsApp, then upload the receipt in your profile.' },
      { q: 'How often is my plan updated?', a: 'Check-ins happen weekly, and workouts or calories are adjusted whenever your progress requires it.' },
      { q: 'What if I have an injury?', a: 'Share the details in your Profile health form before starting so we tailor safe exercise alternatives.' }
    ],
    ctaBannerTitle: 'Ready for a Real Transformation?',
    ctaBannerSub: 'Your first step starts today — create your account and let us build your strongest self.',
    capTrans: ['2 Months Transformation', 'Champion Result', 'Done!']
  }
};

const T = () => I18N[lang];
const applySettingsToDom = () => {
  if (siteSettings.waUrl) $('#foot-wa').href = siteSettings.waUrl;
  if (siteSettings.igUrl) $('#foot-ig').href = siteSettings.igUrl;
  if (siteSettings.fbUrl) $('#foot-fb').href = siteSettings.fbUrl;
  if (siteSettings.accentColor) {
    document.documentElement.style.setProperty('--gold-bright', siteSettings.accentColor);
    document.documentElement.style.setProperty('--gold', siteSettings.accentColor);
  }
};
const applyLang = () => {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('#lang-toggle').textContent = lang === 'ar' ? 'EN' : 'عربي';
  $('#brand-title').textContent = siteSettings.brandTitle || T().brandTitle;
  $('#brand-sub').textContent = T().brandSub;
  applySettingsToDom();
};

const toast = m => {
  const t = $('#toast'); t.textContent = m; t.style.display = 'block';
  clearTimeout(toast._tm); toast._tm = setTimeout(() => t.style.display = 'none', 3200);
};

async function api(path, body, method) {
  const form = body instanceof FormData;
  const r = await fetch('/api' + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(body && !form && { 'Content-Type': 'application/json' }) },
    body: form ? body : body && JSON.stringify(body)
  });
  if (r.status === 401) { setToken(null); me = null; location.hash = 'login'; throw new Error(T().sessionExp); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || (r.status === 429 ? T().rateLimit : T().errGeneric));
  return data;
}

function onSubmit(sel, fn) {
  document.querySelectorAll(sel).forEach(f => f.onsubmit = async e => {
    e.preventDefault();
    const b = f.querySelector('button[type="submit"], button:not([type])');
    if (b) b.disabled = true;
    try { await fn(Object.fromEntries(new FormData(f)), f); }
    catch (x) { toast(x.message); }
    if (b) b.disabled = false;
  });
}
const onClick = (sel, fn) => document.querySelectorAll(sel).forEach(b => b.onclick = async () => {
  try { await fn(b.dataset, b); } catch (x) { toast(x.message); }
});
const dateFmt = d => d ? new Date(d.endsWith('Z') ? d : d + 'Z').toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') : '';
const fmtTimer = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const openLightbox = src => { $('#lightbox-img').src = src; $('#lightbox').classList.remove('hidden'); };
$('#lightbox-close').onclick = () => $('#lightbox').classList.add('hidden');
$('#lightbox').onclick = e => { if (e.target.id === 'lightbox') $('#lightbox').classList.add('hidden'); };
async function refreshApp() {
  const logo = document.querySelector('#brand-refresh .brand-logo');
  if (logo) {
    logo.classList.remove('spinning');
    void logo.offsetWidth;
    logo.classList.add('spinning');
    setTimeout(() => logo.classList.remove('spinning'), 700);
  }
  await Promise.all([
    api('/packages').then(p => packages = p).catch(() => {}),
    api('/settings').then(s => siteSettings = s || {}).catch(() => {}),
    loadNotifications()
  ]);
  await route();
}
const brandEl = $('#brand-refresh');
if (brandEl) brandEl.onclick = e => {
  e.preventDefault();
  refreshApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const lb = $('#lightbox');
  if (lb && !lb.classList.contains('hidden')) { lb.classList.add('hidden'); return; }
  if (notifPanel && !notifPanel.classList.contains('hidden')) { notifPanel.classList.add('hidden'); return; }
  if (location.hash === '#login') { location.hash = ''; }
});
$('#lang-toggle').onclick = () => {
  lang = lang === 'ar' ? 'en' : 'ar';
  try { localStorage.setItem('pt_lang', lang); } catch {}
  applyLang(); route();
};

function renderBottomNav(mode, activeKey) {
  const bn = $('#bottom-nav');
  if (!mode) { bn.classList.add('hidden'); document.body.classList.remove('has-bottom-nav'); return; }
  const t = T();
  const items = mode === 'coach'
    ? [
        { k: 'overview', ico: '📊', lbl: lang === 'ar' ? 'الإحصائيات' : 'Stats' },
        { k: 'clients', ico: '👥', lbl: t.coachTabs.clients },
        { k: 'packages', ico: '🏷️', lbl: lang === 'ar' ? 'الباقات' : 'Packages' },
        { k: 'settings', ico: '⚙️', lbl: lang === 'ar' ? 'الموقع' : 'CMS' },
        { k: 'account', ico: '🔐', lbl: t.coachTabs.account }
      ]
    : [
        { k: 'plans', ico: '🏋️', lbl: t.tabs.plans },
        { k: 'progress', ico: '📈', lbl: t.tabs.progress },
        { k: 'files', ico: '📁', lbl: t.tabs.files },
        { k: 'chat', ico: '💬', lbl: t.tabs.chat },
        { k: 'sub', ico: '💳', lbl: t.tabs.sub }
      ];
  bn.innerHTML = items.map(it => `<button type="button" class="bnav-btn ${activeKey === it.k ? 'on' : ''}" data-bnav="${it.k}"><span class="ico">${it.ico}</span><span>${it.lbl}</span></button>`).join('');
  bn.classList.remove('hidden');
  document.body.classList.add('has-bottom-nav');
  onClick('[data-bnav]', d => {
    if (mode === 'coach') { coachTab = d.bnav; coachList(); }
    else { tab = d.bnav; profile(current?.user?.id || me.id); }
  });
}

function buildWeightSvg(checkins) {
  if (!checkins || checkins.length < 2) return '';
  const pts = [...checkins].reverse();
  const ws = pts.map(p => +p.weight);
  const min = Math.min(...ws) - 1, max = Math.max(...ws) + 1;
  const W = 520, H = 160, pad = 26;
  const coords = pts.map((p, i) => {
    const x = pad + (i / (pts.length - 1)) * (W - pad * 2);
    const y = H - pad - (((+p.weight - min) / (max - min || 1)) * (H - pad * 2));
    return { x, y, w: p.weight, d: dateFmt(p.at) };
  });
  const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `${coords[0].x.toFixed(1)},${H - pad} ${poly} ${coords[coords.length - 1].x.toFixed(1)},${H - pad}`;
  return `
    <div class="chart-box">
      <b style="font-size:13px">${T().chartTitle}</b>
      <svg viewBox="0 0 ${W} ${H}" aria-label="Weight progress chart">
        <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5b82e" stop-opacity="0.35"/><stop offset="100%" stop-color="#f5b82e" stop-opacity="0"/></linearGradient></defs>
        <polygon points="${area}" fill="url(#wg)"></polygon>
        <polyline points="${poly}" fill="none" stroke="#f5b82e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></polyline>
        ${coords.map(c => `<circle cx="${c.x}" cy="${c.y}" r="4.5" fill="#fff" stroke="#f5b82e" stroke-width="2"></circle><text x="${c.x}" y="${c.y - 10}" fill="#f5b82e" font-size="11" font-weight="700" text-anchor="middle">${c.w}</text>`).join('')}
      </svg>
    </div>`;
}

function home() {
  renderBottomNav(null);
  const t = T();
  const hTitle = siteSettings.heroTitle ? esc(siteSettings.heroTitle) : t.heroTitle;
  const hDesc = siteSettings.heroDesc || t.heroDesc;
  const hBadge = siteSettings.heroBadge || t.heroBadge;
  const hPts = siteSettings.heroPts ? siteSettings.heroPts.split('\n').map(x => x.trim()).filter(Boolean) : t.heroPts;
  const faqsList = siteSettings.faqsText
    ? siteSettings.faqsText.split('\n').map(l => l.split('|')).filter(a => a.length >= 2).map(([q, a]) => ({ q: q.trim(), a: a.trim() }))
    : t.faqs;
  const stepsList = siteSettings.stepsText
    ? siteSettings.stepsText.split('\n').map(l => l.split('|')).filter(a => a.length >= 2).map(([st, sd], idx) => ({ n: String(idx + 1), t: st.trim(), d: sd.trim() }))
    : t.steps;
  const promoOn = siteSettings.promoActive === '1' && (siteSettings.promoText || '').trim();
  const sStepsTitle = siteSettings.stepsTitle || t.stepsTitle;
  const sTransTitle = siteSettings.transformsTitle || t.transformsTitle;
  const sFeedTitle = siteSettings.feedbackTitle || t.feedbackTitle;
  const sPkgsTitle = siteSettings.pkgsTitle || t.pkgsTitle;
  const sFaqTitle = siteSettings.faqTitle || t.faqTitle;
  const ctaTitle = siteSettings.ctaTitle || t.ctaBannerTitle;
  const ctaSub = siteSettings.ctaSub || t.ctaBannerSub;
  const transforms = [
    { src: 'img/transform-1.jpg', cap: siteSettings.cap1 || t.capTrans[0] },
    { src: 'img/transform-2.jpg', cap: siteSettings.cap2 || t.capTrans[1] },
    { src: 'img/transform-3.jpg', cap: siteSettings.cap3 || t.capTrans[2] }
  ];
  const feedbacks = ['img/feedback-1.jpg', 'img/feedback-2.jpg', 'img/feedback-3.jpg', 'img/feedback-4.jpg'];

  app.innerHTML = `
    ${promoOn ? `<div class="promo-bar"><div class="promo-bar-content"><span class="promo-tag">${esc(siteSettings.promoTag || (lang === 'ar' ? 'عرض خاص' : 'OFFER'))}</span><span class="promo-bar-text">${esc(siteSettings.promoText)}</span></div><a class="btn small" href="#pkgs">${esc(siteSettings.promoBtn || (lang === 'ar' ? 'احجز العرض' : 'Claim'))}</a></div>` : ''}
    <section class="hero">
      <div>
        <span class="hero-badge">${esc(hBadge)}</span>
        <h1>${hTitle}</h1>
        <p>${esc(hDesc)}</p>
        <ul class="hero-list">${hPts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="hero-cta">
          <button type="button" class="btn" id="hero-start">${t.startNow}</button>
          <button type="button" class="btn ghost" id="hero-pkgs">${t.viewPkgs}</button>
        </div>
      </div>
      <div class="hero-poster"><img src="img/poster.webp" alt="YK Online Coaching" data-zoom="img/poster.webp" /></div>
    </section>

    <h2 class="section-title">${esc(sStepsTitle)}</h2>
    <div class="steps-grid">
      ${stepsList.map(s => `<div class="step-card"><div class="step-num">${s.n}</div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div>`).join('')}
    </div>

    <h2 class="section-title">${esc(sTransTitle)}</h2>
    <div class="gallery-grid">
      ${transforms.map(x => `<div class="media-card" data-zoom="${x.src}"><img src="${x.src}" alt="${esc(x.cap)}" loading="lazy" /><div class="media-caption">${esc(x.cap)}</div></div>`).join('')}
    </div>

    <h2 class="section-title">${esc(sFeedTitle)}</h2>
    <div class="feedback-grid">
      ${feedbacks.map((src, i) => `<div class="media-card" data-zoom="${src}"><img src="${src}" alt="Feedback ${i + 1}" loading="lazy" /></div>`).join('')}
    </div>

    <h2 class="section-title" id="pkgs">${esc(sPkgsTitle)}</h2>
    <div class="grid">
      ${packages.map(p => {
        const hasDisc = p.price != null && p.oldPrice != null && +p.oldPrice > +p.price;
        const pct = hasDisc ? Math.round(((+p.oldPrice - +p.price) / +p.oldPrice) * 100) : 0;
        return `
        <div class="card pkg-card">
          <div>
            <div class="pkg-head">
              <h3 style="font-size:1.2rem;font-weight:900">${esc(p.name)}</h3>
              ${p.badge ? `<span class="pkg-badge">${esc(p.badge)}</span>` : ''}
            </div>
            <p class="mute" style="margin-top:6px;font-size:0.93rem">${esc(p.details)}</p>
            <div class="pkg-price">
              ${hasDisc ? `<span class="old-price">${esc(p.oldPrice)} ${t.egp}</span>` : ''}
              ${p.price == null ? t.askCoach : `${esc(p.price)} ${t.egp}`}
              ${hasDisc && pct > 0 ? `<span class="discount-pill">-${pct}%</span>` : ''}
              <span class="pkg-days"> / ${esc(p.days)} ${t.days}</span>
            </div>
          </div>
          <a class="btn" href="#${me ? 'me' : 'login'}">${t.subscribe}</a>
        </div>`;
      }).join('')}

    </div>

    <h2 class="section-title">${esc(sFaqTitle)}</h2>
    <div class="faq-list">
      ${faqsList.map(f => `<details class="faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
    </div>

    <div class="card" style="margin-top:26px;text-align:center;border-color:rgba(217,164,41,0.45);background:linear-gradient(135deg,rgba(217,164,41,0.12),#15151a);padding:24px 18px">
      <h2 style="margin:0 0 6px">${esc(ctaTitle)}</h2>
      <p class="mute" style="max-width:520px;margin:0 auto 14px;font-size:0.95rem">${esc(ctaSub)}</p>
      <button type="button" class="btn" id="footer-start" style="width:auto;padding:12px 28px;margin:0">${t.startNow}</button>
    </div>`;
  onClick('[data-zoom]', d => openLightbox(d.zoom));
  const fs = $('#footer-start');
  if (fs) fs.onclick = () => { if (me) location.hash = 'me'; else { authMode = 'register'; location.hash = 'login'; } };
  const hs = $('#hero-start');
  if (hs) hs.onclick = () => { if (me) location.hash = 'me'; else { authMode = 'register'; location.hash = 'login'; } };
  const hp = $('#hero-pkgs');
  if (hp) hp.onclick = () => $('#pkgs')?.scrollIntoView({ behavior: 'smooth' });
}

function loginView() {
  renderBottomNav(null);
  const t = T();
  const isReg = authMode === 'register';
  app.innerHTML = `
    <div class="auth-shell">
      <div class="auth-topbar">
        <div class="auth-topbar-title">
          <span style="color:var(--gold-bright)">👤</span>
          <span>حسابي</span>
          <span class="dot-sep">• My Account</span>
        </div>
        <button type="button" class="auth-close" id="auth-close" aria-label="Close" title="إغلاق" style="position:static">×</button>
      </div>
      <div class="auth-tabs-dual">
        <button type="button" data-amode="login" class="${!isReg ? 'on' : ''}">
          <strong>تسجيل الدخول</strong><small>Sign In</small>
        </button>
        <button type="button" data-amode="register" class="${isReg ? 'on' : ''}">
          <strong>حساب جديد</strong><small>Sign Up</small>
        </button>
      </div>
      <div class="auth-body">
        <form id="auth-form">
          ${isReg ? `
            <div class="dual-lbl"><b>الاسم بالكامل</b><span>Full Name</span></div>
            <input name="name" placeholder="مثلاً: أحمد محمد علي" required />` : ''}
          <div class="dual-lbl"><b>رقم الموبايل</b><span>Phone Number</span></div>
          <input name="phone" inputmode="numeric" placeholder="01xxxxxxxxx" required />
          <div class="dual-lbl"><b>كلمة المرور</b><span>Password</span></div>
          <div class="pw-wrap">
            <input name="password" type="password" ${isReg ? 'minlength="8"' : ''} placeholder="${isReg ? 'At least 8 characters' : '••••••••'}" required />
            <button type="button" class="pw-eye" data-eye>👁</button>
          </div>
          <button type="submit" style="margin-top:18px;font-size:15px">
            ${isReg ? 'إنشاء حساب • Sign Up' : 'تسجيل الدخول • Sign In'}
          </button>
          <button type="button" class="auth-back-link" id="auth-cancel">← رجوع للرئيسية بدون تسجيل</button>
        </form>
      </div>
    </div>`;
  onClick('#auth-close', () => { location.hash = ''; });
  onClick('#auth-cancel', () => { location.hash = ''; });
  onClick('[data-amode]', d => { authMode = d.amode; loginView(); });
  onClick('[data-eye]', (d, b) => {
    const inp = b.parentElement.querySelector('input');
    inp.type = inp.type === 'password' ? 'text' : 'password';
    b.textContent = inp.type === 'password' ? '👁' : '🙈';
  });
  onSubmit('#auth-form', async d => {
    const res = await api(isReg ? '/register' : '/login', d);
    setToken(res.token);
    me = await api('/me');
    await loadNotifications();
    location.hash = 'me';
  });
}

async function coachList() {
  const t = T();
  const [list, allPkgs, stats] = await Promise.all([
    api('/coach/clients'),
    api('/coach/packages'),
    api('/coach/stats').catch(() => ({
      totalClients: 0, activeSubs: 0, pendingSubs: 0, expiringSoon: 0
    }))
  ]);
  packages = allPkgs.filter(p => p.isActive);

  const totalC = stats.totalClients ?? list.length;
  const activeC = stats.activeSubs ?? list.filter(c => c.status === 'active').length;
  const pendingC = stats.pendingSubs ?? list.filter(c => c.status === 'pending').length;
  const expC = stats.expiringSoon ?? 0;
  const actRate = totalC > 0 ? Math.round((activeC / totalC) * 100) : 0;
  const pendingList = list.filter(c => c.status === 'pending');
  const offerPkgs = allPkgs.filter(p => p.isActive && (p.badge || (p.oldPrice != null && p.price != null && +p.oldPrice > +p.price)));

  const filtered = list.filter(c => {
    const q = clientQuery.trim().toLowerCase();
    const matchQ = !q || c.name.toLowerCase().includes(q) || c.phone.includes(q);
    const matchF = clientFilter === 'all' || (clientFilter === 'none' ? !c.status : c.status === clientFilter);
    return matchQ && matchF;
  });

  const body = {
    overview: () => `
      <div class="admin-hero">
        <div>
          <h2>🎛️ لوحة تحكم الأدمن — ${esc(siteSettings.brandTitle || t.brandTitle)}</h2>
          <p>تحكم كامل في العملاء، الباقات، العروض والخصومات، وكل كلمة موجودة في الموقع.</p>
        </div>
        <div class="admin-hero-actions">
          <button type="button" class="small ghost" id="adm-refresh">↻ تحديث</button>
          <a class="btn small ghost" href="#">👁️ الموقع</a>
          <a class="btn small danger" href="#">× إغلاق</a>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-val">${totalC}</div><div class="kpi-lbl">${t.kpiTotal}</div></div>
        <div class="kpi-card ok"><div class="kpi-val" style="color:#4ade80">${activeC}</div><div class="kpi-lbl">${t.kpiActive}</div></div>
        <div class="kpi-card warn"><div class="kpi-val">${pendingC}</div><div class="kpi-lbl">${t.kpiPending}</div></div>
        <div class="kpi-card sky"><div class="kpi-val" style="color:#38bdf8">${expC}</div><div class="kpi-lbl">${t.kpiExp}</div></div>
      </div>

      <div class="admin-grid-2">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b>📈 نسبة التفعيل (الاشتراكات النشطة)</b>
            <b style="color:var(--gold-bright)">${actRate}%</b>
          </div>
          <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${actRate}%"></div></div>
          <div class="mute" style="font-size:12px">
            ${activeC} مشترك نشط من إجمالي ${totalC} عميل • ${allPkgs.length} باقة (${packages.length} ظاهرة بالموقع) • ${offerPkgs.length} عرض فعّال
          </div>
        </div>
        <div class="card">
          <b>⚡ إجراءات سريعة</b>
          <div class="quick-actions">
            <button type="button" data-ctab="packages">🏷️ إضافة باقة / خصم</button>
            <button type="button" class="ghost" data-ctab="settings">✍️ تعديل نصوص الموقع</button>
            <button type="button" class="ok" data-qfilter="pending">⏳ مراجعة الطلبات (${pendingC})</button>
            <button type="button" class="ghost" data-qfilter="all">👥 إدارة العملاء</button>
          </div>
        </div>
      </div>

      <div class="admin-grid-2">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <b>⏳ أحدث طلبات الاشتراك المعلّقة</b>
            <button type="button" class="small ghost" data-qfilter="pending">عرض الكل</button>
          </div>
          ${pendingList.slice(0, 4).map(c => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--line)">
              <div>
                <b>${esc(c.name)}</b>
                <div class="mute" style="font-size:12px">${esc(c.package || '')} • ${esc(c.phone)}</div>
              </div>
              <div class="row-actions" style="margin:0">
                <button type="button" class="small" data-sub="${c.subId}" data-do="approve">${t.approve}</button>
                <button type="button" class="small danger" data-sub="${c.subId}" data-do="reject">${t.reject}</button>
              </div>
            </div>`).join('') || `<p class="mute" style="font-size:13px;margin-top:6px">✅ مفيش طلبات معلّقة حالياً.</p>`}
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <b>🔥 حالة البانر والعروض الحالية</b>
            <button type="button" class="small ghost" data-ctab="packages">تعديل</button>
          </div>
          <div style="padding:10px;border-radius:10px;background:#0e0e12;border:1px solid var(--line);margin-bottom:8px">
            <span class="badge ${siteSettings.promoActive === '1' ? 'active' : 'hidden-pkg'}">${siteSettings.promoActive === '1' ? 'بانر العرض مفعّل' : 'بانر العرض مخفي'}</span>
            <p style="font-size:13px;margin-top:6px">${esc(siteSettings.promoText || 'لم يتم كتابة نص عرض بعد')}</p>
          </div>
          ${offerPkgs.slice(0, 3).map(p => {
            const pct = (p.oldPrice && p.price && +p.oldPrice > +p.price) ? Math.round(((+p.oldPrice - +p.price) / +p.oldPrice) * 100) : 0;
            return `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:13px">
              <span><b>${esc(p.name)}</b> ${p.badge ? `<span class="pkg-badge">${esc(p.badge)}</span>` : ''}</span>
              <span>${p.price != null ? `${esc(p.price)} ${t.egp}` : ''} ${pct > 0 ? `<span class="discount-pill">-${pct}%</span>` : ''}</span>
            </div>`;
          }).join('') || `<p class="mute" style="font-size:13px">لسه مفيش خصومات على الباقات.</p>`}
        </div>
      </div>`,

    clients: () => `
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-val">${totalC}</div><div class="kpi-lbl">${t.kpiTotal}</div></div>
        <div class="kpi-card ok"><div class="kpi-val" style="color:#4ade80">${activeC}</div><div class="kpi-lbl">${t.kpiActive}</div></div>
        <div class="kpi-card warn"><div class="kpi-val">${pendingC}</div><div class="kpi-lbl">${t.kpiPending}</div></div>
        <div class="kpi-card sky"><div class="kpi-val" style="color:#38bdf8">${expC}</div><div class="kpi-lbl">${t.kpiExp}</div></div>
      </div>
      <div class="toolbar">
        <input id="c-search" type="search" value="${esc(clientQuery)}" placeholder="${t.searchPh}" />
        <div class="chips">
          ${[['all', t.fAll], ['pending', t.fPending], ['active', t.fActive], ['none', t.fNone]].map(([k, lbl]) =>
            `<button type="button" class="chip ${clientFilter === k ? 'on' : ''}" data-filter="${k}">${lbl}</button>`).join('')}
        </div>
      </div>
      <div class="grid">
        ${filtered.map(c => {
          const waPhone = c.phone.replace(/\D/g, '').replace(/^0/, '20');
          return `
            <div class="card">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <b>${esc(c.name)}</b>
                  ${c.status ? `<span class="badge ${c.status}">${t.states[c.status]}</span>` : `<span class="badge hidden-pkg">${t.noSub}</span>`}
                </div>
                <div class="mute" style="font-size:13px;margin-top:4px">${esc(c.phone)}</div>
                <p style="font-size:13px;margin-top:6px">${c.status ? `${esc(c.package)} ${c.endsAt ? '• ' + dateFmt(c.endsAt) : ''}` : ''}</p>
              </div>
              <div class="row-actions">
                <button type="button" class="small" data-open="${c.id}">${t.openProfile}</button>
                <a class="btn small ok" href="https://wa.me/${waPhone}" target="_blank" rel="noopener">${t.waChat}</a>
                ${c.status === 'pending' ? `
                  <button type="button" class="small" data-sub="${c.subId}" data-do="approve">${t.approve}</button>
                  <button type="button" class="small danger" data-sub="${c.subId}" data-do="reject">${t.reject}</button>` : ''}
                ${c.status === 'active' ? `<button type="button" class="small ghost" data-extend="${c.id}">${t.extend30}</button><button type="button" class="small danger" data-pause="${c.subId}">إيقاف</button>` : ''}
                <button type="button" class="small danger" data-delclient="${c.id}">حذف</button>
              </div>
            </div>`;
        }).join('') || `<p class="mute">${t.fAll}: 0</p>`}
      </div>`,

    packages: () => `
      <form class="card" id="promo-form" style="border-color:rgba(245,184,46,0.45)">
        <b>🔥 شريط العروض والخصومات أعلى الموقع (Promo Banner)</b>
        <label class="switch-row">
          <input type="checkbox" name="promoActive" value="1" ${siteSettings.promoActive === '1' ? 'checked' : ''} />
          <span>تفعيل شريط العرض أعلى الصفحة الرئيسية</span>
        </label>
        <div class="grid" style="margin-top:8px">
          <div><label class="field-label">الشارة (مثلاً: عرض رمضان / خصم 25%)</label><input name="promoTag" value="${esc(siteSettings.promoTag || 'عرض خاص')}" /></div>
          <div><label class="field-label">نص الزر</label><input name="promoBtn" value="${esc(siteSettings.promoBtn || 'احجز العرض')}" /></div>
        </div>
        <label class="field-label">نص العرض</label>
        <input name="promoText" value="${esc(siteSettings.promoText || '')}" placeholder="مثلاً: خصم 20% على باقة الـ 3 شهور لفترة محدودة!" />
        <button type="submit" class="small" style="margin-top:10px">💾 حفظ شريط العرض</button>
      </form>

      <form class="card" id="new-pkg">
        <b>➕ ${t.addPkg} (مع إمكانية عمل خصم وشارة)</b>
        <div class="grid" style="margin-top:8px">
          <div><label class="field-label">اسم الباقة</label><input name="name" placeholder="مثلاً: باقة 3 شهور" required /></div>
          <div><label class="field-label">السعر بعد الخصم (ج.م)</label><input name="price" type="number" min="0" step="0.01" placeholder="مثلاً: 1500" /></div>
          <div><label class="field-label">السعر قبل الخصم (اختياري)</label><input name="oldPrice" type="number" min="0" step="0.01" placeholder="مثلاً: 2000" /></div>
          <div><label class="field-label">شارة العرض (اختياري)</label><input name="badge" maxlength="40" placeholder="الأكثر مبيعاً / عرض خاص" /></div>
          <div><label class="field-label">المدة (بالأيام)</label><input name="days" type="number" min="1" value="30" required /></div>
        </div>
        <label class="field-label">تفاصيل الباقة</label>
        <textarea name="details" rows="2" placeholder="برنامج تمرين + تغذية + متابعة أسبوعية..." required></textarea>
        <button type="submit" class="small" style="margin-top:10px">${t.add}</button>
      </form>

      <div class="grid">
        ${allPkgs.map(p => {
          const hasDisc = p.price != null && p.oldPrice != null && +p.oldPrice > +p.price;
          const pct = hasDisc ? Math.round(((+p.oldPrice - +p.price) / +p.oldPrice) * 100) : 0;
          return `
          <form class="card pkg" data-id="${p.id}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
              <b>#${p.id} ${hasDisc ? `<span class="discount-pill">خصم ${pct}%</span>` : ''}</b>
              <span class="badge ${p.isActive ? 'active' : 'hidden-pkg'}">${p.isActive ? t.states.active : t.hiddenTag}</span>
            </div>
            <label class="field-label">اسم الباقة</label>
            <input name="name" value="${esc(p.name)}" required />
            <label class="field-label">تفاصيل الباقة</label>
            <textarea name="details" rows="2" required>${esc(p.details)}</textarea>
            <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px">
              <div><label class="field-label">السعر الحالي</label><input name="price" type="number" min="0" step="0.01" placeholder="السعر" value="${esc(p.price ?? '')}" /></div>
              <div><label class="field-label">قبل الخصم</label><input name="oldPrice" type="number" min="0" step="0.01" placeholder="اختياري" value="${esc(p.oldPrice ?? '')}" /></div>
            </div>
            <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px">
              <div><label class="field-label">شارة العرض</label><input name="badge" maxlength="40" placeholder="مثلاً: الأكثر مبيعاً" value="${esc(p.badge ?? '')}" /></div>
              <div><label class="field-label">المدة (يوم)</label><input name="days" type="number" min="1" value="${p.days}" required /></div>
            </div>
            <div class="row-actions">
              <button type="submit" class="small">${t.save}</button>
              <button type="button" class="small ghost" data-toggle-pkg="${p.id}" data-active="${p.isActive ? '0' : '1'}">${p.isActive ? t.hide : t.show}</button>
              <button type="button" class="small danger" data-del-pkg="${p.id}">🗑️ حذف</button>
            </div>
          </form>`;
        }).join('')}
      </div>`,

    settings: () => `
      <form id="site-settings" style="max-width:820px">
        <div class="admin-hero">
          <div>
            <h2>✍️ محرر محتوى الموقع (CMS كامل)</h2>
            <p>افتح أي قسم، عدّل الكلام براحتك، واضغط حفظ — التعديل بيظهر فوراً لكل الزوار.</p>
          </div>
          <a class="btn small ghost" href="#" style="margin:0">👁️ معاينة الموقع</a>
        </div>

        <details class="admin-section-card" open>
          <summary>🎨 1. الهوية والألوان وشريط العروض</summary>
          <div class="admin-section-body">
            <div class="grid">
              <div><label class="field-label">اسم البراند في الهيدر</label><input name="brandTitle" value="${esc(siteSettings.brandTitle || t.brandTitle)}" /></div>
              <div><label class="field-label">لون الهوية الأساسي</label><input name="accentColor" type="color" value="${esc(siteSettings.accentColor || '#f5b82e')}" style="height:44px;padding:4px" /></div>
            </div>
            <label class="switch-row">
              <input type="checkbox" name="promoActive" value="1" ${siteSettings.promoActive === '1' ? 'checked' : ''} />
              <span>إظهار شريط العروض والخصومات أعلى الصفحة</span>
            </label>
            <div class="grid">
              <div><label class="field-label">شارة العرض</label><input name="promoTag" value="${esc(siteSettings.promoTag || 'عرض خاص')}" /></div>
              <div><label class="field-label">نص زر العرض</label><input name="promoBtn" value="${esc(siteSettings.promoBtn || 'احجز العرض')}" /></div>
            </div>
            <label class="field-label">نص شريط العرض</label>
            <input name="promoText" value="${esc(siteSettings.promoText || '')}" placeholder="خصم خاص لفترة محدودة!" />
          </div>
        </details>

        <details class="admin-section-card">
          <summary>🏠 2. قسم الهيرو الرئيسي (Hero)</summary>
          <div class="admin-section-body">
            <label class="field-label">الشارة أعلى العنوان (Badge)</label>
            <input name="heroBadge" value="${esc(siteSettings.heroBadge || t.heroBadge)}" />
            <label class="field-label">عنوان الهيرو الرئيسي</label>
            <input name="heroTitle" value="${esc(siteSettings.heroTitle || '')}" placeholder="اتركه فارغ للعنوان الافتراضي" />
            <label class="field-label">الوصف تحت العنوان</label>
            <textarea name="heroDesc" rows="2">${esc(siteSettings.heroDesc || t.heroDesc)}</textarea>
            <label class="field-label">نقاط المميزات (كل نقطة في سطر)</label>
            <textarea name="heroPts" rows="4">${esc(siteSettings.heroPts || t.heroPts.join('\n'))}</textarea>
          </div>
        </details>

        <details class="admin-section-card">
          <summary>🧭 3. قسم إزاي بنشتغل معاك (الخطوات 1 - 2 - 3 - 4)</summary>
          <div class="admin-section-body">
            <label class="field-label">عنوان القسم</label>
            <input name="stepsTitle" value="${esc(siteSettings.stepsTitle || t.stepsTitle)}" />
            <label class="field-label">الخطوات (كل سطر بصيغة: عنوان الخطوة | وصف مختصر)</label>
            <textarea name="stepsText" rows="5">${esc(siteSettings.stepsText || t.steps.map(s => s.t + ' | ' + s.d).join('\n'))}</textarea>
          </div>
        </details>

        <details class="admin-section-card">
          <summary>🏆 4. قسم التحولات وآراء العملاء</summary>
          <div class="admin-section-body">
            <div class="grid">
              <div><label class="field-label">عنوان قسم التحولات</label><input name="transformsTitle" value="${esc(siteSettings.transformsTitle || t.transformsTitle)}" /></div>
              <div><label class="field-label">عنوان قسم آراء العملاء</label><input name="feedbackTitle" value="${esc(siteSettings.feedbackTitle || t.feedbackTitle)}" /></div>
            </div>
            <div class="grid">
              <div><label class="field-label">وصف صورة التحول 1</label><input name="cap1" value="${esc(siteSettings.cap1 || t.capTrans[0])}" /></div>
              <div><label class="field-label">وصف صورة التحول 2</label><input name="cap2" value="${esc(siteSettings.cap2 || t.capTrans[1])}" /></div>
              <div><label class="field-label">وصف صورة التحول 3</label><input name="cap3" value="${esc(siteSettings.cap3 || t.capTrans[2])}" /></div>
            </div>
          </div>
        </details>

        <details class="admin-section-card">
          <summary>📦 5. قسم الباقات والأسئلة الشائعة والدفع</summary>
          <div class="admin-section-body">
            <div class="grid">
              <div><label class="field-label">عنوان قسم الباقات</label><input name="pkgsTitle" value="${esc(siteSettings.pkgsTitle || t.pkgsTitle)}" /></div>
              <div><label class="field-label">عنوان قسم الأسئلة الشائعة</label><input name="faqTitle" value="${esc(siteSettings.faqTitle || t.faqTitle)}" /></div>
            </div>
            <label class="field-label">الأسئلة الشائعة FAQ (كل سطر بصيغة: السؤال | الإجابة)</label>
            <textarea name="faqsText" rows="5">${esc(siteSettings.faqsText || t.faqs.map(f => f.q + ' | ' + f.a).join('\n'))}</textarea>
            <label class="field-label">تعليمات الدفع والتحويل (تظهر للعميل في تبويب الاشتراك)</label>
            <textarea name="subNote" rows="2">${esc(siteSettings.subNote || t.subNote)}</textarea>
          </div>
        </details>

        <details class="admin-section-card">
          <summary>🔗 6. الدعوة الختامية (CTA) وروابط التواصل</summary>
          <div class="admin-section-body">
            <div class="grid">
              <div><label class="field-label">عنوان الدعوة الختامية (CTA)</label><input name="ctaTitle" value="${esc(siteSettings.ctaTitle || t.ctaBannerTitle)}" /></div>
              <div><label class="field-label">وصف الدعوة الختامية</label><input name="ctaSub" value="${esc(siteSettings.ctaSub || t.ctaBannerSub)}" /></div>
            </div>
            <div class="grid">
              <div><label class="field-label">${t.waUrlLbl}</label><input name="waUrl" value="${esc(siteSettings.waUrl || 'https://wa.me/201010684278')}" /></div>
              <div><label class="field-label">${t.igUrlLbl}</label><input name="igUrl" value="${esc(siteSettings.igUrl || 'https://www.instagram.com/youssef_kamar5081')}" /></div>
              <div><label class="field-label">${t.fbUrlLbl}</label><input name="fbUrl" value="${esc(siteSettings.fbUrl || 'https://www.facebook.com/share/1AYDL2XACE/')}" /></div>
            </div>
          </div>
        </details>

        <div class="sticky-save-bar">
          <span class="mute" style="font-size:13px">أي تعديل يتطبق فوراً على الموقع</span>
          <button type="submit">💾 حفظ كل إعدادات الموقع</button>
        </div>
      </form>`,

    account: () => `
      <form class="card" id="my-pass" style="max-width:440px">
        <b>${t.myAccount}</b>
        <label class="field-label">${t.curPass}</label><input name="currentPassword" type="password" required />
        <label class="field-label">${t.newPass}</label><input name="newPassword" type="password" minlength="8" required />
        <button type="submit" style="margin-top:14px">${t.changePass}</button>
      </form>`
  };

  app.innerHTML = `
    <div class="tabs">
      ${Object.entries(t.coachTabs).map(([k, v]) => `<button type="button" data-ctab="${k}" class="${k === coachTab ? 'on' : ''}">${v}</button>`).join('')}
    </div>
    ${body[coachTab]()}`;
  renderBottomNav('coach', coachTab);

  onClick('#adm-refresh', () => refreshApp());
  onClick('[data-ctab]', d => { coachTab = d.ctab; coachList(); });
  onClick('[data-qfilter]', d => { clientFilter = d.qfilter; coachTab = 'clients'; coachList(); });
  onClick('[data-filter]', d => { clientFilter = d.filter; coachList(); });
  const si = $('#c-search');
  if (si) si.oninput = e => { clientQuery = e.target.value; clearTimeout(si._tm); si._tm = setTimeout(coachList, 180); };
  onClick('[data-open]', d => { location.hash = 'client/' + d.open; });
  onClick('[data-sub]', async d => { await api(`/coach/subscriptions/${d.sub}/${d.do}`, null, 'POST'); await coachList(); });
  onClick('[data-extend]', async d => { await api(`/coach/clients/${d.extend}/extend`, { days: 30 }, 'POST'); toast(t.saved); await coachList(); });
  onClick('[data-pause]', async d => { await api(`/coach/subscriptions/${d.pause}/pause`, null, 'POST'); toast('تم إيقاف الاشتراك'); await coachList(); });
  onClick('[data-delclient]', async d => { await api(`/coach/clients/${d.delclient}`, null, 'DELETE'); toast('تم حذف العميل'); await coachList(); });
  onClick('[data-toggle-pkg]', async d => { await api(`/coach/packages/${d.togglePkg}/active`, { isActive: d.active === '1' }, 'PUT'); await coachList(); });
  onClick('[data-del-pkg]', async d => { await api(`/coach/packages/${d.delPkg}`, null, 'DELETE'); toast('تم حذف الباقة'); await coachList(); });
  onSubmit('#promo-form', async (d, f) => {
    const payload = {
      ...siteSettings,
      promoActive: f.promoActive.checked ? '1' : '0',
      promoTag: d.promoTag,
      promoBtn: d.promoBtn,
      promoText: d.promoText
    };
    await api('/coach/settings', payload, 'PUT');
    siteSettings = payload;
    applyLang(); toast(t.saved); await coachList();
  });
  onSubmit('#new-pkg', async (d, f) => {
    await api('/coach/packages', {
      name: d.name, details: d.details,
      price: d.price === '' ? null : +d.price,
      oldPrice: d.oldPrice === '' ? null : +d.oldPrice,
      badge: d.badge?.trim() || null,
      days: +d.days
    }, 'POST');
    f.reset(); toast(t.saved); await coachList();
  });
  onSubmit('.pkg', async (d, f) => {
    await api('/coach/packages/' + f.dataset.id, {
      name: d.name, details: d.details,
      price: d.price === '' ? null : +d.price,
      oldPrice: d.oldPrice === '' ? null : +d.oldPrice,
      badge: d.badge?.trim() || null,
      days: +d.days
    }, 'PUT');
    toast(t.saved); await coachList();
  });
  onSubmit('#site-settings', async (d, f) => {
    const payload = { ...siteSettings, ...d, promoActive: f.promoActive?.checked ? '1' : '0' };
    await api('/coach/settings', payload, 'PUT');
    siteSettings = payload;
    applyLang(); toast(t.saved);
  });
  onSubmit('#my-pass', async (d, f) => { const res = await api('/me/password', d, 'POST'); setToken(res.token); f.reset(); toast(t.passChanged); });
}

async function profile(id) {
  const t = T();
  const d = current = await api('/clients/' + id);
  const isCoach = me.role === 'coach', own = me.id === d.user.id;
  const views = {
    plans: () => (isCoach ? `
        <form class="card" id="plan">
          <div style="margin-bottom:8px">
            <span class="mute" style="font-size:12px">${t.templatesLbl}</span>
            <div class="chips" style="margin-top:6px">
              ${Object.entries(PLAN_TEMPLATES).map(([k, v]) => `<button type="button" class="chip" data-tpl="${k}">${esc(v.title)}</button>`).join('')}
            </div>
          </div>
          <select name="kind" id="pl-kind"><option value="workout">${t.workout}</option><option value="nutrition">${t.nutrition}</option></select>
          <input name="title" id="pl-title" maxlength="120" placeholder="العنوان" required style="margin-top:8px" />
          <textarea name="body" id="pl-body" rows="5" placeholder="كل تمرين في سطر: الاسم - المجموعات × العدات - الراحة" required style="margin-top:8px"></textarea>
          <button type="submit">${t.add}</button>
        </form>` : '')
      + (own && !isCoach ? `
        <div class="timer-box">
          <div><b style="font-size:14px">⏱️ ${t.restTitle}</b><div class="timer-num" id="t-disp">${fmtTimer(restLeft)}</div></div>
          <div class="row-actions" style="margin:0">
            <button type="button" class="small ghost" data-rest="60">60s</button>
            <button type="button" class="small" data-rest="90">90s</button>
            <button type="button" class="small ghost" data-rest="120">120s</button>
            <button type="button" class="small danger" id="rest-stop">${t.pause}</button>
          </div>
        </div>` : '')
      + (d.plans.map(p => editingPlanId === p.id
          ? `<form class="card edit-plan" data-pid="${p.id}">
              <select name="kind"><option value="workout" ${p.kind === 'workout' ? 'selected' : ''}>${t.workout}</option><option value="nutrition" ${p.kind === 'nutrition' ? 'selected' : ''}>${t.nutrition}</option></select>
              <input name="title" value="${esc(p.title)}" required style="margin-top:8px" />
              <textarea name="body" rows="5" required style="margin-top:8px">${esc(p.body)}</textarea>
              <div class="row-actions"><button type="submit" class="small">${t.save}</button><button type="button" class="small ghost" id="cancel-edit">${t.cancel}</button></div>
            </form>`
          : `<div class="card">
              <b>${p.kind === 'workout' ? '🏋️' : '🥗'} ${esc(p.title)}</b>
              <p class="pre" style="margin-top:6px">${renderPlanBody(p.body)}</p>
              ${isCoach ? `<div class="row-actions"><button type="button" class="small ghost" data-edit="${p.id}">${t.edit}</button><button type="button" class="small danger" data-del="${p.id}">${t.del}</button></div>` : ''}
            </div>`).join('')
        || `<p class="mute">${d.active || isCoach ? t.noPlans : t.plansLocked}</p>`),
    progress: () => buildWeightSvg(d.checkins) + (own ? `
        <form class="card" id="check">
          <div class="grid">
            <input name="weight" type="number" step="0.1" min="25" max="350" placeholder="${t.weightPh}" required />
            <input name="waist" type="number" step="0.1" min="30" max="250" placeholder="${t.waistPh}" />
          </div>
          <textarea name="notes" maxlength="1000" placeholder="${t.notesPh}" style="margin-top:8px"></textarea>
          <button type="submit">${t.logBtn}</button>
        </form>` : '')
      + (d.checkins.map(c => `<div class="card"><b>${esc(c.weight)} kg</b> ${c.waist ? '| ' + esc(c.waist) + ' cm' : ''} <span class="mute">${dateFmt(c.at)}</span><p>${esc(c.notes)}</p></div>`).join('') || `<p class="mute">${t.noChecks}</p>`),
    files: () => `<form class="card" id="file"><input name="file" type="file" accept=".jpg,.jpeg,.png,.pdf" required /><button type="submit">${t.uploadBtn}</button></form>`
      + d.files.map(f => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <span>${f.category === 'receipt' ? '🧾 ' : '📄 '}${esc(f.name)}</span>
          <div class="row-actions" style="margin:0"><button type="button" class="small ghost" data-file="${f.id}">${t.download}</button><button type="button" class="small danger" data-delfile="${f.id}">${t.del}</button></div>
        </div>`).join(''),
    chat: () => d.messages.map(m => `<div class="card msg pre ${m.sender === me.id ? 'mine' : ''}">${esc(m.body)}</div>`).join('')
      + `<form id="send" class="card"><textarea name="body" maxlength="1000" required placeholder="${t.msgPh}"></textarea><div class="row-actions"><button type="submit" class="small">${t.send}</button><button type="button" class="small ghost" id="reload">${t.reload}</button></div></form>`,
    info: () => own
      ? `<form class="card" id="info"><label class="field-label">${t.goalLbl}</label><input name="goal" maxlength="300" value="${esc(d.user.goal)}" /><label class="field-label">${t.healthQ}</label><textarea name="health" maxlength="1500" rows="4">${esc(d.user.health)}</textarea><button type="submit">${t.save}</button></form>`
      : `<form class="card" id="coach-edit-client">
          <b>تعديل بيانات العميل</b>
          <label class="field-label">الاسم</label><input name="name" value="${esc(d.user.name)}" required />
          <label class="field-label">${t.goalLbl}</label><input name="goal" value="${esc(d.user.goal)}" />
          <label class="field-label">ملاحظات صحية (PAR-Q+)</label><textarea name="health" rows="3">${esc(d.user.health)}</textarea>
          <button type="submit">${t.save}</button>
         </form>
         <form class="card" id="pass"><input name="value" minlength="8" placeholder="${t.resetClientPass}" required /><button type="submit">${t.changePass}</button></form>`,
    sub: () => d.subs.map(s => `<div class="card"><span class="badge ${s.status}">${t.states[s.status]}</span> ${esc(s.package)} ${s.endsAt ? '• ' + dateFmt(s.endsAt) : ''}</div>`).join('')
      + (own && !isCoach ? `<form class="card" id="subscribe"><select name="packageId">${packages.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select><p class="mute" style="font-size:13px;margin-top:8px">${esc(siteSettings.subNote || t.subNote)}</p><input name="file" type="file" accept=".jpg,.jpeg,.png,.pdf" required /><button type="submit">${t.sendReq}</button></form>` : ''),
    account: () => own
      ? `<form class="card" id="my-pass" style="max-width:440px"><b>${t.myAccount}</b><label class="field-label">${t.curPass}</label><input name="currentPassword" type="password" required /><label class="field-label">${t.newPass}</label><input name="newPassword" type="password" minlength="8" required /><button type="submit">${t.changePass}</button></form>`
      : `<p class="mute">${t.myAccount}</p>`
  };

  app.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <h2 class="section-title" style="margin:10px 0">${esc(d.user.name)}</h2>
      <div class="row-actions" style="margin:0">
        <button type="button" class="small ghost" id="prof-refresh">↻</button>
        ${isCoach
          ? `<button type="button" class="small danger" id="back-coach">× ${lang === 'ar' ? 'إغلاق' : 'Close'}</button>`
          : `<a class="btn small danger" href="#">× ${lang === 'ar' ? 'إغلاق' : 'Close'}</a>`}
      </div>
    </div>
    <div class="tabs">${Object.entries(t.tabs).map(([k, v]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${v}</button>`).join('')}</div>
    ${views[tab]()}`;
  renderBottomNav(isCoach ? null : 'client', tab);

  const again = () => profile(id);
  const send = (sel, path, body, method) => onSubmit(sel, async (v, f) => { await api(path, body ? body(v, f) : v, method); await again(); toast(t.saved); });

  onClick('#prof-refresh', () => refreshApp());
  onClick('#back-coach', () => { editingPlanId = null; location.hash = 'me'; });
  onClick('[data-tab]', x => { editingPlanId = null; tab = x.tab; return again(); });
  onClick('[data-tpl]', x => {
    const tpl = PLAN_TEMPLATES[x.tpl]; if (!tpl) return;
    $('#pl-kind').value = tpl.kind; $('#pl-title').value = tpl.title; $('#pl-body').value = tpl.body;
  });
  onClick('[data-edit]', x => { editingPlanId = +x.edit; return again(); });
  onClick('#cancel-edit', () => { editingPlanId = null; return again(); });
  onSubmit('.edit-plan', async (v, f) => {
    await api('/coach/plans/' + f.dataset.pid, v, 'PUT');
    editingPlanId = null; await again(); toast(t.saved);
  });
  onClick('[data-rest]', x => {
    clearInterval(restInterval); restLeft = +x.rest;
    const dEl = $('#t-disp'); if (dEl) dEl.textContent = fmtTimer(restLeft);
    toast(`${t.restStart} (${restLeft}s)`);
    restInterval = setInterval(() => {
      restLeft--;
      const el = $('#t-disp'); if (el) el.textContent = fmtTimer(Math.max(0, restLeft));
      if (restLeft <= 0) { clearInterval(restInterval); toast(t.restDone); }
    }, 1000);
  });
  onClick('#rest-stop', () => { clearInterval(restInterval); restLeft = 90; const el = $('#t-disp'); if (el) el.textContent = fmtTimer(restLeft); });
  onClick('#reload', again);
  onClick('[data-del]', async x => { await api('/coach/plans/' + x.del, null, 'DELETE'); await again(); });
  onClick('[data-delfile]', async x => { await api('/files/' + x.delfile, null, 'DELETE'); await again(); });
  onClick('[data-file]', async x => {
    const r = await fetch('/api/files/' + x.file, { headers: { Authorization: 'Bearer ' + token } });
    if (!r.ok) throw new Error(t.errGeneric);
    const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = d.files.find(f => f.id == x.file).name; a.click();
  });

  send('#plan', `/coach/clients/${id}/plans`);
  send('#check', '/checkins', v => ({ ...v, weight: +v.weight, waist: v.waist ? +v.waist : null }));
  send('#file', `/clients/${id}/files`, (v, f) => new FormData(f));
  send('#send', `/clients/${id}/messages`);
  send('#info', '/profile', null, 'PUT');
  send('#coach-edit-client', `/coach/clients/${id}`, null, 'PUT');
  send('#pass', `/coach/clients/${id}/password`);
  onSubmit('#subscribe', async (v, f) => {
    if (!f.file.files.length) throw new Error(t.receiptReq);
    await api('/subscriptions', new FormData(f), 'POST'); await again(); toast(t.saved);
  });
  onSubmit('#my-pass', async (v, f) => { const res = await api('/me/password', v, 'POST'); setToken(res.token); f.reset(); toast(t.passChanged); });
}

async function route() {
  applyLang();
  try {
    const [page, id] = location.hash.slice(1).split('/');
    if (token && !me) me = await api('/me');
    const t = T();
    $('#nav').innerHTML = me
      ? `<button type="button" data-go="me">${t.navMe}</button><button type="button" class="ghost" data-go="out">${t.navOut}</button>`
      : `<button type="button" data-go="login">${t.navLogin}</button>`;
    onClick('[data-go]', d => {
      if (d.go === 'out') { setToken(null); me = null; current = null; tab = 'plans'; coachTab = 'overview'; location.hash = ''; route(); }
      else location.hash = d.go;
    });
    if (page === 'login') loginView();
    else if (page === 'me' && me) me.role === 'coach' ? await coachList() : await profile(me.id);
    else if (page === 'client' && me?.role === 'coach') await profile(+id);
    else home();
  } catch (x) { toast(x.message); }
}


let notifications = [];
const notifPanel = $('#notif-panel');
const notifBell = $('#notif-bell');
const notifBadge = $('#notif-badge');
const notifListEl = $('#notif-list');

function renderNotifications() {
  if (!notifListEl || !notifBadge) return;
  const isAr = lang === 'ar';
  const titleEl = $('#notif-title'), clearEl = $('#notif-clear'), pushEl = $('#notif-browser-btn'), linkEl = $('#notif-quick-link'), hintEl = $('#notif-hint');
  if (titleEl) titleEl.textContent = isAr ? 'إشعارات وتحديثات المنصة' : 'Platform Notifications';
  if (clearEl) clearEl.textContent = isAr ? 'مسح الكل' : 'Clear All';
  if (pushEl) {
    const granted = typeof Notification !== 'undefined' && Notification.permission === 'granted';
    pushEl.textContent = granted
      ? (isAr ? '✓ إشعارات المتصفح مفعّلة' : '✓ Browser Alerts On')
      : (isAr ? 'تفعيل إشعارات المتصفح' : 'Enable Browser Alerts');
  }
  if (linkEl) {
    linkEl.textContent = me ? (isAr ? 'حسابي ↗' : 'Account ↗') : (isAr ? 'الباقات ↗' : 'Packages ↗');
    linkEl.href = me ? '#me' : '#pkgs';
  }
  if (hintEl) hintEl.textContent = isAr ? 'صوت وإشعارات لما ينزل برنامج جديد أو يتفعل اشتراكك' : 'Alerts when a plan is posted or your account activates';

  const items = [...notifications];
  if (!me && siteSettings.promoActive === '1' && siteSettings.promoText) {
    items.unshift({ id: 'promo', title: siteSettings.promoTag || (isAr ? 'عرض خاص' : 'Special Offer'), body: siteSettings.promoText, link: '#pkgs', isRead: false, createdAt: new Date().toISOString() });
  }
  const unread = items.filter(n => !n.isRead).length;
  notifBadge.textContent = unread > 9 ? '9+' : String(unread);
  notifBadge.classList.toggle('hidden', unread === 0);

  if (!items.length) {
    notifListEl.innerHTML = `<div class="notif-empty">${isAr ? 'مفيش إشعارات دلوقتي — كل التحديثات اتقرأت ✓' : 'No new notifications — all caught up ✓'}</div>`;
    return;
  }
  notifListEl.innerHTML = items.map(n => `
    <button type="button" class="notif-item ${n.isRead ? '' : 'unread'}" data-nlink="${esc(n.link || '#me')}">
      <div class="notif-item-top">
        <span class="notif-item-title">${esc(n.title)}</span>
        ${n.isRead ? '' : '<span class="notif-dot"></span>'}
      </div>
      ${n.body ? `<div class="notif-item-body">${esc(n.body)}</div>` : ''}
      ${n.createdAt ? `<div class="notif-item-time">${dateFmt(n.createdAt)}</div>` : ''}
    </button>`).join('');
  onClick('[data-nlink]', d => {
    notifPanel.classList.add('hidden');
    if (d.nlink.startsWith('#')) location.hash = d.nlink.slice(1);
    if (d.nlink === '#pkgs') $('#pkgs')?.scrollIntoView({ behavior: 'smooth' });
  });
}

async function loadNotifications() {
  if (!token) { notifications = []; renderNotifications(); return; }
  try {
    notifications = await api('/notifications');
  } catch { notifications = []; }
  renderNotifications();
}

if (notifBell && notifPanel) {
  notifBell.onclick = () => {
    const opening = notifPanel.classList.contains('hidden');
    notifPanel.classList.toggle('hidden');
    if (opening) loadNotifications();
  };
  $('#notif-clear').onclick = async () => {
    if (token) { try { await api('/notifications/read-all', null, 'POST'); } catch {} }
    notifications = notifications.map(n => ({ ...n, isRead: true }));
    renderNotifications();
  };
  $('#notif-browser-btn').onclick = async () => {
    if (typeof Notification === 'undefined') { toast(lang === 'ar' ? 'المتصفح ده مش بيدعم الإشعارات' : 'Browser does not support notifications'); return; }
    const p = await Notification.requestPermission();
    renderNotifications();
    if (p === 'granted') toast(lang === 'ar' ? 'تم تفعيل إشعارات المتصفح 🔔' : 'Browser notifications enabled 🔔');
  };
  document.addEventListener('click', e => {
    if (!notifPanel.classList.contains('hidden') && !notifPanel.contains(e.target) && !notifBell.contains(e.target)) {
      notifPanel.classList.add('hidden');
    }
  });
}

addEventListener('hashchange', route);
Promise.all([
  api('/packages').then(p => packages = p).catch(() => {}),
  api('/settings').then(s => siteSettings = s || {}).catch(() => {}),
    loadNotifications()
]).finally(route);

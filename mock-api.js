/**
 * YK Online Coaching — Static Demo Mock API (GitHub Pages Preview)
 * -----------------------------------------------------------------
 * Intercepts `/api/*` requests and persists demo data in `localStorage`
 * so `app.js` runs completely unchanged on GitHub Pages without a server.
 *
 * When deploying the full ASP.NET Core (.NET 10) + SQL Server backend,
 * simply remove `<script src="mock-api.js"></script>` from `index.html`.
 */
(() => {
  const STORE_KEY = 'yk_demo_db_v1';
  const RESERVED_ADMIN_PHONE = '01010684278';
  const MAX_FILES_PER_CLIENT = 60;
  const MAX_DATAURL_BYTES = 450_000;

  const daysFromNow = d => new Date(Date.now() + d * 86400_000).toISOString();
  const daysAgo = d => new Date(Date.now() - d * 86400_000).toISOString();

  function createSeedDb() {
    return {
      seq: { user: 10, pkg: 10, sub: 10, plan: 10, checkin: 10, file: 10, msg: 10, notif: 10 },
      settings: {
        brandTitle: 'COACH YOUSSEF KAMAR',
        accentColor: '#f5b82e',
        promoActive: '1',
        promoTag: 'عرض خاص',
        promoBtn: 'احجز العرض',
        promoText: 'خصم 25% على باقة 3 شهور لفترة محدودة — معاينة تفاعلية للمنصة!',
        waUrl: 'https://wa.me/201010684278',
        igUrl: 'https://www.instagram.com/youssef_kamar5081',
        fbUrl: 'https://www.facebook.com/share/1AYDL2XACE/'
      },
      users: [
        {
          id: 1,
          name: 'Coach Youssef Kamar',
          phone: '01000000001',
          password: 'coach1234',
          role: 'coach',
          goal: '',
          health: '',
          tokenVersion: 0,
          createdAt: daysAgo(120)
        },
        {
          id: 2,
          name: 'أحمد محمد علي',
          phone: '01000000002',
          password: 'client1234',
          role: 'client',
          goal: 'تنشيف وحرق دهون البطن مع الحفاظ على الكتلة العضلية (من 88 إلى 78 كجم)',
          health: 'لا توجد أمراض مزمنة. ألم بسيط قديم في الكتف الأيمن عند الأوزان العالية.',
          tokenVersion: 0,
          createdAt: daysAgo(45)
        },
        {
          id: 3,
          name: 'كريم حسن',
          phone: '01000000003',
          password: 'client1234',
          role: 'client',
          goal: 'زيادة كتلة عضلية صافية وتحسين القوة البدنية',
          health: 'سليم تماماً، يتمرن 4 أيام أسبوعياً في الجيم.',
          tokenVersion: 0,
          createdAt: daysAgo(2)
        },
        {
          id: 4,
          name: 'مصطفى سعيد',
          phone: '01000000004',
          password: 'client1234',
          role: 'client',
          goal: 'تحسين اللياقة العامة وإنقاص 6 كجم',
          health: 'لا يوجد.',
          tokenVersion: 0,
          createdAt: daysAgo(27)
        }
      ],
      packages: [
        {
          id: 1,
          name: 'باقة الشهر الواحد',
          details: 'برنامج تمرين مخصص + نظام تغذية محسوب السعرات + متابعة أسبوعية وتعديل مستمر',
          price: 800,
          oldPrice: 1000,
          badge: 'بداية قوية',
          days: 30,
          isActive: true
        },
        {
          id: 2,
          name: 'باقة 3 شهور (التحول)',
          details: 'كل مميزات الشهر + تعديل أسبوعي مستمر للخطة + أولوية الرد على الشات ومتابعة الأداء',
          price: 1800,
          oldPrice: 2400,
          badge: 'الأكثر مبيعاً',
          days: 90,
          isActive: true
        },
        {
          id: 3,
          name: 'باقة 6 شهور VIP',
          details: 'خطة تحول كاملة شاملة مراحل التضخيم والتنشيف + متابعة 1:1 أولوية قصوى طوال المدة',
          price: 3200,
          oldPrice: 4500,
          badge: 'أفضل توفير',
          days: 180,
          isActive: true
        }
      ],
      subscriptions: [
        { id: 1, userId: 2, packageId: 2, status: 'active', startsAt: daysAgo(30), endsAt: daysFromNow(60), createdAt: daysAgo(30) },
        { id: 2, userId: 3, packageId: 1, status: 'pending', startsAt: null, endsAt: null, createdAt: daysAgo(1) },
        { id: 3, userId: 4, packageId: 1, status: 'active', startsAt: daysAgo(25), endsAt: daysFromNow(5), createdAt: daysAgo(25) }
      ],
      plans: [
        {
          id: 1,
          userId: 2,
          kind: 'workout',
          title: 'يوم الصدر والكتف والتراي (Push)',
          body: 'Barbell Bench Press - 4×8-10 - 90s\nIncline Dumbbell Press - 3×10-12 - 75s\nOverhead Press - 3×8-10 - 90s\nCable Lateral Raise - 3×12-15 - 60s\nTriceps Rope Pushdown - 3×12 - 60s'
        },
        {
          id: 2,
          userId: 2,
          kind: 'nutrition',
          title: 'نظام تنشيف متوازن (2100 سعرة)',
          body: 'الفطار: 3 بيضات + 50 جم شوفان + موزة\nالغداء: 200 جم صدور دجاج + 150 جم أرز + سلطة خضراء\nسناك: زبادي يوناني + تفاحة\nالعشاء: علبة تونة مصفاة + 2 توست بني + خضار'
        },
        {
          id: 3,
          userId: 4,
          kind: 'workout',
          title: 'برنامج Full Body (3 أيام)',
          body: 'Goblet Squat - 3×12 - 90s\nPush Ups / Machine Chest Press - 3×12 - 75s\nLat Pulldown - 3×12 - 75s\nPlank - 3×45s - 45s'
        }
      ],
      checkins: [
        { id: 1, userId: 2, weight: 88.2, waist: 96, notes: 'أول أسبوع — بداية ممتازة', at: daysAgo(28) },
        { id: 2, userId: 2, weight: 86.7, waist: 94.5, notes: 'التزمت بالأكل بنسبة 90%', at: daysAgo(21) },
        { id: 3, userId: 2, weight: 85.4, waist: 93, notes: 'الطاقة في التمرين اتحسنت جداً', at: daysAgo(14) },
        { id: 4, userId: 2, weight: 84.1, waist: 91.5, notes: 'نزول مستقر وممتاز', at: daysAgo(7) },
        { id: 5, userId: 4, weight: 92.0, waist: 100, notes: 'بداية الاشتراك', at: daysAgo(20) },
        { id: 6, userId: 4, weight: 90.4, waist: 98, notes: 'تحسن واضح في النفس', at: daysAgo(6) }
      ],
      files: [
        {
          id: 1,
          userId: 3,
          uploadedBy: 3,
          category: 'receipt',
          name: 'instapay-receipt-demo.txt',
          mime: 'text/plain',
          dataUrl: null,
          textContent: 'Demo receipt placeholder — uploaded for preview only.',
          createdAt: daysAgo(1)
        },
        {
          id: 2,
          userId: 2,
          uploadedBy: 1,
          category: 'general',
          name: 'welcome-guide-demo.txt',
          mime: 'text/plain',
          dataUrl: null,
          textContent: 'YK Online Coaching — Demo Welcome Guide\nTrack your weekly check-in every Friday morning before breakfast.',
          createdAt: daysAgo(29)
        }
      ],
      messages: [
        { id: 1, userId: 2, sender: 2, body: 'السلام عليكم يا كوتش، استلمت البرنامج وبادئ فيه النهاردة 💪' },
        { id: 2, userId: 2, sender: 1, body: 'عاش يا بطل! ركّز على الأداء الصحيح وابقى ابعتلي وزنك يوم الجمعة.' },
        { id: 3, userId: 2, sender: 2, body: 'تمام يا كوتش، الأوزان بتزيد والتعب قل جداً الأسبوع ده.' }
      ],
      notifications: [
        {
          id: 1,
          userId: 2,
          title: 'تم تفعيل اشتراكك 🎉',
          body: 'اشتراكك بقى نشط دلوقتي وتقدر تشوف برنامجك كامل.',
          link: '#me',
          isRead: false,
          createdAt: daysAgo(30)
        },
        {
          id: 2,
          userId: 2,
          title: 'نزل لك برنامج تمرين جديد 🏋️',
          body: 'يوم الصدر والكتف والتراي (Push)',
          link: '#me',
          isRead: false,
          createdAt: daysAgo(29)
        },
        {
          id: 3,
          userId: 1,
          title: 'طلب اشتراك معلّق ⏳',
          body: 'كريم حسن رفع إيصال باقة الشهر الواحد وبانتظار التفعيل.',
          link: '#me',
          isRead: false,
          createdAt: daysAgo(1)
        }
      ]
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.packages)) return parsed;
      }
    } catch {}
    const seeded = createSeedDb();
    saveDb(seeded);
    return seeded;
  }

  function saveDb(db) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch {}
  }

  function resetDb() {
    const seeded = createSeedDb();
    saveDb(seeded);
    try { localStorage.removeItem('pt_token'); } catch {}
    return seeded;
  }

  function makeToken(user) {
    const payload = { sub: user.id, role: user.role, tv: user.tokenVersion || 0, demo: true };
    return 'demo.' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  }

  function parseToken(reqHeaders) {
    const auth = reqHeaders.get('Authorization') || '';
    if (!auth.startsWith('Bearer demo.')) return null;
    try {
      const raw = auth.slice('Bearer demo.'.length);
      const data = JSON.parse(decodeURIComponent(escape(atob(raw))));
      const db = loadDb();
      const user = db.users.find(u => u.id === data.sub);
      if (!user || (user.tokenVersion || 0) !== (data.tv || 0)) return null;
      return user;
    } catch {
      return null;
    }
  }

  function jsonRes(obj, status = 200) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  function bad(msg) { return jsonRes({ error: msg }, 400); }
  function unauth() { return jsonRes({ error: 'Session expired' }, 401); }
  function forbid() { return jsonRes({ error: 'Forbidden' }, 403); }
  function notFound() { return jsonRes({ error: 'Not found' }, 404); }

  function addNotif(db, userId, title, body, link = '#me') {
    db.notifications.unshift({
      id: ++db.seq.notif,
      userId,
      title,
      body,
      link,
      isRead: false,
      createdAt: new Date().toISOString()
    });
    if (db.notifications.length > 100) db.notifications.length = 100;
  }

  function readFileAsDataUrl(file) {
    return new Promise(resolve => {
      if (!file || file.size > MAX_DATAURL_BYTES) return resolve(null);
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => resolve(null);
      r.readAsDataURL(file);
    });
  }

  function validateDemoFile(file) {
    if (!file || file.size === 0 || file.size > 5_000_000) return 'الملف لازم يكون أقل من 5MB';
    const ext = (file.name || '').toLowerCase();
    const ok = ext.endsWith('.jpg') || ext.endsWith('.jpeg') || ext.endsWith('.png') || ext.endsWith('.pdf')
      || ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type);
    if (!ok) return 'مسموح JPG أو PNG أو PDF بس';
    return null;
  }

  function dataUrlToBlob(dataUrl, fallbackMime = 'application/octet-stream') {
    const [head, b64] = dataUrl.split(',');
    const mimeMatch = head && head.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : fallbackMime;
    const bin = atob(b64 || '');
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  async function handleApi(urlPath, init = {}) {
    const method = (init.method || 'GET').toUpperCase();
    const headers = new Headers(init.headers || {});
    const isForm = init.body instanceof FormData;
    const parseJson = () => {
      if (!init.body || isForm) return {};
      try { return typeof init.body === 'string' ? JSON.parse(init.body) : init.body; }
      catch { return {}; }
    };

    const db = loadDb();

    // --- Public endpoints ---
    if (urlPath === '/packages' && method === 'GET') {
      const list = db.packages
        .filter(p => p.isActive)
        .sort((a, b) => a.days - b.days);
      return jsonRes(list);
    }

    if (urlPath === '/settings' && method === 'GET') {
      return jsonRes({ ...db.settings });
    }

    if (urlPath === '/register' && method === 'POST') {
      const r = parseJson();
      const name = String(r.name || '').trim();
      const phone = String(r.phone || '').trim();
      const password = String(r.password || '');
      if (name.length < 2 || name.length > 100 || phone.length < 10 || phone.length > 20 || !/^\d+$/.test(phone)) {
        return bad('اكتب الاسم ورقم موبايل صحيح');
      }
      if (phone === RESERVED_ADMIN_PHONE || phone === '01000000001') {
        return bad('الرقم ده محجوز لإدارة الموقع');
      }
      if (password.length < 8 || password.length > 70) {
        return bad('الباسورد 8 حروف على الأقل');
      }
      if (db.users.some(u => u.phone === phone)) {
        return bad('الرقم مسجل قبل كده');
      }
      const user = {
        id: ++db.seq.user,
        name,
        phone,
        password,
        role: 'client',
        goal: '',
        health: '',
        tokenVersion: 0,
        createdAt: new Date().toISOString()
      };
      db.users.push(user);
      addNotif(db, user.id, 'أهلاً بك في YK Online Coaching 🎉', 'تم إنشاء حسابك التجريبي بنجاح. اختار باقتك للبدء.', '#me');
      saveDb(db);
      return jsonRes({ token: makeToken(user) });
    }

    if (urlPath === '/login' && method === 'POST') {
      const r = parseJson();
      const phone = String(r.phone || '').trim();
      const password = String(r.password || '');
      const user = db.users.find(u => u.phone === phone && u.password === password);
      if (!user) return bad('الرقم أو الباسورد غلط');
      return jsonRes({ token: makeToken(user) });
    }

    // --- Authenticated endpoints ---
    const meUser = parseToken(headers);
    if (!meUser) return unauth();
    const isCoach = meUser.role === 'coach';
    const canAccess = id => isCoach || meUser.id === id;

    if (urlPath === '/me' && method === 'GET') {
      return jsonRes({ id: meUser.id, role: meUser.role });
    }

    if (urlPath === '/notifications' && method === 'GET') {
      const list = db.notifications
        .filter(n => n.userId === meUser.id)
        .slice(0, 30);
      return jsonRes(list);
    }

    if (urlPath === '/notifications/read-all' && method === 'POST') {
      db.notifications.forEach(n => { if (n.userId === meUser.id) n.isRead = true; });
      saveDb(db);
      return jsonRes({ ok: true });
    }

    if (urlPath === '/me/password' && method === 'POST') {
      const r = parseJson();
      if (!r.newPassword || r.newPassword.length < 8 || r.newPassword.length > 70) {
        return bad('الباسورد الجديد 8 حروف على الأقل');
      }
      if (meUser.password !== (r.currentPassword || '')) {
        return bad('الباسورد الحالي غلط');
      }
      meUser.password = r.newPassword;
      meUser.tokenVersion = (meUser.tokenVersion || 0) + 1;
      saveDb(db);
      return jsonRes({ token: makeToken(meUser) });
    }

    if (urlPath === '/profile' && method === 'PUT') {
      const r = parseJson();
      if ((r.goal || '').length > 300 || (r.health || '').length > 1500) return bad('الكلام طويل');
      meUser.goal = r.goal || '';
      meUser.health = r.health || '';
      saveDb(db);
      return jsonRes({ ok: true });
    }

    if (urlPath === '/checkins' && method === 'POST') {
      const r = parseJson();
      const w = Number(r.weight);
      const waist = r.waist == null || r.waist === '' ? null : Number(r.waist);
      if (Number.isNaN(w) || w < 25 || w > 350 || (waist !== null && (waist < 30 || waist > 250)) || (r.notes || '').length > 1000) {
        return bad('راجع الأرقام');
      }
      db.checkins.push({
        id: ++db.seq.checkin,
        userId: meUser.id,
        weight: w,
        waist,
        notes: r.notes || '',
        at: new Date().toISOString()
      });
      saveDb(db);
      return jsonRes({ ok: true });
    }

    if (urlPath === '/subscriptions' && method === 'POST') {
      const form = isForm ? init.body : new FormData();
      const pkgId = Number(form.get('packageId'));
      const file = form.get('file');
      if (!pkgId) return bad('اختار باقة');
      if (!file || !(file instanceof File) || file.size === 0) return bad('ارفع صورة إيصال التحويل الأول');
      if (!db.packages.some(p => p.id === pkgId && p.isActive)) return bad('الباقة غير متاحة');
      if (db.subscriptions.some(s => s.userId === meUser.id && s.status === 'pending')) {
        return bad('عندك طلب قيد المراجعة');
      }
      const ferr = validateDemoFile(file);
      if (ferr) return bad(ferr);
      const dataUrl = await readFileAsDataUrl(file);
      db.files.push({
        id: ++db.seq.file,
        userId: meUser.id,
        uploadedBy: meUser.id,
        category: 'receipt',
        name: file.name,
        mime: file.type || 'application/octet-stream',
        dataUrl,
        textContent: dataUrl ? null : `Demo receipt file metadata: ${file.name}`,
        createdAt: new Date().toISOString()
      });
      db.subscriptions.push({
        id: ++db.seq.sub,
        userId: meUser.id,
        packageId: pkgId,
        status: 'pending',
        startsAt: null,
        endsAt: null,
        createdAt: new Date().toISOString()
      });
      const coachUser = db.users.find(u => u.role === 'coach');
      const pkg = db.packages.find(p => p.id === pkgId);
      if (coachUser) {
        addNotif(db, coachUser.id, 'طلب اشتراك جديد ⏳', `${meUser.name} رفع إيصال ${pkg?.name || ''}`, '#me');
      }
      saveDb(db);
      return jsonRes({ ok: true });
    }

    let m;

    // GET /clients/:id
    if ((m = urlPath.match(/^\/clients\/(\d+)$/)) && method === 'GET') {
      const id = Number(m[1]);
      if (!canAccess(id)) return forbid();
      const u = db.users.find(x => x.id === id);
      if (!u) return notFound();
      const now = Date.now();
      const subs = db.subscriptions
        .filter(s => s.userId === id)
        .sort((a, b) => b.id - a.id)
        .map(s => ({
          id: s.id,
          package: db.packages.find(p => p.id === s.packageId)?.name || '',
          status: s.status,
          endsAt: s.endsAt
        }));
      const active = db.subscriptions.some(s => s.userId === id && s.status === 'active' && s.endsAt && new Date(s.endsAt).getTime() > now);
      const plans = (active || isCoach)
        ? db.plans.filter(p => p.userId === id).sort((a, b) => b.id - a.id).map(({ id, kind, title, body }) => ({ id, kind, title, body }))
        : [];
      const checkins = db.checkins
        .filter(c => c.userId === id)
        .sort((a, b) => b.id - a.id)
        .slice(0, 26)
        .map(({ weight, waist, notes, at }) => ({ weight, waist, notes, at }));
      const files = db.files
        .filter(f => f.userId === id)
        .sort((a, b) => b.id - a.id)
        .map(({ id, name, category }) => ({ id, name, category }));
      const messages = db.messages
        .filter(msg => msg.userId === id)
        .slice(-100)
        .map(({ id, sender, body }) => ({ id, sender, body }));
      return jsonRes({
        user: { id: u.id, name: u.name, phone: u.phone, goal: u.goal, health: u.health, role: u.role },
        active,
        subs,
        plans,
        checkins,
        files,
        messages
      });
    }

    // POST /clients/:id/messages
    if ((m = urlPath.match(/^\/clients\/(\d+)\/messages$/)) && method === 'POST') {
      const id = Number(m[1]);
      if (!canAccess(id)) return forbid();
      const r = parseJson();
      const body = String(r.body || '').trim();
      if (!body || body.length > 1000) return bad('رسالة فاضية أو طويلة');
      db.messages.push({ id: ++db.seq.msg, userId: id, sender: meUser.id, body });
      saveDb(db);
      return jsonRes({ ok: true });
    }

    // POST /clients/:id/files
    if ((m = urlPath.match(/^\/clients\/(\d+)\/files$/)) && method === 'POST') {
      const id = Number(m[1]);
      if (!canAccess(id)) return forbid();
      const count = db.files.filter(f => f.userId === id).length;
      if (count >= MAX_FILES_PER_CLIENT) return bad(`وصلت للحد الأقصى (${MAX_FILES_PER_CLIENT} ملف). امسح ملف قديم الأول.`);
      const form = isForm ? init.body : new FormData();
      const file = form.get('file');
      const ferr = validateDemoFile(file);
      if (ferr) return bad(ferr);
      const dataUrl = await readFileAsDataUrl(file);
      db.files.push({
        id: ++db.seq.file,
        userId: id,
        uploadedBy: meUser.id,
        category: 'general',
        name: file.name,
        mime: file.type || 'application/octet-stream',
        dataUrl,
        textContent: dataUrl ? null : `Demo file metadata: ${file.name} (${file.size} bytes)`,
        createdAt: new Date().toISOString()
      });
      saveDb(db);
      return jsonRes({ ok: true });
    }

    // GET /files/:fileId
    if ((m = urlPath.match(/^\/files\/(\d+)$/)) && method === 'GET') {
      const fileId = Number(m[1]);
      const f = db.files.find(x => x.id === fileId);
      if (!f || !canAccess(f.userId)) return notFound();
      const blob = f.dataUrl
        ? dataUrlToBlob(f.dataUrl, f.mime)
        : new Blob([f.textContent || `Demo file: ${f.name}`], { type: 'text/plain;charset=utf-8' });
      return new Response(blob, {
        status: 200,
        headers: { 'Content-Type': blob.type || 'application/octet-stream' }
      });
    }

    // DELETE /files/:fileId
    if ((m = urlPath.match(/^\/files\/(\d+)$/)) && method === 'DELETE') {
      const fileId = Number(m[1]);
      const idx = db.files.findIndex(x => x.id === fileId);
      if (idx === -1 || !canAccess(db.files[idx].userId)) return notFound();
      db.files.splice(idx, 1);
      saveDb(db);
      return jsonRes({ ok: true });
    }

    // --- Coach endpoints ---
    if (urlPath.startsWith('/coach/')) {
      if (!isCoach) return forbid();

      if (urlPath === '/coach/clients' && method === 'GET') {
        const list = db.users
          .filter(u => u.role === 'client')
          .map(u => {
            const latestSub = db.subscriptions
              .filter(s => s.userId === u.id)
              .sort((a, b) => b.id - a.id)[0];
            return {
              id: u.id,
              name: u.name,
              phone: u.phone,
              subId: latestSub?.id || null,
              status: latestSub?.status || null,
              package: latestSub ? (db.packages.find(p => p.id === latestSub.packageId)?.name || '') : null,
              endsAt: latestSub?.endsAt || null
            };
          })
          .sort((a, b) => {
            const ap = a.status === 'pending' ? 0 : 1;
            const bp = b.status === 'pending' ? 0 : 1;
            return ap !== bp ? ap - bp : b.id - a.id;
          });
        return jsonRes(list);
      }

      if (urlPath === '/coach/packages' && method === 'GET') {
        return jsonRes([...db.packages].sort((a, b) => a.days - b.days || a.id - b.id));
      }

      if (urlPath === '/coach/packages' && method === 'POST') {
        const r = parseJson();
        if (!String(r.name || '').trim() || r.details == null || r.price < 0 || !r.days || r.days < 1) {
          return bad('راجع بيانات الباقة');
        }
        const pkg = {
          id: ++db.seq.pkg,
          name: String(r.name).trim(),
          details: String(r.details),
          price: r.price == null ? null : Number(r.price),
          oldPrice: r.oldPrice == null ? null : Number(r.oldPrice),
          badge: r.badge || null,
          days: Number(r.days),
          isActive: true
        };
        db.packages.push(pkg);
        saveDb(db);
        return jsonRes({ id: pkg.id });
      }

      if ((m = urlPath.match(/^\/coach\/packages\/(\d+)$/)) && method === 'PUT') {
        const id = Number(m[1]);
        const pkg = db.packages.find(p => p.id === id);
        if (!pkg) return notFound();
        const r = parseJson();
        if (!String(r.name || '').trim() || r.details == null || r.price < 0 || !r.days || r.days < 1) {
          return bad('راجع بيانات الباقة');
        }
        pkg.name = String(r.name).trim();
        pkg.details = String(r.details);
        pkg.price = r.price == null ? null : Number(r.price);
        pkg.oldPrice = r.oldPrice == null ? null : Number(r.oldPrice);
        pkg.badge = r.badge || null;
        pkg.days = Number(r.days);
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/packages\/(\d+)\/active$/)) && method === 'PUT') {
        const id = Number(m[1]);
        const pkg = db.packages.find(p => p.id === id);
        if (!pkg) return notFound();
        pkg.isActive = Boolean(parseJson().isActive);
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/packages\/(\d+)$/)) && method === 'DELETE') {
        const id = Number(m[1]);
        if (db.subscriptions.some(s => s.packageId === id)) {
          return bad('الباقة مرتبطة باشتراكات — استخدم زر إخفاء بدلاً من الحذف');
        }
        db.packages = db.packages.filter(p => p.id !== id);
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if (urlPath === '/coach/stats' && method === 'GET') {
        const now = Date.now();
        const in7d = now + 7 * 86400_000;
        const totalClients = db.users.filter(u => u.role === 'client').length;
        const activeUserIds = new Set();
        const expUserIds = new Set();
        let pendingSubs = 0;
        for (const s of db.subscriptions) {
          if (s.status === 'pending') pendingSubs++;
          if (s.status === 'active' && s.endsAt) {
            const end = new Date(s.endsAt).getTime();
            if (end > now) {
              activeUserIds.add(s.userId);
              if (end <= in7d) expUserIds.add(s.userId);
            }
          }
        }
        return jsonRes({ totalClients, activeSubs: activeUserIds.size, pendingSubs, expiringSoon: expUserIds.size });
      }

      if (urlPath === '/coach/settings' && method === 'PUT') {
        const items = parseJson();
        Object.entries(items).forEach(([k, v]) => {
          if (k && k.length <= 60 && String(v ?? '').length <= 4000) db.settings[k] = String(v ?? '');
        });
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/subscriptions\/(\d+)\/(approve|reject|pause)$/)) && method === 'POST') {
        const subId = Number(m[1]);
        const action = m[2];
        const sub = db.subscriptions.find(s => s.id === subId);
        if (!sub) return notFound();
        if (action === 'approve' && sub.status === 'pending') {
          const pkg = db.packages.find(p => p.id === sub.packageId);
          const now = Date.now();
          const maxEnd = db.subscriptions
            .filter(s => s.userId === sub.userId && s.status === 'active' && s.endsAt && new Date(s.endsAt).getTime() > now)
            .reduce((mx, s) => Math.max(mx, new Date(s.endsAt).getTime()), now);
          sub.status = 'active';
          sub.startsAt = new Date(maxEnd).toISOString();
          sub.endsAt = new Date(maxEnd + (pkg?.days || 30) * 86400_000).toISOString();
          addNotif(db, sub.userId, 'تم تفعيل اشتراكك 🎉', 'اشتراكك بقى نشط دلوقتي وتقدر تشوف برنامجك كامل.', '#me');
        } else if (action === 'reject' && sub.status === 'pending') {
          sub.status = 'rejected';
          addNotif(db, sub.userId, 'تحديث على طلب الاشتراك', 'تم رفض طلب الاشتراك، تواصل مع الكوتش للاستفسار.', '#me');
        } else if (action === 'pause' && sub.status === 'active') {
          sub.status = 'rejected';
          addNotif(db, sub.userId, 'تم إيقاف الاشتراك مؤقتاً', 'تواصل مع الكوتش لو حابب تعيد التفعيل.', '#me');
        }
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/clients\/(\d+)\/extend$/)) && method === 'POST') {
        const id = Number(m[1]);
        const days = Number(parseJson().days);
        if (days < 1 || days > 365) return bad('عدد الأيام من 1 إلى 365');
        const activeSub = db.subscriptions
          .filter(s => s.userId === id && s.status === 'active')
          .sort((a, b) => new Date(b.endsAt || 0) - new Date(a.endsAt || 0))[0];
        if (!activeSub) return bad('لا يوجد اشتراك مفعّل لهذا العميل');
        const base = activeSub.endsAt && new Date(activeSub.endsAt).getTime() > Date.now()
          ? new Date(activeSub.endsAt).getTime()
          : Date.now();
        activeSub.endsAt = new Date(base + days * 86400_000).toISOString();
        addNotif(db, id, `تم تمديد اشتراكك +${days} يوم ✨`, 'بالتوفيق في تكملة مشوارك مع الكوتش.', '#me');
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/clients\/(\d+)$/)) && method === 'PUT') {
        const id = Number(m[1]);
        const u = db.users.find(x => x.id === id && x.role === 'client');
        if (!u) return notFound();
        const r = parseJson();
        u.name = String(r.name || '').trim();
        u.goal = r.goal || '';
        u.health = r.health || '';
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/clients\/(\d+)\/password$/)) && method === 'POST') {
        const id = Number(m[1]);
        const r = parseJson();
        if (!r.value || r.value.length < 8 || r.value.length > 70) return bad('الباسورد 8 حروف على الأقل');
        const u = db.users.find(x => x.id === id && x.role === 'client');
        if (u) {
          u.password = r.value;
          u.tokenVersion = (u.tokenVersion || 0) + 1;
          saveDb(db);
        }
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/clients\/(\d+)$/)) && method === 'DELETE') {
        const id = Number(m[1]);
        db.notifications = db.notifications.filter(x => x.userId !== id);
        db.messages = db.messages.filter(x => x.userId !== id && x.sender !== id);
        db.files = db.files.filter(x => x.userId !== id && x.uploadedBy !== id);
        db.checkins = db.checkins.filter(x => x.userId !== id);
        db.plans = db.plans.filter(x => x.userId !== id);
        db.subscriptions = db.subscriptions.filter(x => x.userId !== id);
        db.users = db.users.filter(x => !(x.id === id && x.role === 'client'));
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/clients\/(\d+)\/plans$/)) && method === 'POST') {
        const id = Number(m[1]);
        const r = parseJson();
        if (!['workout', 'nutrition'].includes(r.kind) || !String(r.title || '').trim() || !String(r.body || '').trim()) {
          return bad('كمّل البيانات');
        }
        db.plans.push({
          id: ++db.seq.plan,
          userId: id,
          kind: r.kind,
          title: String(r.title).trim(),
          body: String(r.body)
        });
        addNotif(db, id, r.kind === 'workout' ? 'نزل لك برنامج تمرين جديد 🏋️' : 'نزل لك نظام تغذية جديد 🥗', String(r.title).trim(), '#me');
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/plans\/(\d+)$/)) && method === 'PUT') {
        const id = Number(m[1]);
        const p = db.plans.find(x => x.id === id);
        if (!p) return notFound();
        const r = parseJson();
        if (!['workout', 'nutrition'].includes(r.kind) || !String(r.title || '').trim() || !String(r.body || '').trim()) {
          return bad('كمّل البيانات');
        }
        p.kind = r.kind;
        p.title = String(r.title).trim();
        p.body = String(r.body);
        addNotif(db, p.userId, 'تم تحديث برنامجك ✏️', p.title, '#me');
        saveDb(db);
        return jsonRes({ ok: true });
      }

      if ((m = urlPath.match(/^\/coach\/plans\/(\d+)$/)) && method === 'DELETE') {
        const id = Number(m[1]);
        db.plans = db.plans.filter(x => x.id !== id);
        saveDb(db);
        return jsonRes({ ok: true });
      }
    }

    return notFound();
  }

  // Intercept window.fetch for `/api/*` only
  const origFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
    let path = '';
    if (rawUrl.startsWith('/api/')) path = rawUrl.slice(4);
    else if (rawUrl === '/api') path = '/';
    else {
      try {
        const u = new URL(rawUrl, location.href);
        if (u.origin === location.origin && u.pathname.startsWith('/api/')) {
          path = u.pathname.slice(4);
        }
      } catch {}
    }
    if (path) {
      return Promise.resolve().then(() => handleApi(path, init));
    }
    return origFetch(input, init);
  };

  // Inject unobtrusive Demo Quick-Access controls on the Login screen
  function attachDemoUi() {
    const authShell = document.querySelector('.auth-shell');
    if (!authShell || authShell.querySelector('.demo-panel')) return;
    const isAr = document.documentElement.lang !== 'en';
    const box = document.createElement('div');
    box.className = 'demo-panel';
    box.innerHTML = `
      <div class="demo-head">
        <span class="demo-pill">${isAr ? 'معاينة تفاعلية • Demo' : 'Interactive Demo'}</span>
        <button type="button" class="demo-reset-btn" id="demo-reset-btn">${isAr ? '↺ إعادة ضبط البيانات' : '↺ Reset Demo Data'}</button>
      </div>
      <p class="demo-note">
        ${isAr
          ? 'دي نسخة عرض ثابتة على GitHub Pages بدون سيرفر — البيانات بتتحفظ محلياً في متصفحك لتجربة كل الميزات.'
          : 'This is a static GitHub Pages preview with no backend — changes are stored locally in your browser.'}
      </p>
      <div class="demo-btns">
        <button type="button" class="small" id="demo-login-coach">${isAr ? '🎛️ دخول تجريبي كأدمن' : '🎛️ Try Admin Panel'}</button>
        <button type="button" class="small ghost" id="demo-login-client">${isAr ? '👤 دخول تجريبي كعميل' : '👤 Try Client Portal'}</button>
      </div>
    `;
    authShell.appendChild(box);

    const fillAndSubmit = (phone, pass) => {
      const form = authShell.querySelector('#auth-form');
      if (!form) return;
      const loginTab = authShell.querySelector('[data-amode="login"]');
      if (loginTab && !loginTab.classList.contains('on')) {
        loginTab.click();
        setTimeout(() => fillAndSubmit(phone, pass), 20);
        return;
      }
      const phoneEl = form.querySelector('input[name="phone"]');
      const passEl = form.querySelector('input[name="password"]');
      if (phoneEl && passEl) {
        phoneEl.value = phone;
        passEl.value = pass;
        form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    };

    box.querySelector('#demo-login-coach').onclick = () => fillAndSubmit('01000000001', 'coach1234');
    box.querySelector('#demo-login-client').onclick = () => fillAndSubmit('01000000002', 'client1234');
    box.querySelector('#demo-reset-btn').onclick = () => {
      resetDb();
      location.reload();
    };
  }

  // Subtle top demo ribbon note only? No, keep header crisp and clean per rules!
  // Watch #app mutations so Demo buttons appear smoothly whenever #login renders.
  const initObserver = () => {
    const appEl = document.getElementById('app');
    if (!appEl) return;
    attachDemoUi();
    new MutationObserver(attachDemoUi).observe(appEl, { childList: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initObserver);
  else initObserver();
})();

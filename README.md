# YK Online Coaching — Coach Youssef Kamar

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-f5b82e?style=for-the-badge)](https://j-o-n-y1.github.io/yk-online-coaching-demo/)
[![Built by](https://img.shields.io/badge/Engineered%20by-Youssef%20Almohamady-09090b?style=for-the-badge&logo=github)](https://github.com/j-o-n-y1)

![COACH YOUSSEF KAMAR — YK ONLINE COACHING](img/og-preview.jpg)

نسخة معاينة تفاعلية ثابتة (**Static Demo**) لمنصة التدريب الأونلاين **COACH YOUSSEF KAMAR — YK ONLINE COACHING**، مستضافة على **GitHub Pages** بنفس أسلوب [Almohamady Hub](https://j-o-n-y1.github.io/Youssef-Learning-Hub/).

---

## Live Preview
- **الموقع المباشر:** https://j-o-n-y1.github.io/yk-online-coaching-demo/
- من صفحة **دخول** تقدر تجرب بضغطة واحدة:
  - **لوحة الأدمن v5** (إحصائيات KPIs، إدارة العملاء، الباقات والعروض والخصومات، بانر العروض، والـ CMS الكامل).
  - **بروفايل العميل** (البرامج، مؤقت الراحة، منحنى الوزن SVG، الملفات، الشات، والاشتراك).

## أبرز المميزات
- **واجهة ثنائية اللغة:** عربي `RTL` / إنجليزي `LTR` مع الحفاظ على الهوية البصرية (`#09090b` / `#18181d` / `#f5b82e`).
- **متجاوبة بالكامل:** مصممة من مقاس موبايل `360px` حتى شاشات اللابتوب بدون تكسير للشارات أو الأزرار.
- **دفع يدوي آمن:** InstaPay أو فودافون كاش مع رفع إيصال تحويل إجباري وتفعيل/رفض من لوحة الكوتش.
- **أمان وجودة:** تمرير كل مدخلات المستخدم عبر `esc()`، وحجم خط حقول الإدخال `16px`.
- **صورة مشاركة احترافية (Open Graph):** `1200×630` لعرض مميز عند إرسال الرابط على واتساب وفيسبوك وتليجرام.

## التقنيات (Full Architecture)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (AR RTL / EN LTR)
- **Demo Layer:** [`mock-api.js`](mock-api.js) (يعترض طلبات `/api/*` ويخزن البيانات تجريبياً في `localStorage`)
- **Production Backend:** ASP.NET Core (`.NET 10`) + Dapper + SQL Server + JWT Auth + `TokenVersion`

## الربط بالباك-إند الفعلي (MonsterASP)
1. ضع `index.html`, `style.css`, `app.js`, و`img/` داخل مجلد `wwwroot/` في مشروع `PtCoach`.
2. احذف `<script src="mock-api.js"></script>` من `index.html` واحذف ملف `mock-api.js`.
3. حدّث الدومين داخل وسوم `og:url`, `og:image`, `og:image:secure_url`, و`twitter:image` في `index.html`.
4. شغّل `database.sql` وعدّل `appsettings.json` ثم `dotnet publish -c Release -o publish`.

---

## Author & Attribution
**Designed & Engineered by [Youssef Almohamady](https://github.com/j-o-n-y1)**  
Founder & Builder of [Almohamady Hub](https://j-o-n-y1.github.io/Youssef-Learning-Hub/) · BIS · Data, SQL, Power BI & Web Engineering

© 2027 Youssef Almohamady (Almohamady Hub). All Rights Reserved — see [`LICENSE`](LICENSE).  
*(Brand identity & coaching media belong to Coach Youssef Kamar — YK Online Coaching.)*

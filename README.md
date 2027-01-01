# YK Online Coaching — Static Demo (GitHub Pages)

نسخة معاينة تفاعلية ثابتة (**Static Demo**) لموقع **COACH YOUSSEF KAMAR — YK ONLINE COACHING**، مصممة للعرض على **GitHub Pages** بنفس طريقة `Youssef-Learning-Hub`.

## ماذا تعمل هذه النسخة؟
- تحافظ على نفس ملفات الواجهة الأصلية (`index.html`, `style.css`, `app.js`, `img/*`).
- تحتوي على [`mock-api.js`](mock-api.js) الذي يعترض طلبات `/api/*` ويحفظ كل التعديلات مؤقتاً في `localStorage` داخل متصفح الزائر.
- تتيح تجربة:
  - الصفحة الرئيسية (AR RTL / EN LTR)، الباقات والخصومات، بانر العروض، معرض التحولات والآراء + Lightbox.
  - **دخول تجريبي كأدمن / كوتش** لتجربة لوحة الأدمن v5 كاملة (الإحصائيات KPIs، إدارة العملاء، الباقات والعروض، الـ CMS الكامل، والإشعارات).
  - **دخول تجريبي كعميل مشترك** لتجربة البرامج، مؤقت الراحة، تسجيل الوزن ورسم التطور، رفع/تحميل الملفات، الشات، والاشتراك مع رفع إيصال تجريبي.

## كيف تربطها بالباك-إند الفعلي (ASP.NET Core + SQL Server)؟
1. ضع محتويات `index.html`, `style.css`, `app.js`, و`img/` داخل مجلد `wwwroot/` في مشروع `PtCoach`.
2. احذف السطر التالي من `index.html`:
   ```html
   <script src="mock-api.js"></script>
   ```
3. احذف ملف `mock-api.js` (لن تحتاج إليه بعد تشغيل السيرفر).
4. شغّل `database.sql` وعدّل `appsettings.json` ثم `dotnet run` / `dotnet publish -c Release -o publish` وارفع على MonsterASP.

> ملاحظة: لا توجد أي بيانات حقيقية أو كلمات مرور إنتاجية داخل هذا المستودع؛ جميع الحسابات والبيانات هنا تجريبية للمعاينة فقط.

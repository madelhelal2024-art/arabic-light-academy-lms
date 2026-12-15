# أكاديمية أرابيك لايت — Arabic Light Academy LMS

منصة تعليمية كاملة (LMS) بالعربية RTL: موقع عام، كتالوج دورات، كتب، حصص مباشرة، ولوحات تحكم للمدير والمحاضر والطالب، مع مشغّل دروس واختبارات وشهادات وكوبونات وخطط اشتراك.

**التقنيات:** Next.js (App Router) + TypeScript + Supabase (Auth + Postgres + RLS) — النشر على Vercel، الكود على GitHub.

## التشغيل محليًا
```bash
npm install
npm run dev
```
بدون أي إعدادات يعمل التطبيق في **وضع Demo كامل**: بيانات تجريبية جاهزة، وأزرار دخول فوري للأدوار الثلاثة (مدير / محاضر / طالب) من صفحة تسجيل الدخول، وكل التعديلات تُحفظ في متصفحك (localStorage).

## ربط Supabase (مشروع جديد)
1. أنشئ **مشروعًا جديدًا** في [supabase.com](https://supabase.com) (لا تستخدم مشروعًا قائمًا).
2. في **SQL Editor**: الصق محتوى `supabase/schema.sql` وشغّله، ثم `supabase/seed.sql`.
3. من **Settings → API** انسخ `Project URL` و`anon public key`.
4. في Vercel → مشروعك الجديد → **Settings → Environment Variables** أضف:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   ثم أعد النشر (Redeploy). محليًا ضعهما في `.env.local` (انظر `.env.example`).
5. سجّل حسابك من صفحة «حساب جديد» في الموقع، ثم اجعل نفسك مديرًا من SQL Editor:
   ```sql
   update public.profiles set role='admin' where email='بريدك@هنا';
   ```

## الحسابات التجريبية
في وضع Demo لا توجد كلمات مرور: أزرار «دخول تجريبي فوري» في صفحة الدخول تدخلك كمدير أو محاضر أو طالب مباشرة. بعد ربط Supabase تصبح الحسابات حقيقية عبر Supabase Auth، والدور يُحفظ في جدول `profiles`.

## البنية
- `src/app/` — الصفحات: الرئيسية، الدورات، الكتب، الحصص المباشرة، الدخول/التسجيل، `dashboard/[role]`، `learn/[courseId]`
- `src/lib/seed.ts` — البيانات التجريبية
- `src/lib/store.tsx` — حالة التطبيق (Demo + Supabase Auth)
- `supabase/schema.sql` — الجداول وسياسات RLS
- `supabase/seed.sql` — بيانات ابتدائية

## ملاحظات
- لا تضع أي مفاتيح سرية في الكود؛ `SUPABASE_SERVICE_ROLE_KEY` للخادم فقط ولا يُستخدم في المتصفح.
- بوابات الدفع (Stripe/Paymob) تُفعّل بمفاتيحها في متغيرات بيئة Vercel.

## البريد الإلكتروني والإشعارات
كل إشعارات الإدارة (تسجيل طالب جديد، طلب انضمام محاضر، تسجيل في دورة، طلب دفع يدوي، رسائل التواصل والدعم) تُرسل إلى **arabiclightacademy@gmail.com** افتراضيًا، ويمكن تغييره من لوحة المدير ← الإعدادات والهوية ← بريد إشعارات الإدارة، أو بمتغير البيئة `ADMIN_NOTIFICATION_EMAIL`.

- **الاستقبال على Gmail** لا يحتاج أي إعداد.
- **الإرسال** يحتاج مزوّد بريد: أنشئ حساب Resend، وثّق دومينك، ثم أضف في Vercel (المشروع الجديد فقط) المتغيرات `RESEND_API_KEY` و`EMAIL_FROM` و`ADMIN_NOTIFICATION_EMAIL=arabiclightacademy@gmail.com` وأعد النشر. بدون المفتاح تعمل الإشعارات في وضع Demo (تُسجّل في سجلات الخادم ولا تُرسل فعليًا).
- **رسائل Supabase Auth** (تأكيد الحساب واستعادة كلمة المرور): من مشروع Supabase الجديد ← Authentication ← SMTP Settings فعّل SMTP مخصصًا بنفس مزوّد البريد، واضبط Sender email على بريد دومينك الموثّق.

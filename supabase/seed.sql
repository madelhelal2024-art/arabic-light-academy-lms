-- Demo seed data — run after schema.sql in the NEW Supabase project.
insert into public.categories(name_ar,name_en,slug) values
 ('القرآن والتجويد','Quran & Tajweed','tajweed'),
 ('العربية القرآنية','Qur''anic Arabic','quranic-arabic'),
 ('النحو والصرف','Grammar & Morphology','grammar'),
 ('العربية للأطفال','Arabic for Kids','kids'),
 ('العربية لغير الناطقين','Arabic for Non-Native Speakers','non-native'),
 ('البلاغة والأدب','Rhetoric & Literature','rhetoric')
on conflict (slug) do nothing;

insert into public.courses(title_ar,title_en,short_desc_ar,level,price,old_price,status,featured)
select v.title_ar,v.title_en,v.descr,v.level,v.price,v.old_price,'published',v.featured
from (values
 ('العربية القرآنية من الصفر','Qur''anic Arabic from Zero','افهم كلمات القرآن وتراكيبه خطوة بخطوة','beginner',499,799,true),
 ('أحكام التجويد كاملة','Complete Tajweed Rules','مخارج الحروف وأحكام النون والمدود','intermediate',649,999,true),
 ('النحو الميسّر بالأمثلة القرآنية','Easy Grammar','قواعد النحو بأمثلة حية من القرآن','intermediate',449,699,true),
 ('العربية للأطفال — مستوى النجوم','Arabic for Kids: Stars','قصص وألعاب تعلّم طفلك العربية بحب','beginner',349,549,true),
 ('العربية بين يديك — الكتاب الأول','Al-Arabiya Bayna Yadayk 1','حوارات واقعية للمحادثة من أول درس','beginner',599,899,true),
 ('حفظ جزء عمّ بالتجويد','Memorize Juz Amma','خطة حفظ متدرجة مع التسميع والمراجعة','beginner',399,599,true)
) as v(title_ar,title_en,descr,level,price,old_price,featured)
where not exists (select 1 from public.courses c where c.title_ar=v.title_ar);

insert into public.books(title,author,category,price) values
 ('العربية بين يديك — الكتاب الأول','د. عبد الرحمن الفوزان وآخرون','مناهج',250),
 ('كلمات القرآن — معجم مصور','أكاديمية أرابيك لايت','معاجم',180),
 ('التجويد المصور','د. أيمن رشدي سويد','تجويد',220),
 ('قصص الحروف للأطفال','أ. خديجة نور','أطفال',95)
on conflict do nothing;

insert into public.subscription_plans(name,price,period,popular,features) values
 ('الخطة الشهرية',299,'monthly',false,'["كل الدورات المسجلة","حصص مباشرة أسبوعية","شهادات إتمام"]'),
 ('الخطة السنوية',2399,'yearly',true,'["كل مزايا الشهرية","خصم 33%","جلسات تصحيح تلاوة فردية","كتب إلكترونية مجانية"]'),
 ('خطة الأسرة',3999,'yearly',false,'["حتى 4 حسابات","تقارير تقدم للأبناء"]')
on conflict do nothing;

insert into public.coupons(code,discount_percent) values
 ('LIGHT20',20),('RAMADAN',30)
on conflict (code) do nothing;

insert into public.announcements(title,body) values
 ('خصم 20% بكود LIGHT20','على كل الدورات حتى نهاية الشهر.')
on conflict do nothing;

insert into public.site_settings(key,value) values
 ('brand','{"siteName":"أكاديمية أرابيك لايت","primary":"#0f766e","accent":"#f59e0b","currency":"ج.م"}')
on conflict (key) do nothing;

-- Make yourself admin AFTER signing up once in the app (replace the email):
-- update public.profiles set role='admin' where email='you@example.com';

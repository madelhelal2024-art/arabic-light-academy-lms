// Seed data mirroring the visible catalog of arabiclightacademy.com:
// four public courses (Tajweed Level 1 and Arabic Levels One to Three,
// Al-Arabiyyah Bayna Yadayk) at 240 USD taught by Arabic Light Academy;
// Islamic Studies and Qur'an Memorization are kept as drafts. Daily Duas
// book at 10 EGP, per-hour live-class plans ($6 / $8 / $12) and the Small
// Group subscription (160/month, 1-day trial).
export const categories = ["التجويد", "الدراسات الإسلامية", "العربية", "العربية للأطفال", "النحو والصرف", "البلاغة والأدب"];
export const instructors = [
 {id:"i1",name:"Arabic Light Academy",title:"أكاديمية متخصصة في العربية والقرآن والتجويد",bio:"فريق من المدرسين والمدرسات المتخصصين والمجازين في تعليم العربية والقرآن الكريم والتجويد والدراسات الإسلامية للكبار والأطفال، داخل الوطن العربي وخارجه.",rating:4.9,students:12000,courses:4},
 {id:"i2",name:"د. سارة الأحمدي",title:"متخصصة التجويد والقراءات",bio:"مجازة بالسند، تدرّس أحكام التجويد بأسلوب تفاعلي مع تصحيح تلاوة مباشر.",rating:5.0,students:2100,courses:2},
 {id:"i3",name:"أ. عمر فاروق",title:"مدرّس العربية والنحو",bio:"يبسّط قواعد العربية بالأمثلة القرآنية والخرائط الذهنية.",rating:4.8,students:1800,courses:3},
 {id:"i4",name:"أ. خديجة نور",title:"معلمة العربية للأطفال",bio:"برامج قصص وأنشطة تجعل العربية لعبة ممتعة للأطفال.",rating:4.9,students:2600,courses:2},
];
let _lid = 0;
const L = (t: string, d: string, type = "video", preview = false) =>
  ({id: "les" + (++_lid), title: t, duration: d, type, preview});
const U = (title: string, lessons: any[]) => ({id: "unit-" + lessons[0].id, title, lessons});

export const seedCourses: any[] = [
 {id:"c1",title:"التجويد — المستوى الأول",titleEn:"Tajweed Level 1 – Foundations of Qur'an Recitation",cat:categories[0],level:"مبتدئ",price:240,oldPrice:0,currency:"USD",rating:4.9,reviews:486,students:3400,instructor:"i1",emoji:"🎙️",color:"#3b2416",status:"published",featured:true,lessonsCount:97,hours:19,language:"العربية / English",createdAt:"2026-11-20",img:"/images/quran.jpg",descEn:"Learn the foundations of Qur'an recitation from scratch: articulation points, the rules of noon and meem, elongation and stopping. Includes listening drills and live recitation correction so you can read with confidence and precision.",durationLabel:"18:39",
  desc:"أساسيات تلاوة القرآن الكريم من الصفر: مخارج الحروف وصفاتها، وأحكام النون الساكنة والتنوين والميم الساكنة، والمدود والوقف والابتداء، مع تدريب سمعي وتصحيح تلاوة مباشر حتى تقرأ بثقة وإتقان.",
  learn:["مخارج الحروف العربية وصفاتها","أحكام النون الساكنة والتنوين","أحكام الميم الساكنة","المدود الطبيعية والفرعية","الوقف والابتداء وعلامات المصحف","تطبيق عملي على قصار السور"],
  requirements:["القدرة على قراءة الحروف العربية","مصحف ورقي أو إلكتروني للمتابعة","لا يشترط أي خبرة سابقة في التجويد"],
  units:[
   U("الوحدة الأولى: مدخل إلى علم التجويد",[L("ما التجويد؟ ولماذا نتعلمه؟","10:24","video",true),L("مراتب القراءة وآداب التلاوة","12:10","video",true),L("الحروف العربية وأصواتها","15:32"),L("تدريبات سمعية على الحروف","09:45","quiz")]),
   U("الوحدة الثانية: مخارج الحروف وصفاتها",[L("مخارج الحروف الحلقية","16:05"),L("مخارج حروف اللسان","18:40"),L("مخارج الشفتين والخيشوم","11:15"),L("صفات الحروف: الهمس والجهر والشدة والرخاوة","17:28"),L("اختبار قصير: المخارج والصفات","08:00","quiz")]),
   U("الوحدة الثالثة: أحكام النون والميم الساكنة",[L("الإظهار الحلقي","13:50"),L("الإدغام بغنة وبغير غنة","15:12"),L("الإقلاب","10:36"),L("الإخفاء الحقيقي","14:20"),L("أحكام الميم الساكنة","12:48")]),
   U("الوحدة الرابعة: المدود والوقف والابتداء",[L("المد الطبيعي وملحقاته","13:05"),L("المد المتصل والمنفصل","14:44"),L("مد البدل واللين والعارض للسكون","15:30"),L("الوقف والابتداء وعلامات المصحف","16:18"),L("تطبيق شامل وتصحيح تلاوة","20:00","live")]),
  ]},
 {id:"c2",title:"العربية — المستوى الأول",titleEn:"Arabic Level 1 (Al-Arabiyyah Bayna Yadayk – Book 1, Part 1)",cat:categories[2],level:"مبتدئ",price:240,oldPrice:0,currency:"USD",rating:4.9,reviews:612,students:4200,instructor:"i1",emoji:"📖",color:"#8a5a36",status:"published",featured:true,lessonsCount:32,hours:20,language:"العربية / English",createdAt:"2026-11-18",img:"/images/student.jpg",descEn:"Start Arabic from the letters and sounds and progress to reading and understanding your first words and sentences. Built around Al-Arabiyyah Bayna Yadayk with Qur'anic and everyday vocabulary and simple dialogues.",durationLabel:"19:55",
  desc:"ابدأ العربية من الحروف والأصوات إلى قراءة الكلمات والجمل الأولى وفهمها، بمفردات قرآنية ويومية وحوارات بسيطة تبني أساسًا متينًا للقراءة والمحادثة.",
  learn:["الحروف العربية بأصواتها وأشكالها","قراءة الكلمات والجمل المشكولة","أهم 300 كلمة قرآنية ويومية","التحية والتعارف والأسرة","الأرقام والألوان والأيام","فهم سورة الفاتحة وقصار السور"],
  requirements:["لا يشترط أي معرفة سابقة بالعربية","دفتر لتدريبات الكتابة","15 دقيقة ممارسة يوميًا"],
  units:[
   U("الوحدة الأولى: الحروف والأصوات",[L("الحروف العربية من الألف إلى الياء","14:20","video",true),L("الحركات القصيرة: الفتحة والضمة والكسرة","12:35","video",true),L("المدود والسكون والشدة","13:48"),L("تدريبات قراءة وكتابة","10:15","quiz")]),
   U("الوحدة الثانية: كلماتي الأولى",[L("كلمات من القرآن الكريم","15:10"),L("الأسرة والبيت","14:02"),L("الأرقام والألوان","11:40"),L("أيام الأسبوع والشهور","10:26")]),
   U("الوحدة الثالثة: جمل وحوارات بسيطة",[L("التحية والتعارف","13:33"),L("هذا / هذه / ذلك","12:18"),L("أنا وأنت وهو: الضمائر","14:55"),L("أسئلة وأجوبة يومية","13:21")]),
   U("الوحدة الرابعة: أقرأ وأفهم",[L("سورة الفاتحة: قراءة وفهم","16:40"),L("قصار السور بالمفردات","15:26"),L("مراجعة شاملة واختبار المستوى","12:00","quiz")]),
  ]},
 {id:"c3",title:"العربية — المستوى الثاني",titleEn:"Arabic Level 2 (Al-Arabiyyah Bayna Yadayk – Book 1, Part 2)",cat:categories[2],level:"متوسط",price:240,oldPrice:0,currency:"USD",rating:4.8,reviews:398,students:2600,instructor:"i1",emoji:"🌿",color:"#a9713f",status:"published",featured:true,lessonsCount:56,hours:28,language:"العربية / English",createdAt:"2026-11-10",img:"/images/study.jpg",descEn:"Move from simple sentences to everyday conversation and reading short texts with Al-Arabiyyah Bayna Yadayk. Covers nominal and verbal sentences, past and present tense, prepositions and possessive constructions.",durationLabel:"13h",
  desc:"انتقل من الجمل البسيطة إلى المحادثة اليومية وقراءة النصوص القصيرة، مع أساسيات النحو: الجملة الاسمية والفعلية، والماضي والمضارع، وحروف الجر والإضافة.",
  learn:["المحادثة اليومية في مواقف واقعية","الجملة الاسمية والفعلية","الفعل الماضي والمضارع والأمر","حروف الجر والإضافة","قراءة نصوص قصيرة دون تشكيل كامل","مفردات السوق والسفر والعمل"],
  requirements:["إتمام المستوى الأول أو ما يعادله","قراءة الكلمات المشكولة بطلاقة نسبية"],
  units:[
   U("الوحدة الأولى: في الحياة اليومية",[L("في السوق والمطعم","14:12","video",true),L("المواصلات والسفر","13:40"),L("الطقس والفصول","11:28"),L("تدريبات محادثة","12:00","live")]),
   U("الوحدة الثانية: الجملة العربية",[L("المبتدأ والخبر","15:36"),L("الفاعل والمفعول به","16:04"),L("حروف الجر والمجرور","13:52"),L("الإضافة والمضاف إليه","14:18")]),
   U("الوحدة الثالثة: الأفعال والأزمنة",[L("الفعل الماضي وتصريفه","16:22"),L("الفعل المضارع وتصريفه","16:45"),L("فعل الأمر والنهي","12:30"),L("أفعال قرآنية شائعة","15:08")]),
   U("الوحدة الرابعة: قراءة ونصوص",[L("قصة قصيرة: قراءة وفهم","17:15"),L("آيات مختارة بالمفردات والإعراب المبسط","18:02"),L("اختبار المستوى الثاني","12:00","quiz")]),
  ]},
 {id:"c4",title:"العربية — المستوى الثالث",titleEn:"Arabic Level 3 (Al-Arabiyyah Bayna Yadayk – Book 2)",cat:categories[2],level:"متقدم",price:240,oldPrice:0,currency:"USD",rating:4.9,reviews:264,students:1750,instructor:"i1",emoji:"🕌",color:"#5b3a29",status:"published",featured:true,lessonsCount:52,hours:26,language:"العربية / English",createdAt:"2026-10-28",img:"/images/desk.jpg",descEn:"An advanced level on the road to fluency with Al-Arabiyyah Bayna Yadayk: Qur'anic and literary texts and deeper grammar. Includes writing practice and free conversation so you can speak with confidence.",durationLabel:"50m",
  desc:"مستوى متقدم نحو الطلاقة: نصوص قرآنية وأدبية، وقواعد أعمق كالنواسخ والمبني للمجهول وأسلوب الشرط، وكتابة فقرات ومحادثة حرة بثقة.",
  learn:["قراءة النصوص القرآنية والأدبية وفهمها","كان وأخواتها وإنّ وأخواتها","المبني للمجهول ونائب الفاعل","أسلوب الشرط والاستثناء","الكتابة: فقرات ورسائل قصيرة","محادثة حرة في موضوعات متنوعة"],
  requirements:["إتمام المستوى الثاني أو ما يعادله","إلمام بأساسيات النحو والصرف"],
  units:[
   U("الوحدة الأولى: نواسخ الجملة الاسمية",[L("كان وأخواتها","15:44","video",true),L("إنّ وأخواتها","15:12"),L("ظنّ وأخواتها","13:58"),L("تدريبات إعراب","11:20","quiz")]),
   U("الوحدة الثانية: أساليب عربية",[L("المبني للمجهول ونائب الفاعل","16:31"),L("أسلوب الشرط وأدواته","17:06"),L("الاستثناء والحال والتمييز","16:48"),L("التوكيد والبدل والعطف","14:37")]),
   U("الوحدة الثالثة: نصوص قرآنية وأدبية",[L("سورة الكهف: مفردات وهدايات","19:24"),L("من الحديث النبوي: قراءة وفهم","17:50"),L("نص أدبي قصير وتحليله","16:16")]),
   U("الوحدة الرابعة: كتابة ومحادثة",[L("كتابة فقرة متماسكة","14:42"),L("محادثة حرة: موضوعات معاصرة","18:00","live"),L("اختبار المستوى الثالث","14:00","quiz")]),
  ]},
 {id:"c5",title:"الدراسات الإسلامية — المستوى الأول",titleEn:"Islamic Studies Level One",cat:categories[1],level:"مبتدئ",price:240,oldPrice:0,currency:"USD",rating:4.9,reviews:341,students:2300,instructor:"i1",emoji:"🌙",color:"#7c4a2d",status:"draft",featured:false,lessonsCount:44,hours:22,language:"العربية / English",createdAt:"2026-10-15",img:"/images/quran-close.jpg",descEn:"A gradual introduction to Islam: the pillars of Islam and faith, purification and prayer, daily remembrances and the Prophet's biography. Clear and suitable for new Muslims and anyone seeking a sound foundation.",durationLabel:"22 ساعة",
  desc:"مدخل متدرج إلى الإسلام: أركان الإسلام والإيمان، والطهارة والصلاة، وأذكار اليوم والليلة، وسيرة النبي ﷺ، بأسلوب واضح مناسب للمسلمين الجدد ولمن يريد تأسيسًا صحيحًا.",
  learn:["أركان الإسلام والإيمان","الطهارة والوضوء خطوة بخطوة","أحكام الصلاة وشروطها وأركانها","أذكار اليوم والليلة","محطات من سيرة النبي ﷺ","الأخلاق والآداب الإسلامية"],
  requirements:["لا يشترط أي خلفية سابقة","مناسب للمسلمين الجدد والكبار والأطفال الكبار"],
  units:[
   U("الوحدة الأولى: أركان الإسلام والإيمان",[L("شهادة أن لا إله إلا الله","13:26","video",true),L("أركان الإسلام الخمسة","15:08","video",true),L("أركان الإيمان الستة","16:34"),L("اختبار قصير","08:30","quiz")]),
   U("الوحدة الثانية: الطهارة والصلاة",[L("الوضوء: صفته وأحكامه","14:52"),L("الغسل والتيمم","12:16"),L("شروط الصلاة وأركانها","17:40"),L("صفة صلاة النبي ﷺ","18:22")]),
   U("الوحدة الثالثة: الأذكار والأخلاق",[L("أذكار الصباح والمساء","13:14"),L("أدعية يومية مأثورة","12:48"),L("أخلاق المسلم وآدابه","15:36")]),
   U("الوحدة الرابعة: من سيرة النبي ﷺ",[L("مولده ونشأته ﷺ","15:58"),L("البعثة والهجرة","17:12"),L("دروس وعبر من السيرة","14:26")]),
  ]},
 {id:"c6",title:"حفظ القرآن الكريم",titleEn:"Qur'an Memorization",cat:categories[0],level:"مبتدئ",price:240,oldPrice:0,currency:"USD",rating:5.0,reviews:529,students:3100,instructor:"i1",emoji:"🕋",color:"#3b2416",status:"draft",featured:false,lessonsCount:72,hours:36,language:"العربية / English",createdAt:"2026-09-30",img:"/images/teacher-close.jpg",descEn:"A structured memorization program using recitation, testing and smart revision, starting with Juz Amma and linking verses to their meanings. Includes one-to-one follow-up and a memorization plan that fits your schedule.",durationLabel:"36 ساعة",
  desc:"برنامج حفظ متدرج بالتلقين والتسميع والمراجعة الذكية، يبدأ بجزء عمّ ويربط الآيات بمعانيها، مع متابعة فردية وخطة حفظ تناسب وقتك حتى الإتقان.",
  learn:["حفظ متقن بالتلقين والتكرار","خطة مراجعة ذكية تمنع النسيان","ربط الآيات بمعانيها وهداياتها","تسميع مباشر وتصحيح تلاوة","أحكام تجويد تطبيقية أثناء الحفظ","شهادة إتمام عند إكمال كل جزء"],
  requirements:["القدرة على قراءة القرآن نظرًا","التزام يومي بالحفظ والمراجعة ولو قليلًا"],
  units:[
   U("الوحدة الأولى: من سورة الناس إلى الفيل",[L("منهجية الحفظ والمراجعة","12:40","video",true),L("سور الناس والفلق والإخلاص","14:18","video",true),L("سور المسد والنصر والكافرون","15:52"),L("تسميع ومراجعة","16:00","live")]),
   U("الوحدة الثانية: من الهمزة إلى الشرح",[L("سور الهمزة والعصر والتكاثر","15:26"),L("سور القارعة والعاديات والزلزلة","16:44"),L("سور البينة والقدر والعلق","17:30"),L("تسميع ومراجعة","16:00","live")]),
   U("الوحدة الثالثة: من التين إلى الأعلى",[L("سور التين والانشراح والضحى","16:12"),L("سور الليل والشمس والبلد","17:48"),L("سور الفجر والغاشية والأعلى","18:20"),L("تسميع ومراجعة","16:00","live")]),
   U("الوحدة الرابعة: إتمام جزء عمّ",[L("سور الطارق والبروج والانشقاق","18:36"),L("سور المطففين والانفطار والتكوير","19:10"),L("سور عبس والنازعات والنبأ","19:44"),L("ختمة الجزء واختبار الحفظ","20:00","quiz")]),
  ]},
 // Secondary / draft courses kept for the dashboard; the public catalog
 // shows only the four published courses above (c1-c4).
 {id:"c7",title:"النحو الميسّر بالأمثلة القرآنية",titleEn:"Easy Grammar with Qur'anic Examples",cat:categories[4],level:"متوسط",price:240,oldPrice:0,currency:"USD",rating:4.8,reviews:96,students:540,instructor:"i3",emoji:"🌳",color:"#8a5a36",status:"draft",featured:false,lessonsCount:40,hours:20,language:"العربية",createdAt:"2026-08-14",
  desc:"قواعد النحو كاملة بأمثلة حية من القرآن الكريم: المبتدأ والخبر والفاعل والمفعول به والمفاعيل الخمسة.",
  learn:["الجملة الاسمية والفعلية","الفاعل ونائب الفاعل","المفاعيل الخمسة","إعراب آيات مختارة"],
  requirements:["أساسيات العربية للمستوى الثاني"],
  units:[U("الوحدة الأولى: الجملة العربية",[L("مقدمة الوحدة والتمهيد","08:20"),L("المبتدأ والخبر","14:05"),L("الفاعل والمفعول به","12:40")]),
         U("الوحدة الثانية: المرفوعات والمنصوبات",[L("المفاعيل الخمسة","15:30"),L("إعراب آيات مختارة","13:45"),L("اختبار قصير وتلخيص","09:50","quiz")])]},
 {id:"c8",title:"العربية للأطفال — مستوى النجوم",titleEn:"Arabic for Kids: Stars Level",cat:categories[3],level:"مبتدئ",price:240,oldPrice:0,currency:"USD",rating:4.9,reviews:210,students:980,instructor:"i4",emoji:"⭐",color:"#e07b39",status:"draft",featured:false,lessonsCount:36,hours:18,language:"العربية / English",createdAt:"2026-08-02",
  desc:"قصص وأغاني وألعاب تفاعلية تعلّم طفلك الحروف والكلمات والجمل الأولى بحب ومتعة.",
  learn:["الحروف بأصواتها","100 كلمة مصورة","جمل التحية والتعارف","قصص قصيرة مشكولة"],
  requirements:["مناسب للأطفال من 5 إلى 10 سنوات"],
  units:[U("الوحدة الأولى: الحروف والأصوات",[L("أغنية الحروف","06:10"),L("حروف بأسماء الحيوانات","08:35"),L("لعبة الحروف","07:20","quiz")]),
         U("الوحدة الثانية: كلماتي الأولى",[L("ألواني وأرقامي","08:05"),L("عائلتي","09:15"),L("قصة قبل النوم","10:00")])]},
 {id:"c9",title:"البلاغة القرآنية للمبتدئين",titleEn:"Qur'anic Rhetoric",cat:categories[5],level:"متوسط",price:240,oldPrice:0,currency:"USD",rating:4.7,reviews:64,students:320,instructor:"i3",emoji:"✒️",color:"#5b3a29",status:"draft",featured:false,lessonsCount:32,hours:16,language:"العربية",createdAt:"2026-07-21",
  desc:"التشبيه والاستعارة والكناية في القرآن، ولماذا لا يُترجم جمال العربية.",
  learn:["علم البيان","علم المعاني","صور قرآنية خالدة"],
  requirements:["عربية مستوى ثالث أو ما يعادله"],
  units:[U("الوحدة الأولى: مدخل البلاغة",[L("ما البلاغة؟","10:15"),L("الفصاحة والبلاغة","12:30")]),
         U("الوحدة الثانية: التشبيه والاستعارة",[L("أركان التشبيه","13:40"),L("الاستعارة في القرآن","15:05"),L("اختبار قصير","08:00","quiz")])]},
];

// Tajweed curriculum at original scale: 20 sections, 97 lessons.
{
  const topics = [
    "Introduction to Tajweed","Arabic Letters and Their Sounds","Throat Articulation Points","Tongue Articulation Points",
    "Lips and Nasal Articulation Points","Characteristics of Letters","Tafkheem and Tarqeeq","Noon Sakinah and Tanween: Izhar",
    "Idgham with and without Ghunnah","Iqlab and Ikhfa","Rules of Meem Sakinah","Rules of Laam Sakinah",
    "Natural Madd and Its Branches","Connected and Separated Madd","Madd Badal, Leen and Aarid","Strongest Madd and Their Ranks",
    "Waqf and Ibtidaa (Stopping and Starting)","Mushaf Symbols and Stop Signs","Hamzatul Wasl and Qat'","Full Application and Recitation Correction",
  ];
  let n = 0;
  seedCourses[0].units = topics.map((t, i) => {
    const count = i < 17 ? 5 : 4; // 17*5 + 3*4 = 97
    const lessons = Array.from({ length: count }, (_, j) =>
      L(`${t} – Lesson ${j + 1}`, `${10 + ((i + j) % 9)}:${String(15 + ((i * 7 + j * 11) % 45)).padStart(2, "0")}`,
        j === count - 1 && i % 4 === 3 ? "quiz" : "video", i === 0 && j < 2));
    n += lessons.length;
    return U(`Section ${i + 1}: ${t}`, lessons);
  });
  seedCourses[0].lessonsCount = n;
}
export const seedBooks = [
 {id:"b1",title:"الأدعية اليومية",titleEn:"Daily Duas",author:"Arabic Light Academy",price:10,currency:"EGP",emoji:"🤲",cat:"أدعية وأذكار",pages:64,desc:"أدعية مأثورة من القرآن والسنة لليوم والليلة، مرتبة بالمواقف مع المعاني وفضائلها."},
 {id:"b2",title:"العربية بين يديك — الكتاب الأول",titleEn:"Al-Arabiya Bayna Yadayk Book 1",author:"د. عبد الرحمن الفوزان وآخرون",price:250,currency:"EGP",emoji:"📗",cat:"مناهج",pages:320,desc:"منهج متكامل لتعليم العربية لغير الناطقين بها: حوارات ومفردات وتدريبات."},
 {id:"b3",title:"التجويد المصور",titleEn:"Illustrated Tajweed",author:"د. أيمن رشدي سويد",price:220,currency:"EGP",emoji:"📙",cat:"تجويد",pages:280,desc:"أحكام التجويد بالصور والخرائط الذهنية، مرجع عملي لكل طالب تلاوة."},
 {id:"b4",title:"كلمات القرآن — معجم مصور",titleEn:"Qur'an Words: Illustrated Dictionary",author:"Arabic Light Academy",price:180,currency:"EGP",emoji:"📘",cat:"معاجم",pages:196,desc:"أهم كلمات القرآن الكريم مصورة ومرتبة بالموضوعات مع أمثلة من الآيات."},
 {id:"b5",title:"قصص الحروف للأطفال",titleEn:"Letter Stories for Kids",author:"أ. خديجة نور",price:95,currency:"EGP",emoji:"📕",cat:"أطفال",pages:84,desc:"قصة مشكولة وصورة ملونة لكل حرف، مع أنشطة تلوين وتتبع."},
 {id:"b6",title:"إعراب جزء عمّ",titleEn:"I'rab of Juz Amma",author:"أ. عمر فاروق",price:160,currency:"EGP",emoji:"📓",cat:"نحو",pages:240,desc:"إعراب مفصل لآيات جزء عمّ مع شرح المفردات والفوائد النحوية."},
];
export const seedLive = [
 {id:"l1",title:"حلقة تصحيح تلاوة — سورة الكهف",instructor:"د. سارة الأحمدي",instructorId:"i2",when:"السبت 7:00 مساءً بتوقيت القاهرة",seats:40,joined:32,emoji:"🎧",price:0,currency:"USD",level:"كل المستويات"},
 {id:"l2",title:"محادثة عربية حرة للمبتدئين",instructor:"أ. عمر فاروق",instructorId:"i3",when:"الأحد 6:00 مساءً بتوقيت القاهرة",seats:25,joined:18,emoji:"💬",price:0,currency:"USD",level:"مبتدئ"},
 {id:"l3",title:"درس تجريبي: أساسيات التجويد",instructor:"د. سارة الأحمدي",instructorId:"i2",when:"الثلاثاء 8:00 مساءً بتوقيت القاهرة",seats:60,joined:41,emoji:"🎙️",price:0,currency:"USD",level:"مبتدئ"},
 {id:"l4",title:"قصة وحرف للأطفال",instructor:"أ. خديجة نور",instructorId:"i4",when:"الخميس 5:00 مساءً بتوقيت القاهرة",seats:30,joined:27,emoji:"⭐",price:5,currency:"USD",level:"أطفال"},
 {id:"l5",title:"حفظ ومراجعة: جزء عمّ",instructor:"أ. محمد الهلال",instructorId:"u-inst",when:"الجمعة 4:00 عصرًا بتوقيت القاهرة",seats:35,joined:22,emoji:"🕋",price:5,currency:"USD",level:"كل المستويات"},
 {id:"l6",title:"أسئلة وأجوبة في الدراسات الإسلامية",instructor:"أ. عمر فاروق",instructorId:"i3",when:"الأربعاء 7:30 مساءً بتوقيت القاهرة",seats:50,joined:29,emoji:"🌙",price:0,currency:"USD",level:"كل المستويات"},
];
// Subscription plans. Small Group is 160/month with a 1-day free trial;
// monthly and yearly billing are both available (yearly = two months free).
export const plans = [
 {id:"p1",name:"الاقتصادية Economy",price:120,currency:"USD",period:"/ شهر",trial:"يوم تجريبي مجاني",features:["مجموعة حتى 6 طلاب","20 حصة مباشرة شهريًا","يوم تجريبي مجاني","متابعة وتقارير تقدم","شهادات إتمام"]},
 {id:"p2",name:"المجموعة الصغيرة Small Group",price:160,currency:"USD",period:"/ شهر",popular:true,trial:"يوم تجريبي مجاني",features:["مجموعة حتى 4 طلاب","20 حصة مباشرة شهريًا","يوم تجريبي مجاني","اهتمام شخصي وتصحيح تلاوة","واجبات ومتابعة فردية","شهادات إتمام"]},
 {id:"p3",name:"الفردية Individual",price:240,currency:"USD",period:"/ شهر",trial:"يوم تجريبي مجاني",features:["طالب واحد فقط","20 حصة مباشرة شهريًا","يوم تجريبي مجاني","خطة مخصصة بالكامل","مواعيد مرنة حول العالم","شهادات إتمام"]},
];
// Per-hour live-class plans as shown on the public pricing page.
export const hourlyPlans = [
 {id:"h1",name:"الاقتصادية Economy",price:6,currency:"USD",unit:"$ / ساعة",students:"حتى 6 طلاب",features:["مجموعة حتى 6 طلاب","حصص مباشرة تفاعلية","متابعة وتقارير تقدم","مواعيد مرنة"]},
 {id:"h2",name:"المجموعة الصغيرة Small Group",price:8,currency:"USD",unit:"$ / ساعة",students:"حتى 4 طلاب",popular:true,features:["مجموعة حتى 4 طلاب","اهتمام شخصي أكبر","واجبات وتصحيح تلاوة","متابعة وتقارير تقدم"]},
 {id:"h3",name:"الفردية Individual",price:12,currency:"USD",unit:"$ / ساعة",students:"طالب واحد",features:["طالب واحد فقط","خطة مخصصة بالكامل","مواعيد مرنة","متابعة فردية مستمرة"]},
];
export const seedQuiz = {id:"q1",title:"اختبار العربية — المستوى الأول",course:"c2",questions:[
 {q:"ما معنى كلمة «الرحمن»؟",options:["شديد العقاب","واسع الرحمة","مالك الملك","الخالق"],answer:1,points:10},
 {q:"كلمة «إياك» في «إياك نعبد» تفيد:",options:["الاستفهام","الحصر والتخصيص","النفي","التعجب"],answer:1,points:10},
 {q:"ما إعراب «الله» في «الحمد لله»؟",options:["فاعل","مبتدأ","اسم مجرور باللام","مفعول به"],answer:2,points:10},
 {q:"«الصراط المستقيم» معناه:",options:["الطريق الواسع","الطريق القويم الذي لا اعوجاج فيه","الجسر","الطريق الطويل"],answer:1,points:10},
 {q:"عدد آيات سورة الفاتحة:",options:["5","6","7","8"],answer:2,points:10},
]};
export const testimonials = [
 {name:"أم يوسف — بريطانيا",course:"العربية للأطفال",text:"ابني بقى يقرأ قصار السور ويفهم معناها، والدروس قصيرة ومشجعة جدًا، والمدرّسة صبورة ومتابعة أول بأول.",stars:5},
 {name:"James M. — USA",course:"Arabic Level One",text:"I finally understand what I recite in prayer. The step-by-step Arabic course changed everything for me.",stars:5},
 {name:"فاطمة الزهراء — مصر",course:"التجويد — المستوى الأول",text:"حلقات تصحيح التلاوة المباشرة فرقت معايا جدًا في مخارج الحروف، وبدأت أقرأ بثقة بعد أسابيع قليلة.",stars:5},
 {name:"Aisha K. — Canada",course:"Qur'an Memorization",text:"The memorization plan and weekly revision kept me consistent. I finished Juz Amma with confidence, Alhamdulillah.",stars:5},
 {name:"محمد الأمين — السعودية",course:"الدراسات الإسلامية — المستوى الأول",text:"شرح واضح ومتدرج، والمواعيد مرنة رغم اختلاف التوقيت. تجربة ممتازة من الدرس التجريبي حتى الشهادة.",stars:5},
 {name:"Sarah L. — Australia",course:"Tajweed Level 1",text:"Booking the free trial was easy, and the teacher corrected my recitation kindly and precisely. Highly recommended.",stars:5},
];
export const faqs = [
 {q:"من يمكنه الدراسة في الأكاديمية؟",a:"الأكاديمية مفتوحة للكبار والأطفال من جميع أنحاء العالم، مسلمين وغير مسلمين، ممن يريدون تعلم اللغة العربية أو القرآن الكريم والتجويد أو الدراسات الإسلامية، سواء كانوا مبتدئين تمامًا أو لديهم خبرة سابقة."},
 {q:"ما البرامج المتاحة؟",a:"أربعة برامج رئيسية: اللغة العربية بمستوياتها من منهج «العربية بين يديك»، والقرآن والتجويد حفظًا وتلاوة، والدراسات الإسلامية، وبرامج الأطفال في العربية والقرآن بالقصص والأنشطة."},
 {q:"هل اختبار تحديد المستوى مجاني؟",a:"نعم، اختبار تحديد المستوى مجاني تمامًا ودون أي التزام: نتعرف على مستواك الحالي في العربية أو التلاوة، ثم نقترح عليك البرنامج والخطة المناسبين لهدفك ووقتك."},
 {q:"هل أحتاج إلى خبرة سابقة للالتحاق؟",a:"لا، تبدأ مستويات العربية والتجويد من الحروف والأصوات دون أي معرفة سابقة، وكل دورة موضح مستواها قبل الشراء، ونقيّم مستواك في اختبار تحديد المستوى لنرشح لك نقطة البداية الصحيحة."},
 {q:"كيف أحجز اختبار تحديد المستوى أو الدرس التجريبي؟",a:"أنشئ حسابًا مجانيًا أو راسلنا عبر صفحة التواصل أو واتساب، وسنتفق معك على موعد يناسب منطقتك الزمنية، ثم نرسل لك رابط الحصة المباشرة."},
 {q:"ما الفرق بين الدورات المسجلة والحصص المباشرة؟",a:"الدورات المسجلة دروس فيديو منظمة في وحدات تشاهدها في أي وقت وبالسرعة التي تناسبك، أما الحصص المباشرة فلقاءات حية مع مدرّس لتصحيح التلاوة والنطق والمحادثة والمتابعة الشخصية."},
 {q:"كم تكلفة الحصص المباشرة؟",a:"الحصص المباشرة بالساعة: الباقة الاقتصادية 6 دولارات (مجموعة حتى 6 طلاب)، والمجموعة الصغيرة 8 دولارات (حتى 4 طلاب)، والباقة الفردية 12 دولارًا (طالب واحد)."},
 {q:"كم تكلفة الدورات المسجلة؟",a:"الدورة المسجلة الكاملة 240.00 دولارًا مع وصول مدى الحياة إلى الدروس والتحديثات، وشهادة إتمام عند إنهاء الدورة واجتياز الاختبار النهائي."},
 {q:"ما طرق الدفع المتاحة؟",a:"نقبل الدفع بالبطاقات البنكية (Visa / Mastercard)، وPayPal، والتحويل البنكي، وداخل مصر: فودافون كاش، وفوري، وأورانج كاش. تُفعَّل الحصص والدورات فور تأكيد الدفع."},
 {q:"هل الدفع آمن؟",a:"نعم، تتم المدفوعات بالبطاقة وPayPal عبر بوابات دفع آمنة ومشفرة، ولا نحتفظ ببيانات بطاقتك البنكية على خوادمنا."},
 {q:"كيف أدفع بفودافون كاش أو فوري أو أورانج كاش؟",a:"اختر وسيلة الدفع عند إتمام الطلب أو راسلنا عبر واتساب، وسنرسل لك رقم المحفظة أو كود فوري والمبلغ بالجنيه المصري، ثم تُفعَّل حصصك فور تأكيد التحويل."},
 {q:"هل يمكنني الدفع بعملة بلدي؟",a:"تُعرض الأسعار بالدولار الأمريكي، وتُحوَّل تلقائيًا إلى عملة بطاقتك عند الدفع بسعر الصرف المعمول به لدى البنك، وداخل مصر يمكن الدفع بالجنيه عبر المحافظ الإلكترونية وفوري."},
 {q:"هل توجد خصومات أو عروض؟",a:"نعم، نقدّم عروضًا موسمية وكوبونات خصم من وقت لآخر. تابع صفحة الأسعار أو اسألنا عبر واتساب عن أحدث العروض."},
 {q:"كيف تُجدول الحصص المباشرة؟",a:"تختار المواعيد التي تناسب منطقتك الزمنية من جدول مرن يعمل طوال أيام الأسبوع، ويمكنك إعادة جدولة الحصة قبل موعدها بوقت كافٍ من حسابك أو عبر التواصل معنا على واتساب."},
 {q:"ما مدة الحصة الواحدة؟",a:"مدة الحصة المباشرة ساعة كاملة عادة، ويمكن الاتفاق على حصص أقصر للأطفال الصغار بما يناسب تركيزهم، ضمن خطتك الدراسية."},
 {q:"هل يمكنني اختيار المدرّس أو المدرّسة؟",a:"نعم، يمكنك طلب مدرّس أو مدرّسة بعينها، ونراعي تفضيلك في التخصص أو الأسلوب كلما أمكن، خاصة في الحصص الفردية."},
 {q:"هل توجد حصص للأطفال؟ ومن أي عمر؟",a:"نعم، لدينا برامج عربية وقرآن للأطفال بالقصص والأنشطة التفاعلية، فردية أو مجموعات صغيرة، مع تقارير تقدم دورية لأولياء الأمور. يبدأ الأطفال عادة من عمر خمس سنوات."},
 {q:"ما المستويات المتاحة في العربية؟",a:"ثلاثة مستويات متدرجة من منهج «العربية بين يديك»: المستوى الأول من الحروف إلى الجمل الأولى، والثاني للمحادثة اليومية وأساسيات النحو، والثالث نحو الطلاقة وقراءة النصوص القرآنية والأدبية."},
 {q:"هل أحصل على شهادة بعد إتمام الدورة؟",a:"نعم، تحصل على شهادة إتمام إلكترونية برقم تحقق بعد إنهاء دروس الدورة واجتياز الاختبار النهائي، ويمكنك مشاركتها أو طباعتها."},
 {q:"هل توجد إجازة بالسند في التجويد والحفظ؟",a:"يدرّس التجويد والحفظ مدرسون ومدرسات مجازون، ويمكن للطالب المتقن أن يقرأ ختمة كاملة على شيخه تمهيدًا للإجازة بالسند وفق شروطها المعروفة."},
 {q:"ما سياسة الإلغاء وإعادة الجدولة؟",a:"يمكنك إعادة جدولة أي حصة مباشرة قبل موعدها بـ12 ساعة على الأقل دون خصم، وإلغاء الاشتراك في أي وقت مع استمرار الوصول حتى نهاية الفترة المدفوعة."},
 {q:"ما سياسة الاسترداد؟",a:"إذا لم تكن راضيًا بعد الدرس التجريبي والحصص الأولى، راسلنا خلال أول سبعة أيام من الاشتراك وسنراجع حالتك ونرد قيمة الحصص غير المستخدمة وفق سياسة الاسترداد."},
 {q:"ماذا أحتاج للتعلم عبر الإنترنت؟",a:"تحتاج فقط إلى اتصال إنترنت مستقر، وهاتف أو تابلت أو كمبيوتر بكاميرا وميكروفون، وسماعات إن أمكن، ومصحف أو كتاب المنهج للمتابعة أثناء الحصة."},
 {q:"هل يمكنني التعلم من الهاتف؟ وهل الحصص مسجلة؟",a:"نعم، المنصة تعمل على الهاتف والتابلت والكمبيوتر وتقدمك محفوظ في حسابك. ويمكن تسجيل الحصص الفردية بطلبك، أما الدورات المسجلة فمتاحة لك مدى الحياة."},
 {q:"كيف أتواصل مع الأكاديمية؟",a:"راسلنا على البريد info@arabiclightacademy.com أو عبر واتساب ‎+201098171277‎ أو نموذج صفحة التواصل، والدعم متاح يوميًا من 9 صباحًا إلى 9 مساءً بتوقيت القاهرة."},
];
export const demoUsers = {
 admin:{id:"u-admin",name:"مدير المنصة",email:"admin@demo.local",role:"admin",emoji:"🛡️"},
 instructor:{id:"u-inst",name:"أ. محمد الهلال",email:"instructor@demo.local",role:"instructor",emoji:"🧑‍🏫"},
 student:{id:"u-stud",name:"طالب تجريبي",email:"student@demo.local",role:"student",emoji:"🎓"},
};
export const seedUsers = [
 {...demoUsers.admin,status:"نشط"},{...demoUsers.instructor,status:"نشط"},{...demoUsers.student,status:"نشط"},
 {id:"u4",name:"د. سارة الأحمدي",email:"sara@demo.local",role:"instructor",emoji:"👩‍🏫",status:"نشط"},
 {id:"u5",name:"أ. عمر فاروق",email:"omar@demo.local",role:"instructor",emoji:"👨‍🏫",status:"نشط"},
 {id:"u6",name:"مريم خالد",email:"mariam@demo.local",role:"student",emoji:"🎓",status:"نشط"},
 {id:"u7",name:"يوسف أحمد",email:"youssef@demo.local",role:"student",emoji:"🎓",status:"نشط"},
 {id:"u8",name:"حسن علي",email:"hassan@demo.local",role:"student",emoji:"🎓",status:"موقوف"},
];

// Blog articles shown on /blog (English titles, as on the original).
export const blogPosts = [
 {id:"b1",title:"How to Start Learning Tajweed from Zero",excerpt:"A step-by-step path for a sound start in Tajweed: from articulation points to the rules of noon sakinah, with a short daily practice plan.",cat:"Tajweed",date:"2026-11-18",img:"/images/quran.jpg"},
 {id:"b2",title:"Arabic Letter Articulation Points: A Beginner's Guide",excerpt:"Meet the throat, tongue and lip articulation points with Qur'anic examples and listening drills for correct pronunciation from day one.",cat:"Tajweed",date:"2026-10-26",img:"/images/quran-close.jpg"},
 {id:"b3",title:"Rules of Noon Sakinah and Tanween in One Lesson",excerpt:"Izhar, idgham, iqlab and ikhfa explained simply with examples, mind maps and applied exercises on the short surahs.",cat:"Tajweed",date:"2026-09-14",img:"/images/desk.jpg"},
 {id:"b4",title:"Al-Arabiyyah Bayna Yadayk: Why This Curriculum Works",excerpt:"How Al-Arabiyyah Bayna Yadayk builds listening, speaking, reading and writing step by step from the very first level.",cat:"Arabic",date:"2026-08-30",img:"/images/student.jpg"},
 {id:"b5",title:"100 Qur'anic Words Every Muslim Should Know",excerpt:"The most repeated words in the Qur'an and their meanings, and how learning them unlocks much of what you recite in prayer.",cat:"Qur'an",date:"2026-07-19",img:"/images/teacher-close.jpg"},
 {id:"b6",title:"How to Memorize Juz Amma and Never Forget It",excerpt:"Memorization by recitation and smart revision: how much to learn daily, linking verses to meanings, and a review schedule that prevents forgetting.",cat:"Qur'an",date:"2026-06-08",img:"/images/quran.jpg"},
 {id:"b7",title:"Teaching Arabic to Children Through Stories and Play",excerpt:"Practical ideas to teach your child the letters and first words with vocalized stories, songs and games, without boredom or pressure.",cat:"Kids",date:"2026-05-17",img:"/images/kids.jpg"},
 {id:"b8",title:"Common Mistakes When Teaching Children the Qur'an",excerpt:"Five mistakes many parents make when helping their children memorize, and how to avoid them while building a loving bond with the Book of Allah.",cat:"Kids",date:"2026-04-21",img:"/images/kids-alt.jpg"},
 {id:"b9",title:"Five Daily Habits to Learn Arabic Faster",excerpt:"Small habits of fifteen minutes a day that make a big difference: listening, reading aloud, writing, speaking and revision.",cat:"Tips",date:"2026-03-09",img:"/images/study.jpg"},
 {id:"b10",title:"One-to-One or Small Group: Which Arabic Class Suits You?",excerpt:"A practical comparison of individual and small-group learning in cost, personal attention and speed of progress.",cat:"Tips",date:"2026-02-15",img:"/images/student-alt.jpg"},
 {id:"b11",title:"Modern Standard Arabic vs Dialects: Where to Start?",excerpt:"When to learn fusha and when you need a dialect, and why fusha comes first if your goal is understanding the Qur'an.",cat:"Arabic",date:"2026-01-20",img:"/images/teacher.jpg"},
 {id:"b12",title:"Understanding Surah Al-Fatihah Word by Word",excerpt:"The vocabulary and great meanings of Al-Fatihah, why it is called Umm al-Kitab and the seven oft-repeated verses, with language benefits.",cat:"Qur'an",date:"2025-12-22",img:"/images/quran-close.jpg"},
 {id:"b13",title:"How to Read Arabic Without Vowel Marks",excerpt:"A gradual method to move from fully vocalized texts to reading books and articles with confidence.",cat:"Arabic",date:"2025-11-16",img:"/images/study.jpg"},
 {id:"b14",title:"The Virtues of Learning and Teaching the Qur'an",excerpt:"What the Qur'an and Sunnah say about the people of the Qur'an and the reward of teaching it.",cat:"Qur'an",date:"2025-10-19",img:"/images/quran-close.jpg"},
 {id:"b15",title:"Madd Rules Made Simple: A Complete Overview",excerpt:"Natural, connected, separated and substitute madd explained with examples from the short surahs.",cat:"Tajweed",date:"2025-09-21",img:"/images/desk.jpg"},
 {id:"b16",title:"Arabic for New Muslims: Where to Begin",excerpt:"The first steps for a new Muslim: Al-Fatihah, daily duas and the Arabic you need for prayer.",cat:"Tips",date:"2025-08-24",img:"/images/student.jpg"},
 {id:"b17",title:"Fun Arabic Activities for Kids at Home",excerpt:"Games, songs and story time ideas that build your child's Arabic vocabulary every day.",cat:"Kids",date:"2025-07-27",img:"/images/kids-alt.jpg"},
 {id:"b18",title:"Understanding the Names of Allah in Your Duas",excerpt:"How knowing Allah's beautiful names transforms your supplication and your prayer.",cat:"Qur'an",date:"2025-06-29",img:"/images/teacher-close.jpg"},
];

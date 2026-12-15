export const categories = ["القرآن والتجويد","العربية القرآنية","النحو والصرف","العربية للأطفال","العربية لغير الناطقين","البلاغة والأدب"];
export const instructors = [
 {id:"i1",name:"أ. محمد الهلال",title:"مدرّس العربية القرآنية",bio:"خبرة 12 سنة في تعليم العربية القرآنية لغير الناطقين بها.",rating:4.9,students:3200,courses:6,emoji:"🧑‍🏫"},
 {id:"i2",name:"د. سارة الأحمدي",title:"متخصصة التجويد والقراءات",bio:"مجازة بالسند، تدرّس أحكام التجويد بأسلوب تفاعلي.",rating:5.0,students:2100,courses:4,emoji:"👩‍🏫"},
 {id:"i3",name:"أ. عمر فاروق",title:"مدرّس النحو والصرف",bio:"يبسّط قواعد النحو بالأمثلة القرآنية والخرائط الذهنية.",rating:4.8,students:1800,courses:5,emoji:"👨‍🏫"},
 {id:"i4",name:"أ. خديجة نور",title:"معلمة العربية للأطفال",bio:"برامج قصص وأنشطة تجعل العربية لعبة ممتعة للأطفال.",rating:4.9,students:2600,courses:3,emoji:"👩‍🎨"},
];
const L=(t:string,d:string)=>({id:Math.random().toString(36).slice(2,9),title:t,duration:d,type:"video"});
const units=(a:string,b:string)=>[
 {id:Math.random().toString(36).slice(2,9),title:a,lessons:[L("مقدمة الوحدة والتمهيد","08:20"),L("الدرس الأول — المفاهيم الأساسية","14:05"),L("الدرس الثاني — تطبيقات عملية","12:40"),L("تدريبات ومراجعة","10:15")]},
 {id:Math.random().toString(36).slice(2,9),title:b,lessons:[L("الدرس الثالث — تعميق الفهم","15:30"),L("الدرس الرابع — أمثلة من القرآن","13:45"),L("اختبار قصير وتلخيص","09:50")]},
];
export const seedCourses:any[] = [
 {id:"c1",title:"العربية القرآنية من الصفر",titleEn:"Qur'anic Arabic from Zero",cat:categories[1],level:"مبتدئ",price:499,oldPrice:799,rating:4.9,reviews:412,students:3200,instructor:"i1",emoji:"📖",color:"#0f766e",status:"published",featured:true,desc:"افهم كلمات القرآن وتراكيبه خطوة بخطوة، من الحروف إلى قراءة الآيات وفهمها دون ترجمة.",learn:["قراءة الآيات بثقة","أهم 300 كلمة قرآنية","أساسيات الإعراب","فهم سورة الفاتحة وقصار السور"],units:units("الوحدة الأولى: مدخل إلى لغة القرآن","الوحدة الثانية: كلمات وتراكيب")},
 {id:"c2",title:"أحكام التجويد كاملة",titleEn:"Complete Tajweed Rules",cat:categories[0],level:"متوسط",price:649,oldPrice:999,rating:5.0,reviews:530,students:2100,instructor:"i2",emoji:"🎙️",color:"#b45309",status:"published",featured:true,desc:"إتقان مخارج الحروف وصفاتها وأحكام النون الساكنة والمدود مع تدريب سمعي وتصحيح تلاوة.",learn:["مخارج الحروف وصفاتها","أحكام النون والميم","المدود والوقف والابتداء","تصحيح تلاوة مباشر"],units:units("الوحدة الأولى: مخارج الحروف","الوحدة الثانية: أحكام النون الساكنة")},
 {id:"c3",title:"النحو الميسّر بالأمثلة القرآنية",titleEn:"Easy Grammar with Qur'anic Examples",cat:categories[2],level:"متوسط",price:449,oldPrice:699,rating:4.8,reviews:298,students:1800,instructor:"i3",emoji:"🌳",color:"#1d4ed8",status:"published",featured:true,desc:"المبتدأ والخبر والفاعل والمفعول به… قواعد النحو كاملة بأمثلة حية من القرآن الكريم.",learn:["الجملة الاسمية والفعلية","الفاعل ونائب الفاعل","المفاعيل الخمسة","إعراب آيات مختارة"],units:units("الوحدة الأولى: الجملة العربية","الوحدة الثانية: المرفوعات والمنصوبات")},
 {id:"c4",title:"العربية للأطفال — مستوى النجوم",titleEn:"Arabic for Kids: Stars Level",cat:categories[3],level:"مبتدئ",price:349,oldPrice:549,rating:4.9,reviews:640,students:2600,instructor:"i4",emoji:"⭐",color:"#db2777",status:"published",featured:true,desc:"قصص وأغاني وألعاب تفاعلية تعلّم طفلك الحروف والكلمات والجمل الأولى بحب ومتعة.",learn:["الحروف بأصواتها","100 كلمة مصورة","جمل التحية والتعارف","قصص قصيرة مشكولة"],units:units("الوحدة الأولى: الحروف والأصوات","الوحدة الثانية: كلماتي الأولى")},
 {id:"c5",title:"سورة الكهف — تفسير وإعراب",titleEn:"Surah Al-Kahf: Tafsir & I'rab",cat:categories[1],level:"متقدم",price:549,oldPrice:849,rating:4.9,reviews:187,students:950,instructor:"i1",emoji:"🕋",color:"#065f46",status:"published",featured:false,desc:"رحلة آية آية في سورة الكهف: المعاني، المفردات، الإعراب، والهدايات العملية.",learn:["معاني الآيات وهداياتها","إعراب مفصل","بلاغة السورة","حفظ بفهم"],units:units("الوحدة الأولى: أصحاب الكهف","الوحدة الثانية: صاحب الجنتين")},
 {id:"c6",title:"العربية بين يديك — الكتاب الأول",titleEn:"Al-Arabiya Bayna Yadayk Book 1",cat:categories[4],level:"مبتدئ",price:599,oldPrice:899,rating:4.8,reviews:356,students:2750,instructor:"i1",emoji:"🤝",color:"#7c3aed",status:"published",featured:true,desc:"حوارات واقعية ومفردات يومية تبني محادثتك العربية من أول درس.",learn:["التحية والتعارف","الأسرة والبيت","الطعام والشراب","الصلاة والعبادة"],units:units("الوحدة الأولى: التحية والتعارف","الوحدة الثانية: الأسرة")},
 {id:"c7",title:"الصرف العربي — الميزان والأبواب",titleEn:"Arabic Morphology",cat:categories[2],level:"متقدم",price:499,oldPrice:749,rating:4.7,reviews:142,students:720,instructor:"i3",emoji:"⚖️",color:"#0e7490",status:"published",featured:false,desc:"أبواب الفعل والمشتقات والمصادر، وكيف تولّد العربية كلماتها من الجذور.",learn:["الميزان الصرفي","أبواب الفعل الثلاثي","المشتقات السبعة","الإعلال والإبدال"],units:units("الوحدة الأولى: الجذر والوزن","الوحدة الثانية: المشتقات")},
 {id:"c8",title:"حفظ جزء عمّ بالتجويد",titleEn:"Memorize Juz Amma with Tajweed",cat:categories[0],level:"مبتدئ",price:399,oldPrice:599,rating:4.9,reviews:488,students:3900,instructor:"i2",emoji:"🌙",color:"#92400e",status:"published",featured:true,desc:"خطة حفظ متدرجة لجزء عمّ مع التسميع والمراجعة وربط الآيات بمعانيها.",learn:["حفظ متقن بالتلقين","مراجعة ذكية","معاني السور","شهادة إتمام"],units:units("الوحدة الأولى: من الناس إلى الفيل","الوحدة الثانية: من الهمزة إلى البلد")},
 {id:"c9",title:"البلاغة القرآنية للمبتدئين",titleEn:"Qur'anic Rhetoric",cat:categories[5],level:"متوسط",price:449,oldPrice:649,rating:4.8,reviews:96,students:540,instructor:"i3",emoji:"✒️",color:"#be185d",status:"draft",featured:false,desc:"التشبيه والاستعارة والكناية في القرآن، ولماذا لا يُترجم جمال العربية.",learn:["علم البيان","علم المعاني","صور قرآنية خالدة"],units:units("الوحدة الأولى: مدخل البلاغة","الوحدة الثانية: التشبيه والاستعارة")},
 {id:"c10",title:"محادثة عربية للسفر والحج",titleEn:"Arabic Conversation for Travel & Hajj",cat:categories[4],level:"مبتدئ",price:299,oldPrice:449,rating:4.7,reviews:210,students:1300,instructor:"i4",emoji:"✈️",color:"#0369a1",status:"published",featured:false,desc:"عبارات عملية للمطار والفندق والسوق والحرم، بمواقف تمثيلية واقعية.",learn:["في المطار والفندق","التسوق والمساومة","عبارات الحج والعمرة"],units:units("الوحدة الأولى: الوصول والإقامة","الوحدة الثانية: في الحرم والسوق")},
];
export const seedBooks=[
 {id:"b1",title:"العربية بين يديك — الكتاب الأول",author:"د. عبد الرحمن الفوزان وآخرون",price:250,emoji:"📗",cat:"مناهج"},
 {id:"b2",title:"كلمات القرآن — معجم مصور",author:"أكاديمية أرابيك لايت",price:180,emoji:"📘",cat:"معاجم"},
 {id:"b3",title:"التجويد المصور",author:"د. أيمن رشدي سويد",price:220,emoji:"📙",cat:"تجويد"},
 {id:"b4",title:"قصص الحروف للأطفال",author:"أ. خديجة نور",price:95,emoji:"📕",cat:"أطفال"},
 {id:"b5",title:"إعراب جزء عمّ",author:"أ. عمر فاروق",price:160,emoji:"📓",cat:"نحو"},
 {id:"b6",title:"أذكار وأدعية مصورة",author:"أكاديمية أرابيك لايت",price:75,emoji:"📔",cat:"أطفال"},
];
export const seedLive=[
 {id:"l1",title:"حلقة تصحيح تلاوة — سورة الكهف",instructor:"د. سارة الأحمدي",when:"السبت 7:00 مساءً",seats:40,joined:32,emoji:"🎧"},
 {id:"l2",title:"محادثة عربية حرة للمبتدئين",instructor:"أ. محمد الهلال",when:"الأحد 6:00 مساءً",seats:25,joined:18,emoji:"💬"},
 {id:"l3",title:"نحو في ساعة: الفاعل والمفعول به",instructor:"أ. عمر فاروق",when:"الثلاثاء 8:00 مساءً",seats:60,joined:41,emoji:"🌳"},
 {id:"l4",title:"قصة وحرف للأطفال",instructor:"أ. خديجة نور",when:"الخميس 5:00 مساءً",seats:30,joined:27,emoji:"⭐"},
];
export const plans=[
 {id:"p1",name:"الخطة الشهرية",price:299,period:"/ شهر",features:["كل الدورات المسجلة","حصص مباشرة أسبوعية","شهادات إتمام","اختبارات وتدريبات","دعم عبر الرسائل"]},
 {id:"p2",name:"الخطة السنوية",price:2399,period:"/ سنة",popular:true,features:["كل مزايا الشهرية","خصم 33% عن الشهري","جلسات تصحيح تلاوة فردية","كتب إلكترونية مجانية","أولوية في الحصص المباشرة"]},
 {id:"p3",name:"خطة الأسرة",price:3999,period:"/ سنة",features:["حتى 4 حسابات","كل مزايا السنوية","تقارير تقدم للأبناء","مسارات أطفال خاصة"]},
];
export const hourlyPlans=[
 {id:"h1",name:"الاقتصادية Economy",price:6,unit:"$ / ساعة",features:["مجموعة حتى 6 طلاب","حصص مباشرة تفاعلية","متابعة وتقارير تقدم"]},
 {id:"h2",name:"المجموعة الصغيرة Small Group",price:8,unit:"$ / ساعة",popular:true,features:["مجموعة حتى 4 طلاب","اهتمام شخصي أكبر","واجبات وتصحيح تلاوة"]},
 {id:"h3",name:"الفردية Individual",price:12,unit:"$ / ساعة",features:["طالب واحد فقط","خطة مخصصة بالكامل","مواعيد مرنة"]},
];
export const seedQuiz={id:"q1",title:"اختبار العربية القرآنية — الوحدة الأولى",course:"c1",questions:[
 {q:"ما معنى كلمة «الرحمن»؟",options:["شديد العقاب","واسع الرحمة","مالك الملك","الخالق"],answer:1,points:10},
 {q:"كلمة «إياك» في «إياك نعبد» تفيد:",options:["الاستفهام","الحصر والتخصيص","النفي","التعجب"],answer:1,points:10},
 {q:"ما إعراب «الله» في «الحمد لله»؟",options:["فاعل","مبتدأ","اسم مجرور باللام","مفعول به"],answer:2,points:10},
 {q:"«الصراط المستقيم» معناه:",options:["الطريق الواسع","الطريق القويم الذي لا اعوجاج فيه","الجسر","الطريق الطويل"],answer:1,points:10},
 {q:"عدد آيات سورة الفاتحة:",options:["5","6","7","8"],answer:2,points:10},
]};
export const testimonials=[
 {name:"أم يوسف — بريطانيا",text:"ابني بقى يقرأ قصار السور ويفهم معناها، والدروس قصيرة ومشجعة جدًا.",stars:5},
 {name:"James M. — USA",text:"I finally understand what I recite in prayer. The Qur'anic Arabic course changed everything.",stars:5},
 {name:"فاطمة الزهراء — مصر",text:"حلقات تصحيح التلاوة المباشرة فرقت معايا جدًا في مخارج الحروف.",stars:5},
];
export const faqs=[
 {q:"هل الدورات مناسبة للمبتدئين تمامًا؟",a:"نعم، مساراتنا تبدأ من الحروف والأصوات، وكل دورة موضح مستواها ومتطلباتها قبل الشراء."},
 {q:"هل أحصل على شهادة بعد إتمام الدورة؟",a:"نعم، شهادة إتمام إلكترونية برقم تحقق بعد إنهاء الدروس واجتياز الاختبار النهائي."},
 {q:"ما طرق الدفع المتاحة؟",a:"بطاقات بنكية، محافظ إلكترونية، وتحويل يدوي يتم تأكيده من الإدارة."},
 {q:"هل يمكنني التعلم من الهاتف؟",a:"المنصة تعمل على الهاتف والتابلت والكمبيوتر، وتقدمك يُحفظ تلقائيًا."},
];
export const demoUsers={
 admin:{id:"u-admin",name:"مدير المنصة",email:"admin@demo.local",role:"admin",emoji:"🛡️"},
 instructor:{id:"u-inst",name:"أ. محمد الهلال",email:"instructor@demo.local",role:"instructor",emoji:"🧑‍🏫"},
 student:{id:"u-stud",name:"طالب تجريبي",email:"student@demo.local",role:"student",emoji:"🎓"},
};
export const seedUsers=[
 {...demoUsers.admin,status:"نشط"},{...demoUsers.instructor,status:"نشط"},{...demoUsers.student,status:"نشط"},
 {id:"u4",name:"د. سارة الأحمدي",email:"sara@demo.local",role:"instructor",emoji:"👩‍🏫",status:"نشط"},
 {id:"u5",name:"أ. عمر فاروق",email:"omar@demo.local",role:"instructor",emoji:"👨‍🏫",status:"نشط"},
 {id:"u6",name:"مريم خالد",email:"mariam@demo.local",role:"student",emoji:"🎓",status:"نشط"},
 {id:"u7",name:"يوسف أحمد",email:"youssef@demo.local",role:"student",emoji:"🎓",status:"نشط"},
 {id:"u8",name:"حسن علي",email:"hassan@demo.local",role:"student",emoji:"🎓",status:"موقوف"},
];

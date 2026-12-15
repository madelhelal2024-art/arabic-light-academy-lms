"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { categories, plans, hourlyPlans, testimonials, faqs } from "@/lib/seed";
import { CourseCard } from "@/components/ui";
import { notifyAdmin, ADMIN_EMAIL } from "@/lib/email";

const BROWN = "#3b2416", ORANGE = "#e07b39", CREAM = "#faf3e7", SAND = "#f3e2c7";

function Eyebrow({children, light}: any) {
  return <span style={{display:"inline-flex",alignItems:"center",gap:8,color:light?"#f6c177":ORANGE,fontWeight:800,fontSize:13,letterSpacing:.4}}>
    <span style={{width:26,height:3,borderRadius:99,background:ORANGE,display:"inline-block"}}/>{children}</span>;
}
function Head({eyebrow, title, sub, center}: any) {
  return <div style={{textAlign:center?"center":"right",marginBottom:26}}>
    <Eyebrow>{eyebrow}</Eyebrow>
    <h2 style={{fontSize:"clamp(26px,3.4vw,36px)",color:BROWN,margin:"6px 0 4px"}}>{title}</h2>
    {sub && <p className="mut" style={{fontSize:16,lineHeight:1.9,margin:0}}>{sub}</p>}
  </div>;
}

/* Original flat illustration: an online lesson — teacher at a whiteboard,
   student with a laptop and open book, bookshelf and arch window. */
function HeroScene() {
  return <svg viewBox="0 0 560 430" role="img" aria-label="حصة مباشرة لتعليم العربية والقرآن"
    style={{width:"100%",height:"auto",display:"block"}}>
    <rect x="6" y="6" width="548" height="418" rx="26" fill={CREAM}/>
    <path d="M70 424 V150 a70 70 0 0 1 140 0 V424 Z" fill={SAND}/>
    <path d="M88 424 V156 a52 52 0 0 1 104 0 V424 Z" fill="#fff7ea"/>
    <circle cx="140" cy="150" r="26" fill="#f6c177"/>
    <path d="M88 300 q26-22 52 0 t52 0 V424 H88 Z" fill="#ecd3ac"/>
    <rect x="0" y="384" width="560" height="46" fill="#e8cf9f"/>
    <ellipse cx="300" cy="398" rx="210" ry="16" fill="#dcb87e"/>
    {/* whiteboard */}
    <rect x="252" y="52" width="238" height="168" rx="14" fill="#ffffff" stroke="#e3cfa8" strokeWidth="4"/>
    <rect x="252" y="52" width="238" height="34" rx="14" fill={BROWN}/>
    <text x="371" y="76" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff" fontFamily="inherit">حصة مباشرة · Live Lesson</text>
    <text x="452" y="140" textAnchor="middle" fontSize="44" fontWeight="900" fill={ORANGE} fontFamily="inherit">ا</text>
    <text x="392" y="140" textAnchor="middle" fontSize="44" fontWeight="900" fill={BROWN} fontFamily="inherit">ب</text>
    <text x="332" y="140" textAnchor="middle" fontSize="44" fontWeight="900" fill="#8a5a36" fontFamily="inherit">ت</text>
    <rect x="282" y="162" width="178" height="9" rx="4.5" fill="#ecd9b8"/>
    <rect x="312" y="184" width="118" height="9" rx="4.5" fill="#f3e2c7"/>
    <circle cx="470" cy="196" r="11" fill={ORANGE}/>
    <path d="M466 190 l10 6 -10 6 Z" fill="#fff"/>
    {/* teacher */}
    <g>
      <path d="M196 384 v-96 a26 26 0 0 1 52 0 v96 Z" fill={BROWN}/>
      <path d="M196 384 v-96 a26 26 0 0 1 14-23 v119 Z" fill="#54341f"/>
      <circle cx="222" cy="240" r="25" fill="#c98a5a"/>
      <path d="M197 238 a25 25 0 0 1 50 0 l-4-16 a25 25 0 0 0-42 0 Z" fill="#2c1a0e"/>
      <path d="M205 252 q17 20 34 0 q-3 24-17 24 t-17-24Z" fill="#2c1a0e"/>
      <circle cx="214" cy="240" r="2.6" fill="#2c1a0e"/><circle cx="231" cy="240" r="2.6" fill="#2c1a0e"/>
      <path d="M244 292 q34-20 52-58" stroke={BROWN} strokeWidth="17" strokeLinecap="round" fill="none"/>
      <circle cx="298" cy="230" r="9" fill="#c98a5a"/>
      <rect x="300" y="196" width="6" height="38" rx="3" transform="rotate(24 303 215)" fill={ORANGE}/>
      <path d="M200 300 q-16 26-8 52" stroke={BROWN} strokeWidth="16" strokeLinecap="round" fill="none"/>
      <rect x="210" y="300" width="24" height="34" rx="4" fill={ORANGE}/>
      <path d="M222 300 v34" stroke="#fff" strokeWidth="3"/>
    </g>
    {/* student desk + laptop */}
    <g>
      <rect x="330" y="330" width="180" height="14" rx="6" fill="#8a5a36"/>
      <rect x="344" y="344" width="12" height="44" fill="#6f4527"/>
      <rect x="484" y="344" width="12" height="44" fill="#6f4527"/>
      <rect x="386" y="262" width="92" height="64" rx="8" fill={BROWN}/>
      <rect x="394" y="270" width="76" height="48" rx="5" fill="#fff7ea"/>
      <circle cx="432" cy="290" r="12" fill="#c98a5a"/>
      <path d="M420 288 a12 12 0 0 1 24 0 l-2-8 a12 12 0 0 0-20 0Z" fill="#2c1a0e"/>
      <path d="M414 318 q18-14 36 0 Z" fill={ORANGE}/>
      <path d="M378 330 h108 l8 10 H370 Z" fill="#54341f"/>
      {/* open book */}
      <path d="M338 330 q16-10 32 0 v-16 q-16-10-32 0Z" fill="#fff" stroke="#e3cfa8" strokeWidth="2"/>
      <path d="M370 330 q16-10 32 0 v-16 q-16-10-32 0Z" fill="#fff7ea" stroke="#e3cfa8" strokeWidth="2"/>
    </g>
    {/* student */}
    <g>
      <path d="M492 388 v-62 a24 24 0 0 1 48 0 v62Z" fill={ORANGE}/>
      <circle cx="516" cy="292" r="23" fill="#e0aa76"/>
      <path d="M493 292 a23 23 0 0 1 46 0 v26 q-23 12-46 0Z" fill="#7c4a2d"/>
      <circle cx="516" cy="294" r="16" fill="#e0aa76"/>
      <circle cx="510" cy="293" r="2.4" fill="#2c1a0e"/><circle cx="522" cy="293" r="2.4" fill="#2c1a0e"/>
      <path d="M510 302 q6 5 12 0" stroke="#2c1a0e" strokeWidth="2.4" strokeLinecap="round" fill="none"/>
      <path d="M498 340 q-22 4-34-8" stroke={ORANGE} strokeWidth="15" strokeLinecap="round" fill="none"/>
    </g>
    {/* books stack + plant */}
    <g>
      <rect x="52" y="356" width="76" height="15" rx="4" fill={BROWN}/>
      <rect x="58" y="340" width="64" height="15" rx="4" fill={ORANGE}/>
      <rect x="64" y="324" width="52" height="15" rx="4" fill="#8a5a36"/>
      <path d="M150 388 h34 l-5-34 h-24Z" fill="#b85c28"/>
      <path d="M167 354 q-22-26-34-24 q8 22 30 28 M167 354 q0-34 14-44 q10 24-8 46 M167 354 q22-22 34-18 q-6 20-30 24" fill="#7d9b57"/>
    </g>
    <circle cx="516" cy="66" r="17" fill={ORANGE}/>
    <text x="516" y="73" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff" fontFamily="inherit">AL</text>
  </svg>;
}

const FEATURES = [
 ["🧑‍🏫","مدرسون متخصصون ومجازون","فريق من المدرسين والمدرسات المجازين في التجويد والقراءات، ومتخصصين في تعليم العربية لغير الناطقين بها."],
 ["🎥","حصص مباشرة تفاعلية","دروس حية فردية أو في مجموعات صغيرة، مع تصحيح فوري للتلاوة والنطق ومتابعة شخصية لكل طالب."],
 ["🗺️","خطة مخصصة لمستواك","نقيّم مستواك في الدرس التجريبي، ثم نبني خطة تعلم تناسب هدفك ووقتك ومنطقتك الزمنية."],
 ["🏆","شهادات إتمام معتمدة","شهادة إلكترونية برقم تحقق عند إتمام كل دورة أو مستوى، تصلح للمشاركة والطباعة."],
 ["📈","متابعة وتقارير تقدم","اختبارات وواجبات وتقارير دورية تُظهر تقدمك خطوة بخطوة، وتقارير خاصة لأولياء أمور الأطفال."],
 ["🕐","مواعيد مرنة حول العالم","جدول يعمل طوال أيام الأسبوع ليناسب كل المناطق الزمنية، مع إعادة جدولة سهلة قبل الحصة."],
];
const PROGRAMS = [
 ["📖","مسار العربية","Arabic","من الحروف والأصوات إلى المحادثة الطليقة وقراءة النصوص، عبر ثلاثة مستويات متدرجة للكبار.","العربية"],
 ["🕋","مسار القرآن الكريم","Qur'an Memorization","حفظ متقن بالتلقين والتسميع والمراجعة الذكية، مع ربط الآيات بمعانيها وهداياتها.","التجويد"],
 ["🎙️","مسار التجويد","Tajweed","مخارج الحروف وصفاتها وأحكام التلاوة كاملة، مع تصحيح مباشر حتى تقرأ كما أُنزل.","التجويد"],
 ["🌙","مسار الدراسات الإسلامية","Islamic Studies","العقيدة والفقه والسيرة والأخلاق بأسلوب واضح متدرج، مناسب للمسلمين الجدد والكبار والأطفال.","الدراسات الإسلامية"],
];
const STEPS = [
 ["1","احجز درسًا تجريبيًا","املأ نموذج الحجز واختر الموعد المناسب لمنطقتك الزمنية — الدرس الأول مجاني تمامًا."],
 ["2","قيّم مستواك","في الدرس التجريبي نتعرف عليك ونقيّم مستواك في القراءة والمحادثة والتلاوة."],
 ["3","خطة مخصصة","نقترح عليك المسار والخطة الأنسب لهدفك: فردي، مجموعة صغيرة، أو اقتصادية."],
 ["4","حصص مباشرة ومتابعة","ابدأ حصصك المباشرة مع واجبات واختبارات وتقارير تقدم وشهادة عند إتمام كل مستوى."],
];
const POSTS = [
 ["🎙️","كيف تبدأ تعلّم التجويد من الصفر؟","دليل عملي للمبتدئين: مخارج الحروف أولًا، ثم الأحكام، مع خطة تدريب يومية قصيرة.","5 دقائق قراءة"],
 ["📖","300 كلمة قرآنية تفتح لك فهم الآيات","أكثر كلمات القرآن تكرارًا وكيف تتعلمها بالسياق لتفهم ما تتلوه في صلاتك.","7 دقائق قراءة"],
 ["⭐","تعليم العربية للأطفال: من اللعب إلى القراءة","أساليب مجربة تجعل طفلك يحب العربية: قصص وأغاني وألعاب تفاعلية قصيرة.","4 دقائق قراءة"],
];

export default function Home(){
 const {state}=useStore();
 const [email,setEmail]=useState(""); const [subscribed,setSubscribed]=useState(false);
 const featured=state.courses.filter((c:any)=>c.featured&&c.status==="published").slice(0,6);
 return <>
 {/* ===== Hero ===== */}
 <section className="hero"><div className="wrap" style={{display:"flex",gap:36,alignItems:"center",flexWrap:"wrap"}}>
  <div style={{flex:"1 1 460px",minWidth:280}}>
   <Eyebrow light>أكاديمية النور العربية · Arabic Light Academy</Eyebrow>
   <h1>تعلّم العربية والقرآن والتجويد…<br/>وافهم ما تتلوه بنور</h1>
   <p>حصص مباشرة ودورات متدرجة في العربية والقرآن الكريم والتجويد والدراسات الإسلامية، مع مدرسين متخصصين ومجازين — للكبار والأطفال، من أي مكان في العالم وفي الوقت الذي يناسبك.</p>
   <div className="row" style={{marginTop:22}}>
    <Link href="/register" className="btn amber" style={{fontSize:17,padding:"13px 28px"}}>احجز درسًا تجريبيًا مجانًا</Link>
    <Link href="/courses" className="btn ghost" style={{color:"#fff",borderColor:"#fff",fontSize:17,padding:"13px 28px"}}>تصفح الدورات</Link>
   </div>
   <div className="row" style={{marginTop:38,gap:36}}>
    {[["+12,000","متعلم حول العالم"],["+40","دولة يصلها طلابنا"],["4.9 ⭐","متوسط تقييم الطلاب"],["+300","حلقة مباشرة شهريًا"]].map(([n,l])=>
     <div key={l}><div className="stat" style={{color:"#f6c177"}}>{n}</div><div style={{opacity:.88}}>{l}</div></div>)}
   </div>
  </div>
  <div style={{flex:"1 1 420px",minWidth:280,maxWidth:580}}>
   <div style={{borderRadius:26,boxShadow:"0 24px 60px #00000055",overflow:"hidden"}}><HeroScene/></div>
   <div className="row" style={{marginTop:14,gap:10}}>
    <span className="badge amber">🎥 حصص مباشرة</span><span className="badge amber">🏆 شهادات إتمام</span>
    <span className="badge amber">👨‍👩‍👧 كبار وأطفال</span><span className="badge amber">🌍 كل المناطق الزمنية</span>
   </div>
  </div>
 </div></section>

 {/* ===== Features ===== */}
 <section className="block"><div className="wrap">
  <Head center eyebrow="لماذا أكاديمية النور العربية؟" title="مزايانا" sub="تجربة تعلم متكاملة تجمع بين الأصالة والتقنية، وترافقك من أول حرف إلى الإتقان"/>
  <div className="grid g3">{FEATURES.map(([e,t,d])=><div className="card" key={t}>
   <div style={{width:54,height:54,borderRadius:16,background:SAND,display:"grid",placeItems:"center",fontSize:27,marginBottom:10}}>{e}</div>
   <h3 style={{color:BROWN}}>{t}</h3><p className="mut" style={{lineHeight:1.9,margin:0}}>{d}</p></div>)}</div>
 </div></section>

 {/* ===== Programs / paths ===== */}
 <section className="block" id="programs" style={{background:CREAM}}><div className="wrap">
  <Head center eyebrow="مسارات التعلم" title="برامجنا التعليمية" sub="أربعة مسارات رئيسية بمستويات متدرجة، للكبار والأطفال، حضوريًا عبر حصص مباشرة أو بدورات مسجلة"/>
  <div className="grid g2">{PROGRAMS.map(([e,t,en,d,cat])=><div className="card" key={t} style={{display:"flex",gap:16}}>
   <div style={{width:60,height:60,flex:"0 0 auto",borderRadius:18,background:`linear-gradient(135deg,${BROWN},#8a5a36)`,display:"grid",placeItems:"center",fontSize:30}}>{e}</div>
   <div><h3 style={{color:BROWN,margin:0}}>{t} <span className="mut" style={{fontSize:13,fontWeight:600}}>{en}</span></h3>
    <p className="mut" style={{lineHeight:1.9}}>{d}</p>
    <Link href={`/courses?cat=${encodeURIComponent(cat)}`} style={{color:ORANGE,fontWeight:800}}>استكشف دورات المسار ←</Link></div>
  </div>)}</div>
  <div className="row" style={{justifyContent:"center",marginTop:24,gap:10}}>
   <span className="badge">👨‍🎓 برامج الكبار</span><span className="badge">⭐ برامج الأطفال</span>
   <span className="badge">المستوى الأول · مبتدئ</span><span className="badge">المستوى الثاني · متوسط</span><span className="badge">المستوى الثالث · متقدم</span>
   {categories.slice(3).map(c=><Link key={c} href={`/courses?cat=${encodeURIComponent(c)}`} className="badge amber">{c}</Link>)}
  </div>
 </div></section>

 {/* ===== Featured courses ===== */}
 <section className="block"><div className="wrap">
  <div className="row between" style={{alignItems:"flex-end"}}>
   <Head eyebrow="دوراتنا" title="الدورات المميزة" sub="الدورات الأكثر التحاقًا وتقييمًا من طلابنا حول العالم"/>
   <Link href="/courses" className="btn ghost" style={{marginBottom:26}}>كل الدورات ←</Link>
  </div>
  <div className="grid g3">{featured.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
 </div></section>

 {/* ===== How it works ===== */}
 <section className="block" style={{background:CREAM}}><div className="wrap">
  <Head center eyebrow="خطوات بسيطة" title="كيف يعمل؟" sub="من الحجز إلى أول حصة مباشرة في أربع خطوات واضحة"/>
  <div className="grid g4">{STEPS.map(([n,t,d])=><div className="card" key={n} style={{textAlign:"center"}}>
   <div style={{width:52,height:52,margin:"0 auto 10px",borderRadius:"50%",background:ORANGE,color:"#fff",display:"grid",placeItems:"center",fontSize:22,fontWeight:900}}>{n}</div>
   <h3 style={{color:BROWN}}>{t}</h3><p className="mut" style={{lineHeight:1.9,margin:0}}>{d}</p></div>)}</div>
  <p style={{textAlign:"center",marginTop:26}}><Link href="/register" className="btn amber" style={{fontSize:16,padding:"12px 28px"}}>ابدأ بالدرس التجريبي المجاني</Link></p>
 </div></section>

 {/* ===== Testimonials ===== */}
 <section className="block"><div className="wrap">
  <Head center eyebrow="آراء طلابنا" title="ماذا يقول طلابنا؟" sub="أكثر من 12,000 متعلم في أكثر من 40 دولة يثقون بأكاديمية النور العربية"/>
  <div className="grid g3">{testimonials.map(t=><div className="card" key={t.name}>
   <p style={{margin:"0 0 6px"}}>{"⭐".repeat(t.stars)}</p>
   <p style={{lineHeight:1.95}}>“{t.text}”</p>
   <b style={{color:BROWN}}>{t.name}</b><br/><span className="badge" style={{marginTop:6}}>{t.course}</span></div>)}</div>
 </div></section>

 {/* ===== Pricing teaser ===== */}
 <section className="block" id="pricing" style={{background:CREAM}}><div className="wrap">
  <Head center eyebrow="الأسعار" title="باقات الحصص المباشرة بالساعة"
   sub="أسعار واضحة بالدولار الأمريكي، وادفع بما يناسبك: فودافون كاش، فوري، أورانج كاش، بطاقة بنكية، تحويل بنكي أو PayPal"/>
  <div className="grid g3">{hourlyPlans.map(p=><div className="card" key={p.id}
    style={p.popular?{border:`2.5px solid ${ORANGE}`,boxShadow:"0 14px 34px #e07b3933"}:{}}>
   {p.popular&&<span className="badge amber">الأكثر اختيارًا ⭐</span>}
   <h3 style={{color:BROWN}}>{p.name}</h3>
   <p className="mut" style={{margin:0}}>👥 {p.students}</p>
   <p><span className="price" style={{fontSize:38,color:BROWN}}>${p.price}</span> <span className="mut">USD / ساعة</span></p>
   <ul style={{lineHeight:2.1,paddingInlineStart:18}}>{p.features.map(f=><li key={f}>✓ {f}</li>)}</ul>
   <Link href="/register" className={p.popular?"btn amber":"btn"} style={{width:"100%",justifyContent:"center"}}>احجز درسًا تجريبيًا مجانًا</Link>
  </div>)}</div>
  <div className="card row between" style={{marginTop:20,border:`1.5px dashed ${ORANGE}`}}>
   <div><h3 style={{color:BROWN,margin:0}}>اشتراك المجموعة الصغيرة الشهري — 160 USD / شهر</h3>
    <p className="mut" style={{margin:"6px 0 0",lineHeight:1.9}}>20 حصة مباشرة شهريًا في مجموعة حتى 4 طلاب، مع يوم تجريبي مجاني. متاح الدفع الشهري أو السنوي (شهران مجانًا عند الدفع السنوي).</p></div>
   <Link href="/checkout" className="btn amber">اشترك الآن</Link>
  </div>
  <p className="mut" style={{textAlign:"center",marginTop:16}}>
   خطط اشتراك أخرى: {plans.map(p=>`${p.name} ${p.price} USD${p.period}`).join(" · ")} — وكل دورة مسجلة كاملة 240 USD مع وصول مدى الحياة.
  </p>
 </div></section>

 {/* ===== FAQ ===== */}
 <section className="block"><div className="wrap" style={{maxWidth:860}}>
  <Head center eyebrow="عندك سؤال؟" title="الأسئلة الشائعة"/>
  {faqs.map(f=><details className="card" key={f.q}><summary style={{color:BROWN}}>{f.q}</summary>
   <p className="mut" style={{lineHeight:1.95}}>{f.a}</p></details>)}
 </div></section>

 {/* ===== Blog teaser ===== */}
 <section className="block" id="blog" style={{background:CREAM}}><div className="wrap">
  <Head center eyebrow="المدونة" title="من مدونة الأكاديمية" sub="مقالات ونصائح في تعليم العربية والقرآن والتجويد"/>
  <div className="grid g3">{POSTS.map(([e,t,d,mins])=><article className="card" key={t}>
   <div className="course-thumb" style={{background:`linear-gradient(135deg,${BROWN},#8a5a36)`}}>{e}</div>
   <h3 style={{color:BROWN}}>{t}</h3><p className="mut" style={{lineHeight:1.9}}>{d}</p>
   <div className="row between"><span className="badge">{mins}</span>
    <Link href="/#blog" style={{color:ORANGE,fontWeight:800}}>اقرأ المقال ←</Link></div>
  </article>)}</div>
 </div></section>

 {/* ===== Newsletter / contact CTA ===== */}
 <section className="hero" style={{textAlign:"center"}}><div className="wrap" style={{maxWidth:760}}>
  <Eyebrow light>ابدأ اليوم</Eyebrow>
  <h2 style={{fontSize:"clamp(26px,4vw,38px)",margin:"8px 0"}}>ابدأ رحلتك مع العربية والقرآن اليوم</h2>
  <p style={{margin:"10px auto 22px"}}>احجز درسك التجريبي المجاني، أو اشترك في نشرتنا ليصلك جديد الدورات والمقالات وعروض الأكاديمية.</p>
  {subscribed
   ? <p className="badge amber" style={{fontSize:16,padding:"12px 22px"}}>✅ تم اشتراكك في النشرة، أهلًا بك في أكاديمية النور العربية</p>
   : <form className="row" style={{justifyContent:"center"}} onSubmit={e=>{e.preventDefault();
       notifyAdmin("newsletter","اشتراك جديد في النشرة البريدية",email,ADMIN_EMAIL);setSubscribed(true);}}>
      <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="بريدك الإلكتروني"
       style={{maxWidth:340,minWidth:220}}/>
      <button className="btn amber" style={{fontSize:16,padding:"12px 26px"}}>اشترك في النشرة</button>
     </form>}
  <div className="row" style={{justifyContent:"center",marginTop:22}}>
   <Link href="/register" className="btn amber" style={{fontSize:16,padding:"12px 28px"}}>احجز درسًا تجريبيًا مجانًا</Link>
   <Link href="/contact" className="btn ghost" style={{color:"#fff",borderColor:"#fff",fontSize:16,padding:"12px 28px"}}>تواصل معنا</Link>
  </div>
 </div></section>
 </>;
}

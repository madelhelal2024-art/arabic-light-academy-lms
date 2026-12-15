"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { CourseCard, inst } from "@/components/ui";

const BROWN = "#3b2416", ORANGE = "#e07b39", CREAM = "#faf3e7";
const TYPE_ICON: Record<string,string> = {video:"▶️", quiz:"📝", live:"🎥", text:"📄"};

export default function CourseDetail(){
 const {id}=useParams(); const router=useRouter();
 const {state,enroll,toggleWish}=useStore();
 const [cartMsg,setCartMsg]=useState("");
 const c=state.courses.find((x:any)=>x.id===id);
 if(!c)return <div className="wrap" style={{padding:60,textAlign:"center"}}>
  <div style={{fontSize:54}}>🔍</div><h1 style={{color:BROWN}}>الدورة غير موجودة</h1>
  <p className="mut">ربما تغيّر الرابط أو حُذفت الدورة.</p>
  <Link className="btn" href="/courses">عودة إلى كل الدورات</Link></div>;
 const i=inst(c.instructor); const enrolled=state.enrollments.includes(c.id);
 const unitLessons=c.units.reduce((n:number,u:any)=>n+u.lessons.length,0);
 const lessons=c.lessonsCount||unitLessons;
 const currency=c.currency||"USD";
 const sameCat=state.courses.filter((x:any)=>x.cat===c.cat&&x.id!==c.id&&x.status==="published");
 const others=state.courses.filter((x:any)=>x.cat!==c.cat&&x.id!==c.id&&x.status==="published");
 const related=[...sameCat,...others].slice(0,3);
 const doEnroll=()=>{ if(!state.user){router.push("/login");return;} enroll(c.id); router.push(`/learn/${c.id}`); };
 const addToCart=()=>setCartMsg(`تمت إضافة «${c.titleEn}» إلى سلة الشراء — ${c.price} ${currency}. أكمل الشراء من صفحة إتمام الشراء.`);
 const facts:[string,string][]=[
  ["📊 المستوى",c.level],["🌐 لغة الدورة",c.language||"العربية / English"],
  ["🎬 عدد الدروس",`${lessons} درسًا`],["🕐 مدة الدورة",c.hours?`${c.hours} ساعة`:"—"],
  ["🗂️ التصنيف",c.cat],["👥 الطلاب المسجلون",c.students.toLocaleString("ar-EG")],
  ["🏆 الشهادة","شهادة إتمام برقم تحقق"],["♾️ الوصول","وصول مدى الحياة لكل الأجهزة"],
 ];
 return <>
 {/* ===== Header band + breadcrumb ===== */}
 <section className="hero" style={{padding:"38px 0 44px"}}><div className="wrap">
  <p style={{margin:"0 0 14px",fontSize:14,opacity:.92}}>
   <Link href="/">الرئيسية</Link> ← <Link href="/courses">الدورات</Link> ←{" "}
   <Link href={`/courses?cat=${encodeURIComponent(c.cat)}`}>{c.cat}</Link> ← <b>{c.title}</b></p>
  <div className="row" style={{gap:8}}>
   <span className="badge amber">{c.cat}</span><span className="badge amber">{c.level}</span>
   {c.featured&&<span className="badge amber">⭐ دورة مميزة</span>}
  </div>
  <h1 style={{fontSize:"clamp(28px,4.4vw,44px)",margin:"12px 0 2px"}}>{c.title}</h1>
  <p style={{fontSize:19,fontWeight:700,margin:"0 0 8px",color:"#f6c177"}}>{c.titleEn}</p>
  <p style={{maxWidth:760}}>{c.desc}</p>
  <p style={{margin:0}}>⭐ <b>{c.rating}</b> ({c.reviews} تقييم) · 👥 {c.students.toLocaleString("ar-EG")} طالب
   · 🎬 {lessons} درسًا{c.hours?` · 🕐 ${c.hours} ساعة`:""} · 📊 {c.level} · 🌐 {c.language||"العربية"}</p>
  <p style={{margin:"10px 0 0"}}>تقديم: <b>{i.name}</b></p>
 </div></section>

 <div className="wrap" style={{padding:"32px 18px 10px",display:"flex",gap:24,alignItems:"flex-start",flexWrap:"wrap"}}>
  <div style={{flex:"2 1 540px",minWidth:280}}>
   {/* ===== Cover / media ===== */}
   <div className="card" style={{padding:0,overflow:"hidden"}}>
    <div style={{background:`linear-gradient(135deg,${c.color||BROWN},#8a5a36)`,minHeight:250,
      display:"grid",placeItems:"center",textAlign:"center",color:"#fff",padding:28,position:"relative"}}>
     <div>
      <div style={{fontSize:84,lineHeight:1}}>{c.emoji}</div>
      <div style={{fontSize:22,fontWeight:900,marginTop:10}}>{c.titleEn}</div>
      <div style={{opacity:.9}}>{c.title} · {c.cat} · {c.level}</div>
      <span style={{display:"inline-grid",placeItems:"center",width:62,height:62,borderRadius:"50%",
        background:ORANGE,color:"#fff",fontSize:24,marginTop:16,boxShadow:"0 10px 26px #0005"}}>▶</span>
      <div style={{marginTop:8,fontSize:13,opacity:.92}}>شاهد دروس المعاينة المجانية في منهج الدورة بالأسفل</div>
     </div>
    </div>
   </div>

   {/* ===== What you'll learn ===== */}
   <div className="card" style={{marginTop:18}}>
    <h2 style={{color:BROWN}}>ماذا ستتعلم؟</h2>
    <div className="grid g2" style={{gap:"4px 22px"}}>
     {c.learn.map((l:string)=><p key={l} style={{margin:"7px 0"}}><span style={{color:ORANGE,fontWeight:900}}>✓</span> {l}</p>)}
    </div>
   </div>

   {/* ===== Requirements ===== */}
   <div className="card" style={{marginTop:18}}>
    <h2 style={{color:BROWN}}>متطلبات الدورة</h2>
    <ul style={{lineHeight:2.1,paddingInlineStart:20,margin:0}}>
     {(c.requirements||["لا توجد متطلبات خاصة — ابدأ من مستواك الحالي."]).map((r:string)=><li key={r}>{r}</li>)}
    </ul>
   </div>

   {/* ===== Curriculum ===== */}
   <div className="card" style={{marginTop:18}}>
    <div className="row between"><h2 style={{color:BROWN,margin:0}}>منهج الدورة</h2>
     <span className="mut">{c.units.length} وحدات · {unitLessons} درسًا معروضًا من {lessons}</span></div>
    {c.units.map((u:any,ui:number)=><details key={u.id} open={ui===0}
      style={{margin:"12px 0",border:"1px solid #eadfc8",borderRadius:14,padding:"10px 14px",background:CREAM}}>
     <summary style={{color:BROWN}}>{u.title} <span className="mut" style={{fontWeight:600}}>({u.lessons.length} دروس)</span></summary>
     {u.lessons.map((l:any)=><div key={l.id} className="row between"
       style={{padding:"9px 4px",borderBottom:"1px solid #eadfc8"}}>
      <span>{TYPE_ICON[l.type]||"▶️"} {l.title}{" "}
       {l.preview&&<span className="badge amber">معاينة مجانية</span>}
       {l.type==="quiz"&&<span className="badge">اختبار</span>}
       {l.type==="live"&&<span className="badge">حصة مباشرة</span>}</span>
      <span className="mut">{l.duration}</span></div>)}
    </details>)}
   </div>

   {/* ===== Instructor ===== */}
   <div className="card" style={{marginTop:18}}>
    <h2 style={{color:BROWN}}>عن المدرّس</h2>
    <div className="row" style={{alignItems:"flex-start"}}>
     <span style={{width:76,height:76,flex:"0 0 auto",borderRadius:"50%",background:"#f3e2c7",
       display:"grid",placeItems:"center",fontSize:40}}>{i.emoji}</span>
     <span className="grow"><h3 style={{color:BROWN,margin:"2px 0"}}>{i.name}</h3>
      <span className="badge">{i.title}</span>
      <p className="mut" style={{lineHeight:1.9}}>{i.bio}</p>
      <p style={{margin:0}}>⭐ {i.rating} · 👥 {i.students.toLocaleString("ar-EG")} طالب · 📚 {i.courses} دورات</p></span>
    </div>
   </div>

   {/* ===== Reviews ===== */}
   <div className="card" style={{marginTop:18}}>
    <h2 style={{color:BROWN}}>تقييمات الطلاب</h2>
    <div className="row" style={{alignItems:"center",gap:22}}>
     <div style={{textAlign:"center"}}><div className="stat" style={{color:BROWN,fontSize:44}}>{c.rating}</div>
      <div>⭐⭐⭐⭐⭐</div><div className="mut" style={{fontSize:13}}>{c.reviews} تقييم</div></div>
     <div className="grow" style={{minWidth:220}}>
      {[[5,86],[4,11],[3,2],[2,1],[1,0]].map(([s,p]:any)=><div key={s} className="row" style={{gap:8,margin:"5px 0",fontSize:13}}>
       <span style={{width:34}}>{s} ⭐</span>
       <span className="bar grow"><i style={{width:p+"%",background:ORANGE}}/></span>
       <span className="mut" style={{width:38}}>{p}%</span></div>)}
     </div>
    </div>
    {[["مريم خالد",5,"شرح واضح ومتدرج وأمثلة قرآنية جميلة، أنصح بها بشدة لكل مبتدئ."],
      ["يوسف أحمد",5,"الدروس قصيرة ومركزة، والتقدم واضح من أول أسبوع، والمتابعة ممتازة."],
      ["أم سارة",4,"دورة ممتازة ومنظمة، وأتمنى حصصًا مباشرة أكثر لتصحيح التلاوة."]].map(([n,s,t]:any)=>
     <div key={n} style={{borderTop:"1px solid #eadfc8",padding:"12px 0"}}>
      <b style={{color:BROWN}}>{n}</b> {"⭐".repeat(s)}<p className="mut" style={{margin:"4px 0 0",lineHeight:1.9}}>{t}</p></div>)}
   </div>
  </div>

  {/* ===== Sticky sidebar ===== */}
  <aside className="card" style={{flex:"1 1 320px",maxWidth:390,minWidth:280,position:"sticky",top:90}}>
   <div className="course-thumb" style={{background:`linear-gradient(135deg,${c.color||BROWN},#8a5a36)`}}>{c.emoji}</div>
   <p style={{margin:"4px 0"}}>
    <span className="price" style={{fontSize:36,color:BROWN}}>{c.price} {currency}</span>{" "}
    {c.oldPrice>0&&<><span className="old">{c.oldPrice} {currency}</span>{" "}
     <span className="badge amber">خصم {Math.round((1-c.price/c.oldPrice)*100)}%</span></>}
   </p>
   <p className="mut" style={{fontSize:13,marginTop:0}}>سعر الدورة الكاملة بالدولار الأمريكي، شاملًا الشهادة والوصول مدى الحياة.</p>
   {enrolled
    ? <Link href={`/learn/${c.id}`} className="btn" style={{width:"100%",justifyContent:"center",fontSize:16,padding:"12px 18px"}}>▶️ أكمل التعلم</Link>
    : <button className="btn amber" style={{width:"100%",justifyContent:"center",fontSize:16,padding:"12px 18px"}} onClick={doEnroll}>اشترك في الدورة الآن</button>}
   {!enrolled&&<button className="btn ghost" style={{width:"100%",justifyContent:"center",marginTop:10}} onClick={addToCart}>🛒 أضف إلى السلة</button>}
   <button className="btn ghost" style={{width:"100%",justifyContent:"center",marginTop:10}} onClick={()=>toggleWish(c.id)}>
    {state.wishlist.includes(c.id)?"❤️ في المفضلة":"🤍 أضف للمفضلة"}</button>
   {cartMsg&&<p className="badge" style={{display:"block",padding:12,marginTop:12,lineHeight:1.8}}>{cartMsg}{" "}
    <Link href="/checkout" style={{color:ORANGE,fontWeight:900}}>إتمام الشراء ←</Link></p>}
   <hr style={{borderColor:"#eadfc8",margin:"18px 0 6px"}}/>
   <h3 style={{color:BROWN}}>تفاصيل الدورة</h3>
   {facts.map(([k,v])=><div key={k} className="row between" style={{padding:"7px 0",borderBottom:"1px dashed #eadfc8",fontSize:14.5}}>
    <span className="mut">{k}</span><b style={{color:BROWN}}>{v}</b></div>)}
   <ul style={{lineHeight:2.15,paddingInlineStart:18,marginBottom:0}}>
    <li>📝 اختبارات وواجبات بعد كل وحدة</li>
    <li>🎥 حصص مباشرة للمتابعة وتصحيح التلاوة</li>
    <li>📱 يعمل على الهاتف والتابلت والكمبيوتر</li>
    <li>💬 دعم من المدرّس عبر الرسائل</li>
   </ul>
   <p className="mut" style={{fontSize:13,lineHeight:1.9}}>طرق الدفع: بطاقة بنكية، PayPal، تحويل بنكي،
    فودافون كاش، فوري، أورانج كاش. أو ابدأ بـ<Link href="/register" style={{color:ORANGE,fontWeight:800}}>درس تجريبي مجاني</Link>.</p>
  </aside>
 </div>

 {related.length>0&&<section className="block"><div className="wrap">
  <h2 style={{color:BROWN}}>دورات ذات صلة</h2>
  <p className="mut">أكمل مسارك التعليمي مع هذه الدورات من أكاديمية النور العربية</p>
  <div className="grid g3">{related.map((r:any)=><CourseCard key={r.id} c={r}/>)}</div>
 </div></section>}
 </>;
}

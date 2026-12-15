"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { CourseCard, inst } from "@/components/ui";
export default function CourseDetail(){
 const {id}=useParams(); const router=useRouter();
 const {state,enroll,toggleWish}=useStore();
 const c=state.courses.find((x:any)=>x.id===id);
 if(!c)return <div className="wrap" style={{padding:60}}><h1>الدورة غير موجودة</h1><Link className="btn" href="/courses">عودة للدورات</Link></div>;
 const i=inst(c.instructor); const enrolled=state.enrollments.includes(c.id);
 const lessons=c.units.reduce((n:number,u:any)=>n+u.lessons.length,0);
 const related=state.courses.filter((x:any)=>x.cat===c.cat&&x.id!==c.id&&x.status==="published").slice(0,3);
 const doEnroll=()=>{ if(!state.user){router.push("/login");return;} enroll(c.id); router.push(`/learn/${c.id}`); };
 return <>
 <section className="hero" style={{padding:"44px 0"}}><div className="wrap">
  <p><Link href="/courses">الدورات</Link> ← {c.cat}</p>
  <h1 style={{fontSize:40}}>{c.emoji} {c.title}</h1><p>{c.titleEn}</p><p>{c.desc}</p>
  <p>⭐ {c.rating} ({c.reviews} تقييم) · 👥 {c.students.toLocaleString("ar-EG")} طالب · 🎬 {lessons} درس · 📊 {c.level} · 🌐 العربية</p>
 </div></section>
 <div className="wrap" style={{padding:"34px 18px",display:"grid",gridTemplateColumns:"1fr 340px",gap:24,alignItems:"start"}}>
  <div>
   <div className="card"><h2>ماذا ستتعلم؟</h2><div className="grid g2">{c.learn.map((l:string)=><p key={l}>✓ {l}</p>)}</div></div>
   <div className="card" style={{marginTop:18}}><h2>منهج الدورة</h2>
    {c.units.map((u:any,ui:number)=><details key={u.id} open={ui===0} style={{margin:"12px 0"}}>
     <summary>{u.title} <span className="mut">({u.lessons.length} دروس)</span></summary>
     {u.lessons.map((l:any)=><div key={l.id} className="row between" style={{padding:"9px 6px",borderBottom:"1px solid var(--line)"}}>
      <span>▶️ {l.title} {ui===0&&<span className="badge">معاينة مجانية</span>}</span><span className="mut">{l.duration}</span></div>)}
    </details>)}
   </div>
   <div className="card row" style={{marginTop:18}}><span style={{fontSize:52}}>{i.emoji}</span>
    <span><h3>{i.name}</h3><span className="badge">{i.title}</span><p className="mut" style={{lineHeight:1.8}}>{i.bio}</p>
    <p>⭐ {i.rating} · 👥 {i.students.toLocaleString("ar-EG")} طالب · 📚 {i.courses} دورات</p></span></div>
   <div className="card" style={{marginTop:18}}><h2>تقييمات الطلاب</h2>
    {[["مريم خالد",5,"شرح واضح وأمثلة قرآنية جميلة، أنصح بها بشدة."],["يوسف أحمد",5,"الدروس قصيرة ومركزة، والتقدم واضح من أول أسبوع."],["أم سارة",4,"ممتازة، وأتمنى حصصًا مباشرة أكثر."]].map(([n,s,t]:any)=>
     <div key={n} style={{borderBottom:"1px solid var(--line)",padding:"12px 0"}}><b>{n}</b> {"⭐".repeat(s)}<p className="mut">{t}</p></div>)}
   </div>
  </div>
  <aside className="card" style={{position:"sticky",top:90}}>
   <div className="course-thumb" style={{background:`linear-gradient(135deg,${c.color},${c.color}bb)`}}>{c.emoji}</div>
   <p><span className="price" style={{fontSize:34}}>{c.price} ج.م</span> {c.oldPrice&&<span className="old">{c.oldPrice} ج.م</span>}
   {c.oldPrice&&<span className="badge amber">خصم {Math.round((1-c.price/c.oldPrice)*100)}%</span>}</p>
   {enrolled?<Link href={`/learn/${c.id}`} className="btn" style={{width:"100%",justifyContent:"center"}}>▶️ أكمل التعلم</Link>
    :<button className="btn amber" style={{width:"100%",justifyContent:"center"}} onClick={doEnroll}>اشترك في الدورة الآن</button>}
   <button className="btn ghost" style={{width:"100%",justifyContent:"center",marginTop:10}} onClick={()=>toggleWish(c.id)}>
    {state.wishlist.includes(c.id)?"❤️ في المفضلة":"🤍 أضف للمفضلة"}</button>
   <ul style={{lineHeight:2.2,paddingInlineStart:18}}>
    <li>🎬 {lessons} درس فيديو</li><li>📝 اختبارات وتدريبات</li><li>🏆 شهادة إتمام</li>
    <li>♾️ وصول مدى الحياة</li><li>📱 يعمل على كل الأجهزة</li><li>💬 دعم من المدرّس</li>
   </ul>
   <p className="mut" style={{fontSize:13}}>أو احصل عليها ضمن <Link href="/#plans" style={{color:"var(--teal)",fontWeight:700}}>خطة الاشتراك الشاملة</Link></p>
  </aside>
 </div>
 {related.length>0&&<section className="block"><div className="wrap"><h2>دورات ذات صلة</h2>
  <div className="grid g3">{related.map((r:any)=><CourseCard key={r.id} c={r}/>)}</div></div></section>}
 </>;
}

"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { categories, instructors, plans, hourlyPlans, testimonials, faqs, seedLive } from "@/lib/seed";
import { CourseCard } from "@/components/ui";
export default function Home(){
 const {state}=useStore();
 const featured=state.courses.filter((c:any)=>c.featured&&c.status==="published").slice(0,6);
 return <>
 <section className="hero"><div className="wrap">
  <span className="badge amber">🌙 منصة عربية قرآنية متخصصة</span>
  <h1>تعلّم العربية والقرآن…<br/>وافهم ما تتلوه بنور</h1>
  <p>دورات تفاعلية في العربية القرآنية والتجويد والنحو، وحصص مباشرة مع مدرسين متخصصين، وكتب وشهادات — للكبار والأطفال، من أي مكان في العالم.</p>
  <div className="row" style={{marginTop:20}}>
   <Link href="/courses" className="btn amber" style={{fontSize:17,padding:"13px 26px"}}>تصفح الدورات 📚</Link>
   <Link href="/register" className="btn ghost" style={{color:"#fff",borderColor:"#fff",fontSize:17,padding:"13px 26px"}}>ابدأ مجانًا</Link>
  </div>
  <div className="row" style={{marginTop:34,gap:34}}>
   {[["+12,000","طالب حول العالم"],["+40","دورة متخصصة"],["4.9 ⭐","متوسط التقييم"],["+300","حلقة مباشرة"]].map(([n,l])=><div key={l}><div className="stat">{n}</div><div style={{opacity:.85}}>{l}</div></div>)}
  </div>
 </div></section>

 <section className="block"><div className="wrap">
  <h2>تصنيفات التعلم</h2><p className="mut">اختر مسارك وابدأ من مستواك الحالي</p>
  <div className="grid g3">{categories.map((c,i)=><Link key={c} href={`/courses?cat=${encodeURIComponent(c)}`} className="card row">
   <span style={{fontSize:34}}>{["🎙️","📖","🌳","⭐","🌍","✒️"][i]}</span><span><b>{c}</b><br/><span className="mut" style={{fontSize:13}}>{state.courses.filter((x:any)=>x.cat===c).length} دورة</span></span></Link>)}</div>
 </div></section>

 <section className="block" style={{background:"var(--soft)"}}><div className="wrap">
  <div className="row between"><div><h2>دورات مميزة</h2><p className="mut">الأكثر التحاقًا وتقييمًا من طلابنا</p></div><Link href="/courses" className="btn ghost">كل الدورات ←</Link></div>
  <div className="grid g3">{featured.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
 </div></section>

 <section className="block"><div className="wrap">
  <h2>مدرّسونا</h2><p className="mut">نخبة من المتخصصين المجازين وأصحاب الخبرة</p>
  <div className="grid g4">{instructors.map(i=><div className="card" key={i.id} style={{textAlign:"center"}}>
   <div style={{fontSize:56}}>{i.emoji}</div><h3>{i.name}</h3><p className="badge">{i.title}</p>
   <p className="mut" style={{lineHeight:1.8,fontSize:14}}>{i.bio}</p>
   <p>⭐ {i.rating} · 👥 {i.students.toLocaleString("ar-EG")} طالب · 📚 {i.courses} دورات</p></div>)}</div>
 </div></section>

 <section className="block" style={{background:"var(--soft)"}}><div className="wrap">
  <h2>حصص مباشرة قادمة</h2>
  <div className="grid g4">{seedLive.map(l=><div className="card" key={l.id}><div style={{fontSize:36}}>{l.emoji}</div><h3>{l.title}</h3>
   <p className="mut">{l.instructor}<br/>🕐 {l.when}<br/>👥 {l.joined}/{l.seats} مقعد</p>
   <Link href="/live" className="btn small">احجز مقعدك</Link></div>)}</div>
 </div></section>

 <section className="block"><div className="wrap">
  <h2 style={{textAlign:"center"}}>باقات الحصص المباشرة بالساعة</h2>
  <p className="mut" style={{textAlign:"center"}}>احجز حصة تجريبية مجانية، وادفع بالدولار أو ما يعادله — فودافون كاش، فوري، أورانج كاش، بطاقة، تحويل بنكي أو PayPal</p>
  <div className="grid g3">{hourlyPlans.map(p=><div className="card" key={p.id} style={p.popular?{border:"2.5px solid var(--amber)"}:{}}>
   {p.popular&&<span className="badge amber">الأكثر اختيارًا ⭐</span>}<h3>{p.name}</h3>
   <p><span className="price" style={{fontSize:34}}>${p.price}</span> <span className="mut">/ ساعة</span></p>
   <ul style={{lineHeight:2.1,paddingInlineStart:18}}>{p.features.map(f=><li key={f}>✓ {f}</li>)}</ul>
   <Link href="/register" className="btn amber" style={{width:"100%",justifyContent:"center"}}>احجز حصة تجريبية مجانية</Link></div>)}</div>
  <h2 style={{textAlign:"center",marginTop:44}}>خطط الاشتراك الشهري والسنوي</h2><p className="mut" style={{textAlign:"center"}}>وصول كامل لكل الدورات والحصص المباشرة</p>
  <div className="grid g3">{plans.map(p=><div className="card" key={p.id} style={p.popular?{border:"2.5px solid var(--amber)",transform:"scale(1.02)"}:{}}>
   {p.popular&&<span className="badge amber">الأكثر اختيارًا ⭐</span>}<h3>{p.name}</h3>
   <p><span className="price" style={{fontSize:34}}>{p.price.toLocaleString("ar-EG")} ج.م</span> <span className="mut">{p.period}</span></p>
   <ul style={{lineHeight:2.1,paddingInlineStart:18}}>{p.features.map(f=><li key={f}>✓ {f}</li>)}</ul>
   <Link href="/register" className={p.popular?"btn amber":"btn"} style={{width:"100%",justifyContent:"center"}}>اشترك الآن</Link></div>)}</div>
 </div></section>

 <section className="block" style={{background:"var(--soft)"}}><div className="wrap">
  <h2>ماذا يقول طلابنا؟</h2>
  <div className="grid g3">{testimonials.map(t=><div className="card" key={t.name}><p>{"⭐".repeat(t.stars)}</p>
   <p style={{lineHeight:1.9}}>“{t.text}”</p><b>{t.name}</b></div>)}</div>
  <h2 style={{marginTop:44}}>الأسئلة الشائعة</h2>
  {faqs.map(f=><details className="card" key={f.q}><summary>{f.q}</summary><p className="mut" style={{lineHeight:1.9}}>{f.a}</p></details>)}
 </div></section>

 <section className="hero" style={{textAlign:"center"}}><div className="wrap">
  <h2 style={{fontSize:34}}>ابدأ رحلتك مع العربية والقرآن اليوم</h2>
  <p style={{margin:"10px auto 22px"}}>حساب مجاني، دروس تجريبية، ومسار واضح من أول حرف إلى فهم الآيات.</p>
  <Link href="/register" className="btn amber" style={{fontSize:17,padding:"13px 30px"}}>أنشئ حسابك مجانًا</Link>
 </div></section>
 </>;
}

"use client";
import Link from "next/link";
import { useStore, courseProgress } from "@/lib/store";
import { instructors } from "@/lib/seed";
export const inst=(id:string)=>instructors.find(i=>i.id===id)||instructors[0];
export function Header(){
 const {state,toggleDark,logout}=useStore();
 return <header className="top"><div className="wrap topbar">
  <Link href="/" className="logo"><span className="mark">📖</span><span>أكاديمية أرابيك لايت<small style={{display:"block",fontSize:11,color:"var(--mut)",fontWeight:600}}>Arabic Light Academy</small></span></Link>
  <nav className="main grow">
   <Link href="/">الرئيسية</Link><Link href="/courses">الدورات</Link><Link href="/books">الكتب</Link><Link href="/live">الحصص المباشرة</Link><Link href="/about">من نحن</Link><Link href="/contact">تواصل معنا</Link>
  </nav>
  <button className="btn ghost small" onClick={()=>{const h=document.documentElement;const en=h.lang!=="en";h.lang=en?"en":"ar";h.dir=en?"ltr":"rtl";}}>{typeof document!=="undefined"&&document.documentElement.lang==="en"?"العربية":"EN"}</button>
  <button className="btn ghost small" onClick={toggleDark}>{state.dark?"☀️ فاتح":"🌙 ليلي"}</button>
  {state.user? <>
    <Link className="btn small" href={`/dashboard/${state.user.role}`}>{state.user.emoji} {state.user.name}</Link>
    <button className="btn ghost small" onClick={logout}>خروج</button>
  </>:<>
    <Link className="btn ghost small" href="/login">تسجيل الدخول</Link>
    <Link className="btn small amber" href="/register">حساب جديد</Link>
  </>}
 </div></header>;
}
export function Footer(){
 return <footer><div className="wrap">
  <div className="grid g4">
   <div><div className="logo" style={{color:"#fff"}}><span className="mark">📖</span> أرابيك لايت</div><p style={{opacity:.85,lineHeight:1.9}}>تعلّم العربية والقرآن والتجويد بنور، مع مدرسين متخصصين وحصص مباشرة وشهادات معتمدة.</p></div>
   <div><h4>المنصة</h4><p><Link href="/courses">الدورات</Link></p><p><Link href="/books">الكتب</Link></p><p><Link href="/live">الحصص المباشرة</Link></p></div>
   <div><h4>الأكاديمية</h4><p><Link href="/about">من نحن</Link></p><p><Link href="/contact">تواصل معنا</Link></p><p><Link href="/register">انضم كطالب</Link></p></div>
   <div><h4>تواصل</h4><p>📧 arabiclightacademy@gmail.com</p><p>📱 واتساب: ‎+20 100 000 0000</p><p>🕐 الدعم يوميًا 9ص – 9م</p></div>
  </div>
  <hr style={{borderColor:"#ffffff33"}}/><p style={{opacity:.7,fontSize:13}}>© 2026 أكاديمية أرابيك لايت — جميع الحقوق محفوظة</p>
 </div><a href="https://wa.me/201000000000" target="_blank" aria-label="WhatsApp"
   style={{position:"fixed",bottom:22,insetInlineEnd:22,width:56,height:56,borderRadius:"50%",background:"#25d366",display:"grid",placeItems:"center",fontSize:28,boxShadow:"0 6px 20px #0004",zIndex:60}}>💬</a>
 </footer>;
}
export function CourseCard({c}:{c:any}){
 const {state,toggleWish}=useStore(); const i=inst(c.instructor);
 const enrolled=state.enrollments.includes(c.id);
 return <div className="card">
  <div className="course-thumb" style={{background:`linear-gradient(135deg,${c.color},${c.color}bb)`}}>{c.emoji}</div>
  <div className="row between"><span className="badge">{c.cat}</span><span className="badge amber">{c.level}</span></div>
  <h3><Link href={`/courses/${c.id}`}>{c.title}</Link></h3>
  <p className="mut" style={{fontSize:13}}>{c.titleEn}</p>
  <p className="mut" style={{lineHeight:1.8}}>{c.desc.slice(0,90)}…</p>
  <p style={{fontSize:14}}>{i.emoji} {i.name} · ⭐ {c.rating} ({c.reviews}) · 👥 {c.students.toLocaleString("ar-EG")}</p>
  {enrolled&&<><div className="bar"><i style={{width:courseProgress(state,c)+"%"}}/></div><p className="mut" style={{fontSize:13}}>تقدمك {courseProgress(state,c)}%</p></>}
  <div className="row between">
   <span><span className="price">{c.price} ج.م</span> {c.oldPrice&&<span className="old">{c.oldPrice}</span>}</span>
   <span className="row">
    <button className="btn ghost small" onClick={()=>toggleWish(c.id)}>{state.wishlist.includes(c.id)?"❤️":"🤍"}</button>
    {enrolled?<Link className="btn small" href={`/learn/${c.id}`}>أكمل التعلم</Link>:<Link className="btn small" href={`/courses/${c.id}`}>التفاصيل</Link>}
   </span>
  </div>
 </div>;
}
export function Stats({items}:{items:any[]}){
 return <div className="grid g4">{items.map(([icon,label,val]:any)=><div className="card" key={label}><div style={{fontSize:26}}>{icon}</div><div className="stat">{val}</div><div className="mut">{label}</div></div>)}</div>;
}
export function Bars({data}:{data:[string,number][]}){
 const max=Math.max(...data.map(d=>d[1]),1);
 return <div>{data.map(([k,v])=><div key={k} style={{margin:"10px 0"}}><div className="row between" style={{fontSize:14}}><span>{k}</span><b>{v.toLocaleString("ar-EG")}</b></div><div className="bar"><i style={{width:(v/max*100)+"%"}}/></div></div>)}</div>;
}

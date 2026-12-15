"use client";
import Link from "next/link";
import { useState } from "react";
import { seedLive } from "@/lib/seed";

const BROWN = "#3b2416", ORANGE = "#e07b39";

export default function Live(){
 const [joined,setJoined]=useState<string[]>([]);
 const [filter,setFilter]=useState("all");
 const list=seedLive.filter(l=>filter==="all"||(filter==="free"?l.price===0:l.price>0));
 return <>
 <section className="hero" style={{padding:"46px 0 40px"}}><div className="wrap">
  <span className="badge amber">🎥 البث المباشر · Live Classes</span>
  <h1 style={{fontSize:"clamp(28px,4vw,42px)",margin:"10px 0 6px"}}>الحصص والحلقات المباشرة</h1>
  <p style={{margin:0}}>حلقات تصحيح تلاوة ومحادثة وحفظ وأسئلة وأجوبة مباشرة مع مدرسي أكاديمية النور العربية —
   احجز مقعدك قبل اكتمال العدد، وبعض الحلقات مجانية تمامًا.</p>
 </div></section>

 <div className="wrap" style={{padding:"30px 18px 54px"}}>
  <div className="tabs" style={{marginTop:0}}>
   {[["all","كل الحصص"],["free","مجاني"],["paid","مدفوع"]].map(([k,l])=>
    <button key={k} className={filter===k?"on":""} onClick={()=>setFilter(k)}>{l}</button>)}
  </div>
  <p className="mut" style={{margin:"0 0 16px"}}>عرض <b style={{color:BROWN}}>{list.length}</b> من {seedLive.length} حصص قادمة</p>

  {list.length
   ? <div className="grid g2">{list.map(l=>{
      const taken=l.joined+(joined.includes(l.id)?1:0); const full=taken>=l.seats;
      return <div className="card" key={l.id} style={{display:"flex",gap:16,alignItems:"flex-start"}}>
       <span style={{width:64,height:64,flex:"0 0 auto",borderRadius:18,background:"#f3e2c7",
         display:"grid",placeItems:"center",fontSize:34}}>{l.emoji}</span>
       <span className="grow">
        <span className="row" style={{gap:8}}>
         {l.price===0?<span className="badge amber">مجاني</span>
           :<span className="badge">{l.price} {l.currency}</span>}
         <span className="badge">{l.level}</span>
        </span>
        <h3 style={{color:BROWN,margin:"8px 0 4px"}}>{l.title}</h3>
        <p className="mut" style={{margin:"0 0 8px",lineHeight:1.9}}>{l.instructor}<br/>
         🕐 {l.when}<br/>👥 {taken}/{l.seats} مقعد محجوز</p>
        <span className="bar" style={{display:"block",marginBottom:12}}>
         <i style={{width:(taken/l.seats*100)+"%",background:ORANGE}}/></span>
        <button className={joined.includes(l.id)?"btn ghost small":"btn small amber"}
         disabled={joined.includes(l.id)||full}
         onClick={()=>setJoined([...joined,l.id])}>
         {joined.includes(l.id)?"✓ تم حجز مقعدك":full?"اكتمل العدد":"احجز مقعدي"}</button>
       </span>
      </div>;})}</div>
   : <div className="card" style={{textAlign:"center",padding:56}}>
      <div style={{fontSize:54}}>🎥</div><h3 style={{color:BROWN}}>لا توجد حصص في هذا التصنيف حاليًا</h3>
      <p className="mut">جرّب عرض كل الحصص، أو احجز درسًا تجريبيًا فرديًا في الوقت الذي يناسبك.</p>
      <button className="btn ghost" onClick={()=>setFilter("all")}>عرض كل الحصص</button>
     </div>}

  <div className="grid g3" style={{marginTop:24}}>
   {[["🎟️","احجز مقعدك","اختر الحصة المناسبة لمستواك واحجز قبل اكتمال المقاعد."],
     ["🔗","رابط الاجتماع","يصلك رابط الانضمام في إشعارات حسابك وبريدك قبل الحصة بساعة."],
     ["▶️","التسجيلات","تسجيلات الحصص متاحة للمشتركين بعد انتهائها للمراجعة في أي وقت."]].map(([e,t,d])=>
    <div className="card" key={t}><div style={{fontSize:34}}>{e}</div>
     <h3 style={{color:BROWN}}>{t}</h3><p className="mut" style={{lineHeight:1.9,margin:0}}>{d}</p></div>)}
  </div>

  <div className="card row between" style={{marginTop:20,border:`1.5px dashed ${ORANGE}`}}>
   <div><h3 style={{color:BROWN,margin:0}}>تريد حصصًا منتظمة بخطة مخصصة؟</h3>
    <p className="mut" style={{margin:"6px 0 0",lineHeight:1.9}}>ابدأ بدرس تجريبي مجاني، ثم اختر: اقتصادية 6$ أو مجموعة صغيرة 8$ أو فردية 12$ للساعة.</p></div>
   <Link href="/register" className="btn amber">احجز درسًا تجريبيًا مجانًا</Link>
  </div>
 </div>
 </>;
}

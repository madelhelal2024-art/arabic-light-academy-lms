"use client";
import { useState } from "react";
import { seedLive } from "@/lib/seed";
export default function Live(){
 const [joined,setJoined]=useState<string[]>([]);
 return <div className="wrap" style={{padding:"34px 18px"}}>
 <h1>🎥 الحصص المباشرة</h1><p className="mut">حلقات تلاوة ومحادثة ونحو مباشرة مع مدرسينا — احجز مقعدك قبل اكتمال العدد</p>
 <div className="grid g2" style={{marginTop:20}}>{seedLive.map(l=><div className="card row" key={l.id}>
  <span style={{fontSize:52}}>{l.emoji}</span><span className="grow"><h3>{l.title}</h3>
  <p className="mut">{l.instructor} · 🕐 {l.when}<br/>👥 {l.joined+(joined.includes(l.id)?1:0)}/{l.seats} مقعد محجوز</p>
  <div className="bar"><i style={{width:((l.joined+(joined.includes(l.id)?1:0))/l.seats*100)+"%"}}/></div></span>
  <button className="btn" disabled={joined.includes(l.id)} onClick={()=>setJoined([...joined,l.id])}>
   {joined.includes(l.id)?"✓ تم الحجز":"احجز مقعدي"}</button>
 </div>)}</div>
 <div className="card" style={{marginTop:22}}><h3>كيف تنضم للحصة؟</h3>
 <p className="mut" style={{lineHeight:1.9}}>بعد الحجز يصلك رابط الاجتماع في إشعارات حسابك قبل الحصة بساعة. الحصص المباشرة مشمولة في خطط الاشتراك، وتسجيلاتها متاحة للمشتركين بعد انتهائها.</p></div>
 </div>;
}

"use client";
import { useState } from "react";
import { notifyAdmin } from "@/lib/email";
export default function Contact(){
 const [sent,setSent]=useState(false);
 return <div className="wrap" style={{padding:"40px 18px",maxWidth:760}}>
 <h1>تواصل معنا</h1><p className="mut">يسعدنا سماعك — نرد خلال يوم عمل واحد</p>
 <div className="grid g3" style={{margin:"20px 0"}}>
  {[["📧","البريد","arabiclightacademy@gmail.com"],["📱","واتساب","‎+20 100 000 0000"],["🕐","ساعات الدعم","يوميًا 9ص – 9م"]].map(([e,t,d])=>
  <div className="card" key={t}><div style={{fontSize:34}}>{e}</div><h3>{t}</h3><p className="mut">{d}</p></div>)}
 </div>
 {sent?<div className="card" style={{textAlign:"center",padding:40}}><div style={{fontSize:50}}>✅</div><h3>وصلتنا رسالتك</h3><p className="mut">شكرًا لتواصلك، سنرد عليك قريبًا بإذن الله.</p></div>
 :<form className="card" onSubmit={e=>{e.preventDefault();const fd=new FormData(e.target as any);notifyAdmin("support","رسالة تواصل جديدة",[...fd.values()].join(" | "));setSent(true);}}>
  <label>الاسم</label><input name="name" required placeholder="اسمك الكريم"/>
  <label>البريد الإلكتروني</label><input name="email" required type="email" placeholder="you@email.com"/>
  <label>الموضوع</label><select name="subject"><option>استفسار عن دورة</option><option>الاشتراكات والدفع</option><option>مشكلة تقنية</option><option>التدريس معنا</option><option>أخرى</option></select>
  <label>رسالتك</label><textarea name="message" required rows={5} placeholder="اكتب رسالتك هنا…"/>
  <button className="btn" style={{marginTop:16}}>إرسال الرسالة ✉️</button>
 </form>}
 </div>;
}

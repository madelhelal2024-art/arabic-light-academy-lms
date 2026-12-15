"use client";
import { useState } from "react";
import { notifyAdmin, ADMIN_EMAIL } from "@/lib/email";

const BROWN = "#3b2416", ORANGE = "#e07b39";

export default function Contact(){
 const [sent,setSent]=useState(false);
 return <>
 <section className="hero" style={{padding:"46px 0 40px"}}><div className="wrap">
  <span className="badge amber">تواصل معنا · Contact</span>
  <h1 style={{fontSize:"clamp(28px,4vw,42px)",margin:"10px 0 6px"}}>يسعدنا سماعك</h1>
  <p style={{margin:0}}>استفسار عن دورة أو حصة تجريبية أو الدفع؟ راسلنا وسنرد خلال يوم عمل واحد بإذن الله.</p>
 </div></section>

 <div className="wrap" style={{padding:"32px 18px 56px"}}>
  <div className="grid g4" style={{marginBottom:22}}>
   {[["📧","البريد الإلكتروني",ADMIN_EMAIL],
     ["📱","واتساب","‎+20 100 000 0000"],
     ["🕐","ساعات الدعم","يوميًا من 9 صباحًا إلى 9 مساءً"],
     ["🌍","التعليم عن بُعد","حصص مباشرة لكل المناطق الزمنية"]].map(([e,t,d])=>
    <div className="card" key={t}>
     <div style={{width:50,height:50,borderRadius:15,background:"#f3e2c7",display:"grid",placeItems:"center",fontSize:25,marginBottom:8}}>{e}</div>
     <h3 style={{color:BROWN,margin:"2px 0"}}>{t}</h3>
     <p className="mut" style={{margin:0,lineHeight:1.8,wordBreak:"break-word"}}>{d}</p></div>)}
  </div>

  <div style={{display:"flex",gap:22,alignItems:"flex-start",flexWrap:"wrap"}}>
   <div style={{flex:"2 1 480px",minWidth:280}}>
    {sent
     ? <div className="card" style={{textAlign:"center",padding:48}}>
        <div style={{fontSize:54}}>✅</div>
        <h3 style={{color:BROWN}}>وصلتنا رسالتك</h3>
        <p className="mut" style={{lineHeight:1.9}}>شكرًا لتواصلك مع أكاديمية النور العربية، سنرد عليك قريبًا بإذن الله على بريدك الإلكتروني.</p>
        <button className="btn ghost" onClick={()=>setSent(false)}>إرسال رسالة أخرى</button>
       </div>
     : <form className="card" onSubmit={e=>{e.preventDefault();
         const fd=new FormData(e.target as any);
         notifyAdmin("support",`رسالة تواصل جديدة: ${fd.get("subject")||""}`,
           `الاسم: ${fd.get("name")}\nالبريد: ${fd.get("email")}\nالموضوع: ${fd.get("subject")}\nالرسالة:\n${fd.get("message")}`,
           ADMIN_EMAIL);
         setSent(true);}}>
        <h2 style={{color:BROWN,marginTop:0}}>أرسل لنا رسالة</h2>
        <label>الاسم الكامل</label>
        <input name="name" required placeholder="اسمك الكريم"/>
        <label>البريد الإلكتروني</label>
        <input name="email" required type="email" placeholder="you@email.com"/>
        <label>الموضوع</label>
        <select name="subject">
         <option>حجز درس تجريبي مجاني</option><option>استفسار عن دورة</option>
         <option>الاشتراكات وطرق الدفع</option><option>مشكلة تقنية</option>
         <option>التدريس معنا</option><option>أخرى</option>
        </select>
        <label>رسالتك</label>
        <textarea name="message" required rows={6} placeholder="اكتب رسالتك هنا…"/>
        <button className="btn amber" style={{marginTop:18,fontSize:16,padding:"12px 28px"}}>إرسال الرسالة ✉️</button>
       </form>}
   </div>

   <aside className="card" style={{flex:"1 1 300px",maxWidth:380,minWidth:270,background:"#faf3e7"}}>
    <h3 style={{color:BROWN,marginTop:0}}>أسرع طريقة للرد؟</h3>
    <p className="mut" style={{lineHeight:1.95}}>راسلنا على واتساب لحجز الدرس التجريبي المجاني
     أو الاستفسار عن المواعيد والأسعار وطرق الدفع (فودافون كاش، فوري، أورانج كاش، بطاقة،
     تحويل بنكي، PayPal).</p>
    <a href="https://wa.me/201000000000" target="_blank" rel="noreferrer" className="btn"
     style={{width:"100%",justifyContent:"center",background:"#25d366",color:"#fff"}}>
     💬 محادثة واتساب مباشرة</a>
    <hr style={{borderColor:"#eadfc8",margin:"20px 0"}}/>
    <h3 style={{color:BROWN}}>قبل أن تراسلنا</h3>
    <ul style={{lineHeight:2.1,paddingInlineStart:18,margin:0}}>
     <li>الدرس التجريبي الأول مجاني تمامًا</li>
     <li>الحصص تبدأ من 6 USD للساعة</li>
     <li>الدورات الكاملة 240 USD مع شهادة</li>
     <li>مواعيد مرنة لكل المناطق الزمنية</li>
    </ul>
    <p className="mut" style={{fontSize:13,marginBottom:0}}>بريد الإدارة: {ADMIN_EMAIL}</p>
   </aside>
  </div>
 </div>
 </>;
}

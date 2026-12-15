"use client";
import Link from "next/link";
import { useState } from "react";
import { notifyAdmin, ADMIN_EMAIL } from "@/lib/email";

const BROWN = "#3b2416", ORANGE = "#e07b39";
// Order mirrors the visible catalog: one full course at 240 USD and the
// Daily Duas book at 10 EGP, each totalled in its own currency.
const COURSE = {title:"التجويد — المستوى الأول", titleEn:"Tajweed Level 1 (Foundations of Qur'an Recitation)", price:240, currency:"USD", emoji:"🎙️"};
const BOOK = {title:"الأدعية اليومية", titleEn:"Daily Duas", price:10, currency:"EGP", emoji:"🤲"};
const COUPONS: Record<string,number> = {LIGHT20:20, RAMADAN:30};

export default function Checkout(){
 const [method,setMethod]=useState("paypal");
 const [done,setDone]=useState(false);
 const [coupon,setCoupon]=useState("");
 const [applied,setApplied]=useState("");
 const [gift,setGift]=useState("");
 const [giftMsg,setGiftMsg]=useState("");
 const [orderNo]=useState(()=>"ALA-"+Math.floor(1000+Math.random()*9000));
 const methods:[string,string,string][]=[
  ["paypal","🅿️ PayPal","الدفع بالدولار الأمريكي بأمان عبر حساب PayPal أو بطاقتك."],
  ["bank","🏦 تحويل بنكي","سيصلك رقم الحساب البنكي بالبريد، وأرسل صورة التحويل لتفعيل الطلب."],
  ["card","💳 Visa / Mastercard","دفع فوري وآمن بالبطاقة البنكية، وتفعيل مباشر بعد نجاح العملية."],
  ["vodafone","📱 فودافون كاش","حوّل المبلغ إلى محفظة فودافون كاش الخاصة بالأكاديمية وأرسل لقطة الشاشة."],
  ["fawry","🧾 فوري","ادفع نقدًا أو بالبطاقة عبر أي منفذ فوري باستخدام كود الدفع الذي سيصلك."],
  ["orange","🍊 أورانج كاش","حوّل المبلغ إلى محفظة أورانج كاش الخاصة بالأكاديمية وأرسل لقطة الشاشة."],
 ];
 const discountPct=COUPONS[applied.toUpperCase()]||0;
 const usdDiscount=Math.round(COURSE.price*discountPct/100);
 const usdTotal=COURSE.price-usdDiscount;
 const egpTotal=BOOK.price;
 const applyCoupon=()=>{
   if(COUPONS[coupon.trim().toUpperCase()]) setApplied(coupon.trim());
   else {setApplied(""); alert("كوبون الخصم غير صالح — جرّب LIGHT20 لخصم 20%");}
 };
 if(done)return <div className="wrap" style={{padding:"60px 18px",maxWidth:660,textAlign:"center"}}>
  <div style={{fontSize:64}}>✅</div>
  <h1 style={{color:BROWN}}>تم استلام طلبك بنجاح</h1>
  <p className="mut" style={{lineHeight:1.95}}>
   رقم الطلب: <b style={{color:BROWN}}>{orderNo}</b><br/>
   الإجمالي: <b style={{color:BROWN}}>{usdTotal} USD</b> + <b style={{color:BROWN}}>{egpTotal} EGP</b>
   {" "}عبر {methods.find(m=>m[0]===method)?.[1]}.<br/>
   وصل إشعار الطلب إلى إدارة الأكاديمية على {ADMIN_EMAIL}،
   وسنفعّل الدورة والكتاب في حسابك فور تأكيد الدفع.</p>
  <div className="row" style={{justifyContent:"center",marginTop:18}}>
   <Link href="/courses" className="btn amber">تصفح المزيد من الدورات</Link>
   <Link href="/login" className="btn ghost">تسجيل الدخول لحسابك</Link>
  </div></div>;
 return <>
 <section className="hero" style={{padding:"42px 0 36px"}}><div className="wrap">
  <span className="badge amber">🧾 إتمام الشراء · Checkout</span>
  <h1 style={{fontSize:"clamp(26px,4vw,38px)",margin:"10px 0 6px"}}>إتمام الشراء</h1>
  <p style={{margin:0}}>راجع طلبك وبيانات الفوترة وطريقة الدفع — الأسعار موضحة بعملتها: الدورات بالدولار الأمريكي USD والكتب بالجنيه المصري EGP.</p>
 </div></section>

 <div className="wrap" style={{padding:"32px 18px 56px"}}>
 <form onSubmit={e=>{e.preventDefault();
   notifyAdmin("payment","طلب دفع جديد",
     `رقم الطلب: ${orderNo}\nالدورة: ${COURSE.titleEn} — ${COURSE.price} USD\nالكتاب: ${BOOK.titleEn} — ${BOOK.price} EGP\n`+
     `كوبون: ${applied||"بدون"} (خصم ${usdDiscount} USD)\nبطاقة هدية: ${gift||"بدون"}\n`+
     `طريقة الدفع: ${method}\nالإجمالي: ${usdTotal} USD + ${egpTotal} EGP`, ADMIN_EMAIL);
   setDone(true);}}
  style={{display:"flex",gap:22,alignItems:"flex-start",flexWrap:"wrap"}}>
  <div className="card" style={{flex:"2 1 520px",minWidth:280}}>
   <h3 style={{color:BROWN,marginTop:0}}>بيانات الفوترة</h3>
   <div className="grid g2">
    <span><label>الاسم الكامل</label><input required placeholder="اسمك الكريم"/></span>
    <span><label>البريد الإلكتروني</label><input required type="email" placeholder="you@email.com"/></span>
    <span><label>الهاتف / واتساب</label><input required type="tel" placeholder="+20 100 000 0000"/></span>
    <span><label>الدولة</label><input required placeholder="مصر"/></span>
    <span><label>المدينة</label><input placeholder="القاهرة"/></span>
    <span><label>العنوان</label><input placeholder="الشارع ورقم المبنى"/></span>
    <span><label>الرمز البريدي</label><input placeholder="11511"/></span>
    <span><label>ملاحظات الطلب</label><input placeholder="أي ملاحظات إضافية (اختياري)"/></span>
   </div>

   <h3 style={{color:BROWN,marginTop:26}}>طريقة الدفع</h3>
   {methods.map(([k,l,hint])=>
    <label key={k} style={{fontWeight:700,border:`1.5px solid ${method===k?ORANGE:"#eadfc8"}`,
      background:method===k?"#faf3e7":"transparent",borderRadius:12,padding:"12px 14px",margin:"8px 0",cursor:"pointer"}}>
     <input type="radio" name="pay" checked={method===k} onChange={()=>setMethod(k)} style={{width:"auto"}}/> {l}
     {method===k&&<span className="mut" style={{display:"block",fontWeight:500,marginTop:6,lineHeight:1.85}}>{hint}</span>}
    </label>)}
   <label style={{fontWeight:500,lineHeight:1.9,marginTop:14}}>
    <input type="checkbox" required style={{width:"auto"}}/> أوافق على الشروط والأحكام وسياسة الاسترداد وإعادة الجدولة</label>
  </div>

  <aside className="card" style={{flex:"1 1 330px",maxWidth:410,minWidth:280,position:"sticky",top:90}}>
   <h3 style={{color:BROWN,marginTop:0}}>ملخص الطلب</h3>
   <div className="row between" style={{alignItems:"flex-start",padding:"8px 0",borderBottom:"1px dashed #eadfc8"}}>
    <span>{COURSE.emoji} <b style={{color:BROWN}}>{COURSE.title}</b><br/>
     <span className="mut" style={{fontSize:13}}>{COURSE.titleEn}</span></span>
    <b style={{color:BROWN}}>{COURSE.price} USD</b>
   </div>
   <div className="row between" style={{alignItems:"flex-start",padding:"8px 0",borderBottom:"1px dashed #eadfc8"}}>
    <span>{BOOK.emoji} <b style={{color:BROWN}}>{BOOK.title}</b><br/>
     <span className="mut" style={{fontSize:13}}>{BOOK.titleEn}</span></span>
    <b style={{color:BROWN}}>{BOOK.price} EGP</b>
   </div>

   <label>كوبون الخصم</label>
   <div className="row" style={{gap:8}}>
    <input className="grow" value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="LIGHT20"/>
    <button type="button" className="btn ghost small" style={{padding:"10px 16px"}} onClick={applyCoupon}>تطبيق</button>
   </div>
   <p className="mut" style={{fontSize:13}}>جرّب كود <b>LIGHT20</b> لخصم 20% على الدورة.</p>

   <label>بطاقة هدية</label>
   <div className="row" style={{gap:8}}>
    <input className="grow" value={gift} onChange={e=>setGift(e.target.value)} placeholder="كود بطاقة الهدية"/>
    <button type="button" className="btn ghost small" style={{padding:"10px 16px"}}
     onClick={()=>setGiftMsg(gift.trim()
       ?"سيتم التحقق من بطاقة الهدية وخصم قيمتها عند تأكيد الطلب من الإدارة."
       :"أدخل كود بطاقة الهدية أولًا.")}>تطبيق</button>
   </div>
   {giftMsg&&<p className="mut" style={{fontSize:13,lineHeight:1.8}}>{giftMsg}</p>}

   <hr style={{borderColor:"#eadfc8",margin:"18px 0 8px"}}/>
   <p className="row between" style={{margin:"6px 0"}}><span>المجموع الفرعي (USD)</span><b>{COURSE.price} USD</b></p>
   {usdDiscount>0&&<p className="row between" style={{margin:"6px 0",color:ORANGE}}>
    <span>خصم الكوبون {applied.toUpperCase()} ({discountPct}%)</span><b>-{usdDiscount} USD</b></p>}
   <p className="row between" style={{margin:"6px 0"}}><span>المجموع الفرعي (EGP)</span><b>{BOOK.price} EGP</b></p>
   <p className="row between" style={{fontSize:19,margin:"12px 0"}}>
    <span>الإجمالي المستحق</span>
    <span className="price" style={{color:BROWN}}>{usdTotal} USD + {egpTotal} EGP</span></p>
   <button className="btn amber" style={{width:"100%",justifyContent:"center",fontSize:16,padding:"13px 18px"}}>
    تأكيد الطلب والدفع</button>
   <p className="mut" style={{fontSize:13,lineHeight:1.9,marginBottom:0}}>
    🔒 دفع آمن — تُفعَّل الدورة والكتاب في حسابك فور تأكيد الدفع.
    الدورات بالدولار الأمريكي USD، والكتب بالجنيه المصري EGP،
    وباقات الحصص المباشرة من 6 USD للساعة.</p>
  </aside>
 </form>
 </div>
 </>;
}

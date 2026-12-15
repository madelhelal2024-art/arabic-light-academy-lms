"use client";
import { useState } from "react";
import { notifyAdmin } from "@/lib/email";
export default function Checkout(){
 const [method,setMethod]=useState("paypal"); const [done,setDone]=useState(false); const [coupon,setCoupon]=useState("");
 const methods=[["paypal","🅿️ PayPal"],["bank","🏦 تحويل بنكي"],["card","💳 Visa / Mastercard"],["vodafone","📱 فودافون كاش"],["fawry","🧾 فوري"],["orange","🍊 أورانج كاش"]];
 const total=coupon.toUpperCase()==="LIGHT20"?399:499;
 if(done)return <div className="wrap" style={{padding:60,maxWidth:640,textAlign:"center"}}>
  <div style={{fontSize:64}}>✅</div><h1>تم استلام طلبك</h1>
  <p className="mut" style={{lineHeight:1.9}}>وصل إشعار الطلب إلى إدارة الأكاديمية على arabiclightacademy@gmail.com،
  وسنفعّل اشتراكك فور تأكيد الدفع. رقم الطلب: ALA-{Math.floor(1000+Math.random()*9000)}</p></div>;
 return <div className="wrap" style={{padding:"36px 18px"}}>
 <h1>🧾 إتمام الشراء</h1>
 <form onSubmit={e=>{e.preventDefault();
   notifyAdmin("payment","طلب دفع جديد",`طريقة الدفع: ${method} — الإجمالي ${total} ج.م — كوبون: ${coupon||"بدون"}`);
   setDone(true);}}
  style={{display:"grid",gridTemplateColumns:"1fr 360px",gap:22,alignItems:"start"}}>
  <div className="card"><h3>بيانات الفوترة</h3>
   <div className="grid g2">
    <span><label>الاسم الكامل</label><input required/></span>
    <span><label>البريد الإلكتروني</label><input required type="email"/></span>
    <span><label>الهاتف / واتساب</label><input required/></span>
    <span><label>الدولة</label><input required/></span>
    <span><label>المدينة</label><input/></span>
    <span><label>العنوان</label><input/></span>
    <span><label>الرمز البريدي</label><input/></span>
    <span><label>ملاحظات الطلب</label><input/></span>
   </div>
   <h3 style={{marginTop:22}}>طريقة الدفع</h3>
   {methods.map(([k,l])=><label key={k} style={{fontWeight:600,border:"1.5px solid var(--line)",borderRadius:12,padding:"12px 14px",margin:"8px 0",cursor:"pointer"}}>
    <input type="radio" name="pay" checked={method===k} onChange={()=>setMethod(k)} style={{width:"auto"}}/> {l}</label>)}
   {method==="bank"&&<p className="mut">سيصلك رقم الحساب البنكي بالبريد، وأرسل صورة التحويل لتفعيل الاشتراك.</p>}
   {method==="paypal"&&<p className="mut">ستُحوّل إلى PayPal لإتمام الدفع بالدولار بأمان.</p>}
   <label style={{fontWeight:500}}><input type="checkbox" required style={{width:"auto"}}/> أوافق على الشروط والأحكام وسياسة الاسترداد</label>
  </div>
  <aside className="card"><h3>ملخص الطلب</h3>
   <p>📖 العربية القرآنية من الصفر <b style={{float:"left"}}>499 ج.م</b></p>
   <label>كوبون الخصم</label>
   <div className="row"><input className="grow" value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="LIGHT20"/>
   <span className="badge">جرّب LIGHT20</span></div>
   <hr style={{borderColor:"var(--line)"}}/>
   <p>المجموع الفرعي <b style={{float:"left"}}>499 ج.م</b></p>
   {total<499&&<p>خصم الكوبون <b style={{float:"left",color:"var(--teal)"}}>-100 ج.م</b></p>}
   <p style={{fontSize:19}}>الإجمالي <b className="price" style={{float:"left"}}>{total} ج.م</b></p>
   <button className="btn amber" style={{width:"100%",justifyContent:"center"}}>تأكيد الطلب والدفع</button>
   <p className="mut" style={{fontSize:13}}>الأسعار بالجنيه المصري للدورات المسجلة، وباقات الحصص المباشرة بالدولار/ساعة.</p>
  </aside>
 </form></div>;
}

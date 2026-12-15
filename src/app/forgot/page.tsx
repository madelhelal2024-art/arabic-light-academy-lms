"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

const BROWN = "#3b2416", ORANGE = "#e07b39";

function LogoMark(){
 return <svg viewBox="0 0 96 72" width="84" height="63" role="img" aria-label="شعار أكاديمية النور العربية">
  <path d="M48 14 C38 6 22 4 10 8 V58 C22 54 38 56 48 64 C58 56 74 54 86 58 V8 C74 4 58 6 48 14Z" fill="#fff" stroke={BROWN} strokeWidth="4" strokeLinejoin="round"/>
  <path d="M48 14 V64" stroke={BROWN} strokeWidth="4"/>
  <path d="M18 20 C27 17 37 18 43 22 M18 32 C27 29 37 30 43 34 M18 44 C27 41 37 42 43 46" stroke="#d9c29a" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
  <text x="66" y="44" textAnchor="middle" fontSize="21" fontWeight="900" fill={ORANGE} fontFamily="inherit">AL</text>
 </svg>;
}

export default function Forgot(){
 const [email,setEmail]=useState(""); const [done,setDone]=useState(false);
 const submit=async(e:any)=>{e.preventDefault();
  if(supabase) await supabase.auth.resetPasswordForEmail(email);
  setDone(true);};
 return <div className="wrap" style={{padding:"44px 18px 60px",maxWidth:540}}>
 <div className="card" style={{padding:"34px 30px",textAlign:"center",borderTop:`5px solid ${ORANGE}`}}>
  <LogoMark/>
  <div style={{fontWeight:900,color:BROWN,fontSize:19}}>أكاديمية النور العربية</div>
  <div className="mut" style={{fontSize:13,fontWeight:700}}>Arabic Light Academy</div>
  <h1 style={{color:BROWN,marginBottom:2}}>استعادة كلمة المرور</h1>
  {done
   ? <>
      <div style={{fontSize:48,margin:"10px 0"}}>✉️</div>
      <p style={{lineHeight:1.95}}>إذا كان البريد <b dir="ltr">{email}</b> مسجلًا لدينا،
       ستصلك رسالة تحتوي على رابط لإعادة تعيين كلمة المرور. تحقق أيضًا من مجلد الرسائل غير المرغوبة.</p>
      <Link className="btn amber" href="/login" style={{fontSize:16,padding:"12px 28px"}}>عودة لتسجيل الدخول</Link>
     </>
   : <>
      <p className="mut" style={{marginTop:0,lineHeight:1.9}}>
       أدخل بريدك الإلكتروني المسجل وسنرسل لك رابطًا لإعادة تعيين كلمة المرور.</p>
      <form onSubmit={submit} style={{textAlign:"right"}}>
       <label>البريد الإلكتروني</label>
       <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"/>
       <button className="btn amber" style={{width:"100%",justifyContent:"center",marginTop:16,fontSize:16,padding:"12px 18px"}}>
        إرسال رابط الاستعادة</button>
       <p className="mut" style={{textAlign:"center"}}>
        تذكّرت كلمة المرور؟ <Link href="/login" style={{color:ORANGE,fontWeight:800}}>سجّل الدخول</Link>
        {" · "}ليس لديك حساب؟ <Link href="/register" style={{color:ORANGE,fontWeight:800}}>أنشئ حسابًا</Link></p>
      </form>
     </>}
  <div className="row" style={{justifyContent:"center",gap:8,marginTop:16}}>
   <span className="badge">👥 +12,000 متعلم</span>
   <span className="badge">🏆 شهادات إتمام</span>
   <span className="badge">⭐ تقييم 4.9</span>
  </div>
 </div></div>;
}

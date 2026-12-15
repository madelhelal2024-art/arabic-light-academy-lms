"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
export default function Forgot(){
 const [email,setEmail]=useState(""); const [done,setDone]=useState(false);
 const submit=async(e:any)=>{e.preventDefault();
  if(supabase) await supabase.auth.resetPasswordForEmail(email);
  setDone(true);};
 return <div className="wrap" style={{padding:"44px 18px",maxWidth:520}}>
 <div className="card" style={{padding:30,textAlign:"center"}}>
  <div style={{fontSize:52}}>🔑</div><h1>استعادة كلمة المرور</h1>
  {done?<><p style={{lineHeight:1.9}}>إذا كان البريد مسجلًا لدينا، ستصلك رسالة لإعادة تعيين كلمة المرور.</p>
   <Link className="btn" href="/login">عودة لتسجيل الدخول</Link></>
  :<form onSubmit={submit} style={{textAlign:"right"}}>
   <label>البريد الإلكتروني</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"/>
   <button className="btn" style={{width:"100%",justifyContent:"center",marginTop:16}}>إرسال رابط الاستعادة</button>
   <p className="mut" style={{textAlign:"center"}}><Link href="/login" style={{color:"var(--teal)",fontWeight:700}}>تذكّرت كلمة المرور؟ سجّل الدخول</Link></p>
  </form>}
 </div></div>;
}

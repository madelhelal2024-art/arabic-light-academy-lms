"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
export default function Login(){
 const {loginDemo,loginEmail,supabaseEnabled}=useStore(); const router=useRouter();
 const [email,setEmail]=useState(""); const [pw,setPw]=useState(""); const [err,setErr]=useState("");
 const go=(role:string)=>{loginDemo(role);router.push(`/dashboard/${role}`);};
 const submit=async(e:any)=>{e.preventDefault();const r=await loginEmail(email,pw);
  if(r){setErr(r);return;} const role=email.startsWith("admin")?"admin":email.startsWith("instructor")?"instructor":"student";
  router.push(`/dashboard/${role}`);};
 return <div className="wrap" style={{padding:"44px 18px",maxWidth:520}}>
 <div className="card" style={{padding:30}}>
  <div style={{textAlign:"center",fontSize:52}}>🌙</div><h1 style={{textAlign:"center"}}>تسجيل الدخول</h1>
  <p className="mut" style={{textAlign:"center"}}>مرحبًا بعودتك إلى أكاديمية أرابيك لايت</p>
  <form onSubmit={submit}>
   <label>البريد الإلكتروني</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"/>
   <label>كلمة المرور</label><input type="password" required value={pw} onChange={e=>setPw(e.target.value)} placeholder="••••••••"/>
   {err&&<p style={{color:"#dc2626"}}>{err}</p>}
   <div className="row between" style={{margin:"12px 0"}}><label style={{margin:0}}><input type="checkbox" style={{width:"auto"}}/> تذكّرني</label>
   <Link href="/forgot" style={{color:"var(--teal)",fontWeight:700}}>نسيت كلمة المرور؟</Link></div>
   <button className="btn" style={{width:"100%",justifyContent:"center"}}>دخول</button>
  </form>
  <p className="mut" style={{textAlign:"center"}}>ليس لديك حساب؟ <Link href="/register" style={{color:"var(--teal)",fontWeight:800}}>أنشئ حسابًا</Link></p>
  <button className="btn ghost" style={{width:"100%",justifyContent:"center"}} onClick={()=>alert("تسجيل Google يُفعّل من إعدادات Supabase Auth")}>🔵 الدخول بحساب Google</button>
  <hr style={{borderColor:"var(--line)"}}/>
  <h3 style={{textAlign:"center"}}>🧪 دخول تجريبي فوري {supabaseEnabled?"":"(وضع Demo)"}</h3>
  <p className="mut" style={{textAlign:"center",fontSize:13}}>جرّب المنصة بكل الأدوار دون تسجيل</p>
  <div className="grid" style={{gap:10}}>
   <button className="btn" onClick={()=>go("admin")}>🛡️ لوحة المدير — Admin</button>
   <button className="btn amber" onClick={()=>go("instructor")}>🧑‍🏫 لوحة المحاضر — Instructor</button>
   <button className="btn ghost" onClick={()=>go("student")}>🎓 لوحة الطالب — Student</button>
  </div>
 </div></div>;
}

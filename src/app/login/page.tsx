"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

const BROWN = "#3b2416", ORANGE = "#e07b39";

function LogoMark(){
 return <svg viewBox="0 0 96 72" width="84" height="63" role="img" aria-label="شعار أكاديمية النور العربية">
  <path d="M48 14 C38 6 22 4 10 8 V58 C22 54 38 56 48 64 C58 56 74 54 86 58 V8 C74 4 58 6 48 14Z" fill="#fff" stroke={BROWN} strokeWidth="4" strokeLinejoin="round"/>
  <path d="M48 14 V64" stroke={BROWN} strokeWidth="4"/>
  <path d="M18 20 C27 17 37 18 43 22 M18 32 C27 29 37 30 43 34 M18 44 C27 41 37 42 43 46" stroke="#d9c29a" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
  <text x="66" y="44" textAnchor="middle" fontSize="21" fontWeight="900" fill={ORANGE} fontFamily="inherit">AL</text>
 </svg>;
}
function TrustBadges(){
 return <div className="row" style={{justifyContent:"center",gap:8,marginTop:18}}>
  <span className="badge">👥 +12,000 متعلم</span>
  <span className="badge">🏆 شهادات إتمام</span>
  <span className="badge">⭐ تقييم 4.9</span>
  <span className="badge">🎥 حصص مباشرة</span>
 </div>;
}

export default function Login(){
 const {loginDemo,loginEmail,supabaseEnabled}=useStore(); const router=useRouter();
 const [email,setEmail]=useState(""); const [pw,setPw]=useState(""); const [err,setErr]=useState("");
 const [show,setShow]=useState(false); const [remember,setRemember]=useState(true);
 const go=(role:string)=>{loginDemo(role);router.push(`/dashboard/${role}`);};
 const submit=async(e:any)=>{e.preventDefault();const r=await loginEmail(email,pw);
  if(r){setErr(r);return;}
  const role=email.startsWith("admin")?"admin":email.startsWith("instructor")?"instructor":"student";
  router.push(`/dashboard/${role}`);};
 return <div className="wrap" style={{padding:"44px 18px 60px",maxWidth:540}}>
 <div className="card" style={{padding:"34px 30px",borderTop:`5px solid ${ORANGE}`}}>
  <div style={{textAlign:"center"}}>
   <LogoMark/>
   <div style={{fontWeight:900,color:BROWN,fontSize:19}}>أكاديمية النور العربية</div>
   <div className="mut" style={{fontSize:13,fontWeight:700}}>Arabic Light Academy</div>
  </div>
  <h1 style={{textAlign:"center",color:BROWN,marginBottom:2}}>تسجيل الدخول</h1>
  <p className="mut" style={{textAlign:"center",marginTop:0}}>مرحبًا بعودتك — تابع دروسك وحصصك المباشرة من حيث توقفت</p>
  <form onSubmit={submit}>
   <label>البريد الإلكتروني</label>
   <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"/>
   <label>كلمة المرور</label>
   <div className="row" style={{gap:8}}>
    <input className="grow" type={show?"text":"password"} required value={pw}
     onChange={e=>setPw(e.target.value)} placeholder="••••••••"/>
    <button type="button" className="btn ghost small" style={{padding:"10px 14px"}}
     onClick={()=>setShow(!show)} aria-label={show?"إخفاء كلمة المرور":"إظهار كلمة المرور"}>
     {show?"🙈 إخفاء":"👁️ إظهار"}</button>
   </div>
   {err&&<p style={{color:"#dc2626"}}>{err}</p>}
   <div className="row between" style={{margin:"14px 0"}}>
    <label style={{margin:0,fontWeight:600}}>
     <input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} style={{width:"auto"}}/> تذكّرني</label>
    <Link href="/forgot" style={{color:ORANGE,fontWeight:800}}>نسيت كلمة المرور؟</Link>
   </div>
   <button className="btn amber" style={{width:"100%",justifyContent:"center",fontSize:16,padding:"12px 18px"}}>تسجيل الدخول</button>
  </form>
  <div className="row" style={{margin:"18px 0 12px",gap:12}}>
   <hr className="grow" style={{borderColor:"#eadfc8"}}/><span className="mut" style={{fontSize:13}}>أو</span>
   <hr className="grow" style={{borderColor:"#eadfc8"}}/>
  </div>
  <button className="btn ghost" style={{width:"100%",justifyContent:"center"}}
   onClick={()=>alert("تسجيل Google يُفعّل من إعدادات Supabase Auth")}>
   <span style={{fontWeight:900,color:"#4285f4"}}>G</span> الدخول بحساب Google</button>
  <p className="mut" style={{textAlign:"center"}}>ليس لديك حساب؟{" "}
   <Link href="/register" style={{color:ORANGE,fontWeight:800}}>أنشئ حسابًا مجانًا واحجز درسًا تجريبيًا</Link></p>
  <hr style={{borderColor:"#eadfc8"}}/>
  <h3 style={{textAlign:"center",color:BROWN}}>🧪 دخول تجريبي فوري {supabaseEnabled?"":"(وضع Demo)"}</h3>
  <p className="mut" style={{textAlign:"center",fontSize:13}}>جرّب المنصة بكل الأدوار دون تسجيل</p>
  <div className="grid" style={{gap:10}}>
   <button className="btn" onClick={()=>go("admin")}>🛡️ لوحة المدير — Admin</button>
   <button className="btn amber" onClick={()=>go("instructor")}>🧑‍🏫 لوحة المحاضر — Instructor</button>
   <button className="btn ghost" onClick={()=>go("student")}>🎓 لوحة الطالب — Student</button>
  </div>
  <TrustBadges/>
 </div></div>;
}

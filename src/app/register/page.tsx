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
  <span className="badge">🎁 درس تجريبي مجاني</span>
  <span className="badge">⭐ تقييم 4.9</span>
 </div>;
}

export default function Register(){
 const {register}=useStore(); const router=useRouter();
 const [f,setF]=useState({name:"",email:"",phone:"",pw:"",pw2:"",role:"student"});
 const [err,setErr]=useState(""); const [show,setShow]=useState(false);
 const submit=async(e:any)=>{e.preventDefault();
  if(f.pw!==f.pw2){setErr("كلمتا المرور غير متطابقتين، تحقق منهما وحاول مرة أخرى.");return;}
  const r=await register(f.name,f.email,f.pw,f.role);
  if(r){setErr(r);return;} router.push(`/dashboard/${f.role}`);};
 return <div className="wrap" style={{padding:"44px 18px 60px",maxWidth:540}}>
 <div className="card" style={{padding:"34px 30px",borderTop:`5px solid ${ORANGE}`}}>
  <div style={{textAlign:"center"}}>
   <LogoMark/>
   <div style={{fontWeight:900,color:BROWN,fontSize:19}}>أكاديمية النور العربية</div>
   <div className="mut" style={{fontSize:13,fontWeight:700}}>Arabic Light Academy</div>
  </div>
  <h1 style={{textAlign:"center",color:BROWN,marginBottom:2}}>إنشاء حساب جديد</h1>
  <p className="mut" style={{textAlign:"center",marginTop:0}}>
   ابدأ رحلتك مع العربية والقرآن والتجويد — واحجز درسك التجريبي المجاني</p>
  <form onSubmit={submit}>
   <label>الاسم الكامل</label>
   <input required value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="اسمك الكريم"/>
   <label>البريد الإلكتروني</label>
   <input required type="email" value={f.email} onChange={e=>setF({...f,email:e.target.value})} placeholder="you@email.com"/>
   <label>رقم الهاتف / واتساب</label>
   <input required type="tel" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="+20 100 000 0000"/>
   <label>كلمة المرور</label>
   <div className="row" style={{gap:8}}>
    <input className="grow" required type={show?"text":"password"} minLength={6} value={f.pw}
     onChange={e=>setF({...f,pw:e.target.value})} placeholder="6 أحرف على الأقل"/>
    <button type="button" className="btn ghost small" style={{padding:"10px 14px"}}
     onClick={()=>setShow(!show)} aria-label={show?"إخفاء كلمة المرور":"إظهار كلمة المرور"}>
     {show?"🙈 إخفاء":"👁️ إظهار"}</button>
   </div>
   <label>تأكيد كلمة المرور</label>
   <input required type={show?"text":"password"} minLength={6} value={f.pw2}
    onChange={e=>setF({...f,pw2:e.target.value})} placeholder="أعد كتابة كلمة المرور"/>
   <label>نوع الحساب</label>
   <select value={f.role} onChange={e=>setF({...f,role:e.target.value})}>
    <option value="student">🎓 طالب</option>
    <option value="instructor">🧑‍🏫 محاضر</option>
   </select>
   {err&&<p style={{color:"#dc2626"}}>{err}</p>}
   <label style={{fontWeight:500,lineHeight:1.9}}>
    <input type="checkbox" required style={{width:"auto"}}/> أوافق على الشروط والأحكام وسياسة الخصوصية</label>
   <button className="btn amber" style={{width:"100%",justifyContent:"center",marginTop:14,fontSize:16,padding:"12px 18px"}}>
    إنشاء الحساب وحجز الدرس التجريبي</button>
  </form>
  <div className="row" style={{margin:"18px 0 12px",gap:12}}>
   <hr className="grow" style={{borderColor:"#eadfc8"}}/><span className="mut" style={{fontSize:13}}>أو</span>
   <hr className="grow" style={{borderColor:"#eadfc8"}}/>
  </div>
  <button className="btn ghost" style={{width:"100%",justifyContent:"center"}}
   onClick={()=>alert("تسجيل Google يُفعّل من إعدادات Supabase Auth")}>
   <span style={{fontWeight:900,color:"#4285f4"}}>G</span> إنشاء حساب بحساب Google</button>
  <p className="mut" style={{textAlign:"center"}}>لديك حساب بالفعل؟{" "}
   <Link href="/login" style={{color:ORANGE,fontWeight:800}}>سجّل الدخول</Link></p>
  <TrustBadges/>
 </div></div>;
}

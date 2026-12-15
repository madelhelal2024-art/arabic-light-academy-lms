"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
export default function Register(){
 const {register}=useStore(); const router=useRouter();
 const [f,setF]=useState({name:"",email:"",pw:"",role:"student"}); const [err,setErr]=useState("");
 const submit=async(e:any)=>{e.preventDefault();const r=await register(f.name,f.email,f.pw,f.role);
  if(r){setErr(r);return;} router.push(`/dashboard/${f.role}`);};
 return <div className="wrap" style={{padding:"44px 18px",maxWidth:520}}>
 <div className="card" style={{padding:30}}>
  <div style={{textAlign:"center",fontSize:52}}>✨</div><h1 style={{textAlign:"center"}}>إنشاء حساب جديد</h1>
  <p className="mut" style={{textAlign:"center"}}>ابدأ رحلتك مع العربية والقرآن</p>
  <form onSubmit={submit}>
   <label>الاسم الكامل</label><input required value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="اسمك الكريم"/>
   <label>البريد الإلكتروني</label><input required type="email" value={f.email} onChange={e=>setF({...f,email:e.target.value})} placeholder="you@email.com"/>
   <label>كلمة المرور</label><input required type="password" minLength={6} value={f.pw} onChange={e=>setF({...f,pw:e.target.value})} placeholder="6 أحرف على الأقل"/>
   <label>رقم الهاتف / واتساب</label><input placeholder="+20…"/>
   <label>تأكيد كلمة المرور</label><input required type="password"/>
   <label>نوع الحساب</label><select value={f.role} onChange={e=>setF({...f,role:e.target.value})}>
    <option value="student">🎓 طالب</option><option value="instructor">🧑‍🏫 محاضر</option></select>
   {err&&<p style={{color:"#dc2626"}}>{err}</p>}
   <label style={{fontWeight:500}}><input type="checkbox" required style={{width:"auto"}}/> أوافق على الشروط والأحكام</label>
   <button className="btn amber" style={{width:"100%",justifyContent:"center",marginTop:16}}>إنشاء الحساب</button>
  </form>
  <p className="mut" style={{textAlign:"center"}}>لديك حساب؟ <Link href="/login" style={{color:"var(--teal)",fontWeight:800}}>سجّل الدخول</Link></p>
 </div></div>;
}

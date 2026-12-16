"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { seedCourses, seedUsers, seedQuiz, demoUsers } from "./seed";
import { supabase, supabaseEnabled } from "./supabase";
import { notifyAdmin, ADMIN_EMAIL } from "./email";

const Ctx = createContext<any>(null);
const initial = () => ({
  user: null, courses: seedCourses, users: seedUsers,
  enrollments: ["c1","c2","c4"], progress: {} as Record<string,boolean>,
  wishlist: [] as string[], coupons: [{id:"cp1",code:"LIGHT20",discount:20,uses:143,active:true},{id:"cp2",code:"RAMADAN",discount:30,uses:512,active:true}],
  quizResults: [] as any[], announcements: [{id:"a1",title:"خصم 20% بكود LIGHT20",body:"على كل الدورات حتى نهاية الشهر."}],
  payments: [
    {id:"pay1",user:"مريم خالد",item:"العربية القرآنية من الصفر",amount:499,method:"بطاقة",status:"مكتمل",date:"2026-12-10"},
    {id:"pay2",user:"يوسف أحمد",item:"الخطة السنوية",amount:2399,method:"تحويل يدوي",status:"بانتظار التأكيد",date:"2026-12-14"},
    {id:"pay3",user:"حسن علي",item:"أحكام التجويد كاملة",amount:649,method:"محفظة",status:"مكتمل",date:"2026-12-12"},
  ],
  messages: [{id:"m1",from:"د. سارة الأحمدي",text:"أحسنت في حلقة التلاوة الأخيرة، ركّز على مخارج الحروف الحلقية.",read:false}],
  assignments: [{id:"as1",title:"إعراب آيات من سورة الفاتحة",course:"العربية القرآنية من الصفر",due:"2026-12-20",points:20,status:"نشط"}],
  submissions: [] as any[], certificates: [{id:"cert1",course:"حفظ جزء عمّ بالتجويد",date:"2026-11-28",code:"ALA-2026-001"}],
  settings: {siteName:"Arabic Light Academy",tagline:"تعلّم العربية والقرآن بنور",primary:"#0f766e",accent:"#f59e0b",currency:"ج.م",notificationEmail:ADMIN_EMAIL},
  dark:false,
});
export function StoreProvider({children}:{children:React.ReactNode}){
  const [state,setState]=useState<any>(initial);
  const [ready,setReady]=useState(false);
  useEffect(()=>{ try{ const s=localStorage.getItem("ala-v3"); if(s){ const p=JSON.parse(s); const base=initial(); const courses=(p.courses||base.courses).map((c:any)=>{ const seed=base.courses.find((x:any)=>x.id===c.id); return seed?{...c,status:seed.status,img:seed.img,titleEn:seed.titleEn,durationLabel:seed.durationLabel,lessonsCount:seed.lessonsCount}:c; }); setState({...base,...p,courses,user:supabase?null:p.user}); } }catch{} setReady(true); },[]);
  useEffect(()=>{ if(ready) try{ localStorage.setItem("ala-v3",JSON.stringify(supabase?{...state,user:null}:state)); }catch{} },[state,ready]);
  useEffect(()=>{ document.documentElement.dataset.theme = state.dark?"dark":"light"; },[state.dark]);
  const update=(fn:(s:any)=>any)=>setState((s:any)=>fn({...s}));
  useEffect(()=>{
    if(!supabase)return;
    let generation=0;
    const {data}=supabase.auth.onAuthStateChange((_event,session)=>{
      const request=++generation;
      if(!session){update(s=>({...s,user:null}));return}
      setTimeout(async()=>{
        if(request!==generation)return;
        const {data:profile}=await supabase.from("profiles").select("id,full_name,email,role,status").eq("id",session.user.id).single();
        if(request!==generation)return;
        const user=profile?.status==="active"?{id:profile.id,name:profile.full_name||profile.email,email:profile.email,role:profile.role,emoji:"🎓"}:null;
        update(s=>({...s,user}));
      },0);
    });
    return ()=>{generation++;data.subscription.unsubscribe()};
  },[]);
  const api={
    state, ready, supabaseEnabled,
    loginDemo:(role:string)=>!supabase&&update(s=>({...s,user:(demoUsers as any)[role]})),
    loginEmail: async (email:string,password:string)=>{
      if(supabase){ const {data,error}=await supabase.auth.signInWithPassword({email,password}); if(error) return error.message;
        const {data:prof}=await supabase.from("profiles").select("*").eq("id",data.user.id).single();
        if(prof?.status!=="active"){await supabase.auth.signOut({scope:"local"});return "الحساب غير متاح"}
        update(s=>({...s,user:{id:data.user.id,name:prof?.full_name||email,email,role:prof?.role||"student",emoji:"🎓"}})); return null; }
      const role=email.startsWith("admin")?"admin":email.startsWith("instructor")?"instructor":"student";
      update(s=>({...s,user:{...(demoUsers as any)[role],email}})); return null;
    },
    register: async (name:string,email:string,password:string,role:string)=>{
      if(supabase){ const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name}}}); if(error) return error.message; return null; }
      notifyAdmin(role==="instructor"?"instructor_application":"registration",role==="instructor"?"طلب انضمام محاضر جديد":"تسجيل طالب جديد",`${name} — ${email} (${role})`,state.settings.notificationEmail);update(s=>({...s,user:{id:"u"+Date.now(),name,email,role,emoji:"🎓"},users:[...s.users,{id:"u"+Date.now(),name,email,role,emoji:"🎓",status:"نشط"}]})); return null;
    },
    logout: async ()=>{ if(supabase) await supabase.auth.signOut(); update(s=>({...s,user:null})); },
    toggleDark:()=>update(s=>({...s,dark:!s.dark})),
    enroll:(id:string)=>{const c=state.courses.find((x:any)=>x.id===id);notifyAdmin("enrollment","تسجيل جديد في دورة",`${state.user?.name||"طالب"} سجّل في: ${c?.title||id}`,state.settings.notificationEmail);update(s=>({...s,enrollments:[...new Set([...s.enrollments,id])]}));},
    toggleWish:(id:string)=>update(s=>({...s,wishlist:s.wishlist.includes(id)?s.wishlist.filter((w:string)=>w!==id):[...s.wishlist,id]})),
    toggleLesson:(id:string)=>update(s=>({...s,progress:{...s.progress,[id]:!s.progress[id]}})),
    addCourse:(c:any)=>update(s=>({...s,courses:[c,...s.courses]})),
    updateCourse:(id:string,patch:any)=>update(s=>({...s,courses:s.courses.map((c:any)=>c.id===id?{...c,...patch}:c)})),
    deleteCourse:(id:string)=>update(s=>({...s,courses:s.courses.filter((c:any)=>c.id!==id)})),
    addCoupon:(code:string,discount:number)=>update(s=>({...s,coupons:[{id:"cp"+Date.now(),code,discount,uses:0,active:true},...s.coupons]})),
    addAnnouncement:(title:string,body:string)=>update(s=>({...s,announcements:[{id:"a"+Date.now(),title,body},...s.announcements]})),
    saveQuizResult:(r:any)=>update(s=>({...s,quizResults:[r,...s.quizResults]})),
    submitAssignment:(text:string)=>update(s=>({...s,submissions:[{id:"sub"+Date.now(),text,date:new Date().toISOString().slice(0,10),status:"بانتظار المراجعة"},...s.submissions]})),
    setUserStatus:(id:string,status:string)=>update(s=>({...s,users:s.users.map((u:any)=>u.id===id?{...u,status}:u)})),
    confirmPayment:(id:string)=>update(s=>({...s,payments:s.payments.map((p:any)=>p.id===id?{...p,status:"مكتمل"}:p)})),
    saveSettings:(settings:any)=>update(s=>({...s,settings})),
    quiz: seedQuiz,
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
export const useStore=()=>useContext(Ctx);
export const courseProgress=(state:any,course:any)=>{
  const lessons=course.units.flatMap((u:any)=>u.lessons); if(!lessons.length) return 0;
  return Math.round(lessons.filter((l:any)=>state.progress[l.id]).length/lessons.length*100);
};

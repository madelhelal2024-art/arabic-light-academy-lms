"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { seedCourses, seedUsers, seedQuiz, demoUsers } from "./seed";
import { supabase, supabaseEnabled } from "./supabase";
import { notifyAdmin, ADMIN_EMAIL } from "./email";

const Ctx = createContext<any>(null);
async function loadProfileUser(u:any){
  const {data:prof}=await supabase!.from("profiles").select("id,full_name,email,phone,role,status").eq("id",u.id).maybeSingle();
  return {id:u.id,name:prof?.full_name||u.user_metadata?.full_name||u.email,email:u.email,phone:prof?.phone||"",role:prof?.role||"student",emoji:"🎓"};
}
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
  trialBookings: [] as any[],
  dark:false,
});
export function StoreProvider({children}:{children:React.ReactNode}){
  const [state,setState]=useState<any>(initial);
  const [ready,setReady]=useState(false);
  useEffect(()=>{ try{ const s=localStorage.getItem("ala-v3"); if(s){ const p=JSON.parse(s); const base=initial(); const courses=(p.courses||base.courses).map((c:any)=>{ const seed=base.courses.find((x:any)=>x.id===c.id); return seed?{...c,status:seed.status,img:seed.img,titleEn:seed.titleEn,durationLabel:seed.durationLabel,lessonsCount:seed.lessonsCount}:c; }); setState({...base,...p,courses}); } }catch{} setReady(true); },[]);
  useEffect(()=>{ if(ready) try{ localStorage.setItem("ala-v3",JSON.stringify(state)); }catch{} },[state,ready]);
  // Real accounts: the Supabase session is the source of truth for who is signed in.
  useEffect(()=>{
    if(!supabase||!ready) return;
    let alive=true;
    const sync=async(sessionUser:any)=>{
      if(!sessionUser){ if(alive) setState((s:any)=>s.user?{...s,user:null}:s); return; }
      const u=await loadProfileUser(sessionUser); if(alive) setState((s:any)=>({...s,user:u}));
    };
    supabase.auth.getSession().then(({data})=>sync(data.session?.user||null));
    const {data:sub}=supabase.auth.onAuthStateChange((event,session)=>{ if(event==="SIGNED_OUT"||event==="SIGNED_IN"||event==="USER_UPDATED") setTimeout(()=>sync(session?.user||null),0); });
    return ()=>{ alive=false; sub.subscription.unsubscribe(); };
  },[ready]);
  useEffect(()=>{ document.documentElement.dataset.theme = state.dark?"dark":"light"; },[state.dark]);
  const update=(fn:(s:any)=>any)=>setState((s:any)=>fn({...s}));
  const api={
    state, ready, supabaseEnabled,
    loginDemo:(role:string)=>update(s=>({...s,user:(demoUsers as any)[role]})),
    loginEmail: async (email:string,password:string)=>{
      if(supabase){ const {data,error}=await supabase.auth.signInWithPassword({email,password});
        if(error) return /confirm/i.test(error.message)?"EMAIL_NOT_CONFIRMED":error.message;
        const u=await loadProfileUser(data.user); update(s=>({...s,user:u})); return null; }
      const role=email.startsWith("admin")?"admin":email.startsWith("instructor")?"instructor":"student";
      update(s=>({...s,user:{...(demoUsers as any)[role],email}})); return null;
    },
    // Returns null when signed in, "CONFIRM_EMAIL" when the account was
    // created but must be confirmed from the email first, or an error.
    register: async (name:string,email:string,password:string,role:string,phone?:string)=>{
      if(supabase){
        const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name,phone:phone||""},emailRedirectTo:`${window.location.origin}/login`}});
        if(error) return error.message;
        // Supabase hides existing emails: an empty identities list means already registered.
        if(data.user && Array.isArray(data.user.identities) && data.user.identities.length===0) return "ALREADY_REGISTERED";
        notifyAdmin("registration","تسجيل طالب جديد",`${name} — ${email}${phone?` — ${phone}`:""}`);
        if(!data.session) return "CONFIRM_EMAIL";
        const u=await loadProfileUser(data.user!); update(s=>({...s,user:u})); return null;
      }
      notifyAdmin(role==="instructor"?"instructor_application":"registration",role==="instructor"?"طلب انضمام محاضر جديد":"تسجيل طالب جديد",`${name} — ${email} (${role})`);update(s=>({...s,user:{id:"u"+Date.now(),name,email,role,emoji:"🎓"},users:[...s.users,{id:"u"+Date.now(),name,email,role,emoji:"🎓",status:"نشط"}]})); return null;
    },
    // Trial lesson booking: saved to Supabase (guests allowed), or kept locally in demo mode.
    bookTrial: async (b:any)=>{
      const row={full_name:b.full_name,email:b.email,phone:b.phone,country:b.country||null,timezone:b.timezone||null,program:b.program,learner:b.learner,learner_age:b.learner_age||null,level:b.level||null,preferred_times:b.preferred_times||null,notes:b.notes||null,source:b.source||null};
      if(supabase){ const {error}=await supabase.from("trial_bookings").insert(row);
        if(error) return /too_many_bookings/.test(error.message)?"TOO_MANY":error.message; }
      else update(s=>({...s,trialBookings:[{...row,id:"tb"+Date.now(),status:"new",user_id:s.user?.id||null,created_at:new Date().toISOString()},...(s.trialBookings||[])]}));
      notifyAdmin("trial_booking","حجز حصة تجريبية جديدة",`${row.full_name} — ${row.email} — ${row.phone}\nالبرنامج: ${row.program} — ${row.learner==="child"?`طفل (${row.learner_age||"؟"} سنة)`:"لنفسه"}\nالمواعيد المناسبة: ${row.preferred_times||"-"}\nملاحظات: ${row.notes||"-"}`);
      return null;
    },
    // Admin sees all bookings; a student sees their own (enforced by RLS).
    loadTrialBookings: async ()=>{
      if(supabase){ const {data,error}=await supabase.from("trial_bookings").select("*").order("created_at",{ascending:false}).limit(500);
        if(error) return {error:error.message,rows:[]}; return {error:null,rows:data||[]}; }
      const rows=(state.trialBookings||[]).filter((r:any)=>state.user?.role==="admin"||r.user_id===state.user?.id||r.email===state.user?.email);
      return {error:null,rows};
    },
    updateTrialBooking: async (id:string,patch:any)=>{
      const p:any={}; for(const k of ["status","scheduled_at","admin_notes"]) if(k in patch) p[k]=patch[k];
      if(supabase){ const {data,error}=await supabase.from("trial_bookings").update(p).eq("id",id).select("id");
        if(error) return error.message; if(!data?.length) return "NOT_ALLOWED"; return null; }
      update(s=>({...s,trialBookings:(s.trialBookings||[]).map((r:any)=>r.id===id?{...r,...p}:r)})); return null;
    },
    logout: async ()=>{ if(supabase) await supabase.auth.signOut(); update(s=>({...s,user:null})); },
    toggleDark:()=>update(s=>({...s,dark:!s.dark})),
    enroll:(id:string)=>{const c=state.courses.find((x:any)=>x.id===id);notifyAdmin("enrollment","تسجيل جديد في دورة",`${state.user?.name||"طالب"} سجّل في: ${c?.title||id}`);update(s=>({...s,enrollments:[...new Set([...s.enrollments,id])]}));},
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

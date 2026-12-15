"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useStore, courseProgress } from "@/lib/store";
export default function Learn(){
 const {courseId}=useParams(); const {state,toggleLesson,quiz,saveQuizResult}=useStore();
 const c=state.courses.find((x:any)=>x.id===courseId);
 const [cur,setCur]=useState(0); const [tab,setTab]=useState("lesson");
 const [answers,setAnswers]=useState<Record<number,number>>({}); const [result,setResult]=useState<any>(null);
 const [note,setNote]=useState("");
 if(!c)return <div className="wrap" style={{padding:60}}><h1>الدورة غير موجودة</h1></div>;
 const flat=c.units.flatMap((u:any)=>u.lessons.map((l:any)=>({...l,unit:u.title})));
 const lesson=flat[Math.min(cur,flat.length-1)];
 const done=state.progress[lesson.id];
 const submitQuiz=()=>{
  let score=0; quiz.questions.forEach((q:any,i:number)=>{if(answers[i]===q.answer)score+=q.points;});
  const total=quiz.questions.reduce((n:number,q:any)=>n+q.points,0);
  const r={quiz:quiz.title,score,total,date:new Date().toISOString().slice(0,10)};
  setResult(r); saveQuizResult(r);
 };
 return <div className="wrap" style={{padding:"26px 18px"}}>
 <p><Link href="/dashboard/student" style={{color:"var(--teal)",fontWeight:700}}>← دوراتي</Link></p>
 <h1>{c.emoji} {c.title}</h1>
 <div className="row"><div className="bar grow"><i style={{width:courseProgress(state,c)+"%"}}/></div><b>{courseProgress(state,c)}%</b></div>
 <div style={{display:"grid",gridTemplateColumns:"1fr 330px",gap:20,marginTop:18,alignItems:"start"}}>
  <div>
   <div className="tabs">
    {[["lesson","🎬 نظرة عامة والدرس"],["quiz","📝 الاختبار"],["notes","🗒️ ملاحظاتي"],["discuss","💬 التعليقات"],["resources","📎 الموارد"]].map(([k,l])=>
     <button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>{l}</button>)}
   </div>
   {tab==="lesson"&&<>
    <div className="player"><div><div style={{fontSize:76}}>{c.emoji}</div>
     <h2>{lesson.title}</h2><p style={{opacity:.85}}>{lesson.unit} · ⏱️ {lesson.duration}</p>
     <button className="btn amber" style={{fontSize:17}}>▶️ تشغيل الدرس</button>
     <p style={{opacity:.7,fontSize:13}}>مشغّل فيديو تجريبي — اربط روابط دروسك من لوحة المحاضر</p></div></div>
    <div className="row between" style={{marginTop:16}}>
     <button className="btn ghost" disabled={cur===0} onClick={()=>setCur(cur-1)}>→ الدرس السابق</button>
     <button className={done?"btn ghost":"btn"} onClick={()=>toggleLesson(lesson.id)}>{done?"✓ مكتمل — اضغط للإلغاء":"وضع علامة إكمال ✓"}</button>
     <button className="btn" disabled={cur>=flat.length-1} onClick={()=>setCur(cur+1)}>الدرس التالي ←</button>
    </div>
    <div className="card" style={{marginTop:18}}><h3>عن هذا الدرس</h3>
     <p className="mut" style={{lineHeight:1.9}}>في هذا الدرس نتناول «{lesson.title}» ضمن {lesson.unit} من دورة {c.title}، مع أمثلة قرآنية وتدريبات تطبيقية. أكمل الدرس ثم انتقل للاختبار القصير لتثبيت الفهم.</p></div>
   </>}
   {tab==="quiz"&&<div className="card"><h2>📝 {quiz.title}</h2>
    {quiz.questions.map((q:any,i:number)=><div key={i} style={{margin:"20px 0"}}>
     <b>{i+1}. {q.q}</b> <span className="badge">{q.points} نقاط</span>
     {q.options.map((o:string,oi:number)=>{
      const cls=result?(oi===q.answer?"opt right":answers[i]===oi?"opt wrong":"opt"):(answers[i]===oi?"opt sel":"opt");
      return <button key={oi} className={cls} disabled={!!result} onClick={()=>setAnswers({...answers,[i]:oi})}>{o}</button>;})}
    </div>)}
    {!result?<button className="btn amber" disabled={Object.keys(answers).length<quiz.questions.length} onClick={submitQuiz}>تسليم الاختبار</button>
    :<div className="card" style={{textAlign:"center",background:"var(--soft)"}}>
      <div style={{fontSize:46}}>{result.score/result.total>=0.6?"🏆":"📚"}</div>
      <h3>نتيجتك: {result.score} / {result.total} ({Math.round(result.score/result.total*100)}%)</h3>
      <p className="mut">{result.score/result.total>=0.6?"أحسنت! اجتزت الاختبار بنجاح.":"راجع الدروس وحاول مرة أخرى."}</p>
      <button className="btn" onClick={()=>{setResult(null);setAnswers({});}}>إعادة المحاولة</button></div>}
   </div>}
   {tab==="resources"&&<div className="card"><h2>📎 موارد الدرس</h2><p className="mut">📄 ورقة تدريبات PDF · 🎧 تسجيل صوتي · 🗂️ ملخص الدرس</p><button className="btn small">تحميل الموارد</button></div>}
   {tab==="notes"&&<div className="card"><h2>🗒️ ملاحظاتي</h2>
    <textarea rows={8} value={note} onChange={e=>setNote(e.target.value)} placeholder="اكتب ملاحظاتك على الدرس هنا…"/>
    <p className="mut" style={{fontSize:13}}>تُحفظ ملاحظاتك في حسابك عند ربط Supabase.</p></div>}
   {tab==="discuss"&&<div className="card"><h2>💬 نقاش الدورة</h2>
    {[["مريم خالد","جزاكم الله خيرًا، شرح الإعراب كان واضحًا جدًا."],["يوسف أحمد","هل توجد تدريبات إضافية على الوحدة الثانية؟"],["أ. محمد الهلال","بارك الله فيكم، التدريبات الإضافية في قسم الواجبات."]].map(([n,t])=>
     <div key={n} style={{borderBottom:"1px solid var(--line)",padding:"12px 0"}}><b>{n}</b><p className="mut">{t}</p></div>)}
    <div className="row" style={{marginTop:14}}><input className="grow" placeholder="اكتب تعليقك أو سؤالك…"/><button className="btn">نشر</button></div>
   </div>}
  </div>
  <aside className="card">
   <h3>منهج الدورة</h3>
   {c.units.map((u:any)=><div key={u.id}><h4 style={{marginTop:16}}>{u.title}</h4>
    {u.lessons.map((l:any)=>{const idx=flat.findIndex((f:any)=>f.id===l.id);return (
     <button key={l.id} onClick={()=>{setCur(idx);setTab("lesson");}}
      style={{display:"flex",width:"100%",gap:8,alignItems:"center",background:idx===cur?"var(--soft)":"none",border:0,padding:"9px 8px",borderRadius:10,cursor:"pointer",fontFamily:"inherit",color:"var(--ink)",textAlign:"right"}}>
      <span>{state.progress[l.id]?"✅":"▶️"}</span><span className="grow">{l.title}</span><span className="mut" style={{fontSize:12}}>{l.duration}</span>
     </button>);})}
   </div>)}
  </aside>
 </div></div>;
}

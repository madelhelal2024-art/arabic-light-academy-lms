"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore, courseProgress } from "@/lib/store";
import { instructors } from "@/lib/seed";

const ICONS:any={
 play:"m6 4 14 8-14 8z", pause:"M7 4h4v16H7zM13 4h4v16h-4z",
 check:"M20 6 9 17l-5-5", lock:"M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM8 11V7a4 4 0 0 1 8 0v4",
 clock:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2",
 film:"M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5",
 doc:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6",
 quiz:"M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
 note:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
 msg:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
 clip:"m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5",
 book:"M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15ZM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
 download:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
 volume:"M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13",
 expand:"M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3",
 award:"M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8.5 14 7 22l5-3 5 3-1.5-8",
};
function Ico({n,size=18}:{n:string;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink:0}}><path d={ICONS[n]||ICONS.book}/></svg>;
}
const TYPE:any={
 video:{label:"درس فيديو",icon:"film"},
 text:{label:"درس نصي",icon:"doc"},
 quiz:{label:"اختبار قصير",icon:"quiz"},
 live:{label:"حصة مباشرة",icon:"film"},
};
function lessonType(l:any):string{
 if(l.type&&l.type!=="video")return TYPE[l.type]?l.type:"text";
 if(/اختبار/.test(l.title))return "quiz";
 if(/تدريبات|مراجعة/.test(l.title))return "text";
 return "video";
}
const toSec=(d:string)=>{const p=(d||"0:00").split(":").map(Number);return p.length===2?p[0]*60+p[1]:p[0]*3600+p[1]*60+(p[2]||0);};
const fmt=(sec:number)=>`${Math.floor(sec/60)}:${String(Math.floor(sec%60)).padStart(2,"0")}`;

export default function Learn(){
 const {courseId}=useParams(); const {state,toggleLesson,quiz,saveQuizResult}=useStore();
 const c=state.courses.find((x:any)=>x.id===courseId);
 const [cur,setCur]=useState(0); const [tab,setTab]=useState("overview");
 const [answers,setAnswers]=useState<Record<number,number>>({}); const [result,setResult]=useState<any>(null);
 const [note,setNote]=useState(""); const [savedNote,setSavedNote]=useState("");
 const [comments,setComments]=useState<any[]>([
  {name:"مريم خالد",text:"جزاكم الله خيرًا، شرح الإعراب كان واضحًا جدًا."},
  {name:"يوسف أحمد",text:"هل توجد تدريبات إضافية على الوحدة الثانية؟"},
  {name:"أ. محمد الهلال",text:"بارك الله فيكم، التدريبات الإضافية في قسم الواجبات."}]);
 const [comment,setComment]=useState("");
 const [playing,setPlaying]=useState(false); const [pos,setPos]=useState(0); const [speed,setSpeed]=useState(1);
 const playerRef=useRef<HTMLDivElement>(null);

 const flat=c?c.units.flatMap((u:any)=>u.lessons.map((l:any)=>({...l,unit:u.title}))):[];
 const lesson=flat[Math.min(cur,Math.max(flat.length-1,0))];
 const total=lesson?toSec(lesson.duration):0;

 useEffect(()=>{setPlaying(false);setPos(0);},[cur]);
 useEffect(()=>{
  if(!playing)return;
  const t=setInterval(()=>setPos(p=>{
   const next=p+speed;
   if(next>=total){setPlaying(false);return total;}
   return next;
  }),1000);
  return ()=>clearInterval(t);
 },[playing,speed,total]);

 if(!c)return <div className="wrap" style={{padding:60}}>
  <div className="card" style={{textAlign:"center",padding:48}}>
   <span style={{width:64,height:64,borderRadius:"50%",background:"#f7ead9",color:"#6b4429",display:"grid",placeItems:"center",margin:"0 auto"}}><Ico n="book" size={30}/></span>
   <h1>الدورة غير موجودة</h1><p className="mut">ربما حُذفت هذه الدورة أو تغيّر رابطها.</p>
   <Link className="btn" href="/courses">تصفح الدورات</Link>
  </div></div>;

 const done=state.progress[lesson.id];
 const type=lessonType(lesson);
 const pct=courseProgress(state,c);
 const doneCount=flat.filter((l:any)=>state.progress[l.id]).length;
 const firstIncomplete=flat.findIndex((l:any)=>!state.progress[l.id]);
 const instructor=instructors.find((i:any)=>i.id===c.instructor)||instructors[0];
 const submitQuiz=()=>{
  let score=0; quiz.questions.forEach((q:any,i:number)=>{if(answers[i]===q.answer)score+=q.points;});
  const tot=quiz.questions.reduce((n:number,q:any)=>n+q.points,0);
  const r={quiz:quiz.title,score,total:tot,date:new Date().toISOString().slice(0,10)};
  setResult(r); saveQuizResult(r);
 };
 const openLesson=(idx:number)=>{setCur(idx);setTab("overview");};

 return <div className="wrap" style={{padding:"22px 18px 40px"}}>
 <style>{`
  .ala-learn{display:grid;grid-template-columns:1fr 340px;gap:20px;margin-top:18px;align-items:start}
  .ala-lesson{display:flex;width:100%;gap:10px;align-items:center;background:none;border:0;padding:10px 9px;border-radius:11px;cursor:pointer;font-family:inherit;color:var(--ink);text-align:right;font-size:14px}
  .ala-lesson:hover{background:var(--soft)}
  .ala-lesson.on{background:var(--soft);font-weight:700;color:var(--teal)}
  .ala-check{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;flex-shrink:0;border:1.5px solid var(--line);color:var(--mut);background:var(--card)}
  .ala-check.done{background:#4d7c0f;border-color:#4d7c0f;color:#fff}
  .ala-check.cur{border-color:#e07b39;color:#b85c28}
  @media(max-width:900px){.ala-learn{grid-template-columns:1fr}}
 `}</style>

 {/* header */}
 <div className="card" style={{padding:"16px 20px"}}>
  <div className="row between">
   <div>
    <p className="mut" style={{margin:0,fontSize:13}}>{c.title} · {lesson.unit}</p>
    <h1 style={{fontSize:24,margin:"4px 0"}}>{lesson.title}</h1>
    <div className="row" style={{gap:8}}>
     <span className="badge"><Ico n={TYPE[type].icon} size={13}/> {TYPE[type].label}</span>
     <span className="badge amber"><Ico n="clock" size={13}/> {lesson.duration} دقيقة</span>
     <span className="badge gray">الدرس {cur+1} من {flat.length}</span>
     {done&&<span className="badge"><Ico n="check" size={13}/> مكتمل</span>}
    </div>
   </div>
   <Link className="btn ghost" href="/dashboard/student">→ العودة إلى دوراتي</Link>
  </div>
  <div className="row" style={{marginTop:14}}>
   <span className="mut" style={{fontSize:13}}>تقدم الدورة</span>
   <div className="bar grow"><i style={{width:pct+"%"}}/></div><b>{pct}%</b>
   <span className="mut" style={{fontSize:13}}>{doneCount}/{flat.length} درسًا</span>
  </div>
 </div>

 <div className="ala-learn">
  <div>
   {/* content area */}
   {type==="video"&&<div ref={playerRef} className="player" style={{position:"relative",overflow:"hidden",
     background:`linear-gradient(140deg,#2e1c10,${c.color} 130%)`}}>
    <div>
     <button onClick={()=>{if(pos>=total)setPos(0);setPlaying(!playing);}} aria-label={playing?"إيقاف مؤقت":"تشغيل"}
      style={{width:82,height:82,borderRadius:"50%",border:0,cursor:"pointer",background:"#e07b39",color:"#fff",display:"grid",placeItems:"center",margin:"0 auto"}}>
      <Ico n={playing?"pause":"play"} size={36}/>
     </button>
     <h2 style={{marginTop:16}}>{lesson.title}</h2>
     <p style={{opacity:.88,margin:0}}>{c.title} · {instructor.name}</p>
     <p style={{opacity:.7,fontSize:13}}>مشغّل تجريبي — اربط روابط فيديو دروسك من لوحة المحاضر</p>
    </div>
    <div style={{position:"absolute",insetInline:0,bottom:0,padding:"10px 16px",background:"linear-gradient(transparent,#000a)"}}>
     <div role="slider" aria-label="تقدم الفيديو" onClick={e=>{
       const r=(e.currentTarget as HTMLDivElement).getBoundingClientRect();
       setPos(Math.round((1-(e.clientX-r.left)/r.width)*total));}}
      style={{height:7,borderRadius:99,background:"#ffffff44",cursor:"pointer",direction:"ltr"}}>
      <div style={{height:"100%",width:(total?pos/total*100:0)+"%",background:"#e07b39",borderRadius:99}}/>
     </div>
     <div className="row between" style={{marginTop:8,color:"#fff"}}>
      <span className="row" style={{gap:8}}>
       <button className="btn small amber" onClick={()=>{if(pos>=total)setPos(0);setPlaying(!playing);}}>
        <Ico n={playing?"pause":"play"} size={15}/> {playing?"إيقاف":"تشغيل"}</button>
       <span dir="ltr" style={{fontSize:13.5}}>{fmt(pos)} / {lesson.duration}</span>
       <Ico n="volume" size={18}/>
      </span>
      <span className="row" style={{gap:8}}>
       <select value={speed} onChange={e=>setSpeed(+e.target.value)} aria-label="سرعة التشغيل"
        style={{width:"auto",padding:"5px 8px",fontSize:13}}>
        {[0.5,0.75,1,1.25,1.5,2].map(v=><option key={v} value={v}>{v}×</option>)}
       </select>
       <button className="btn small ghost" style={{color:"#fff",borderColor:"#ffffff88"}}
        onClick={()=>playerRef.current?.requestFullscreen?.().catch(()=>{})}>
        <Ico n="expand" size={15}/> ملء الشاشة</button>
      </span>
     </div>
    </div>
   </div>}

   {type==="text"&&<div className="card" style={{padding:"26px 28px"}}>
    <span className="badge"><Ico n="doc" size={13}/> {TYPE.text.label}</span>
    <h2>{lesson.title}</h2>
    <p style={{lineHeight:2.05}}>في هذا الدرس النصي نراجع ما تعلمناه في {lesson.unit} من دورة «{c.title}»،
     مع تدريبات تطبيقية وأمثلة قرآنية تثبّت الفهم. اقرأ النقاط الأساسية أولًا، ثم حلّ التدريبات،
     ودوّن ملاحظاتك في تبويب «ملاحظات» بالأسفل.</p>
    <h3>النقاط الأساسية</h3>
    <ul style={{lineHeight:2.1,paddingInlineStart:20}}>
     {(c.learn||[]).map((x:string)=><li key={x}>{x}</li>)}
    </ul>
    <div className="card" style={{background:"var(--soft)",boxShadow:"none"}}>
     <b>تدريب سريع:</b> أعد قراءة أمثلة الدرس السابق، ثم اكتب ثلاث جمل من إنشائك توظّف فيها قاعدة اليوم،
     وشاركها في تبويب التعليقات ليصححها المدرس.
    </div>
   </div>}

   {type==="quiz"&&<div className="card" style={{textAlign:"center",padding:"40px 24px"}}>
    <span style={{width:72,height:72,borderRadius:"50%",background:"#fde8d7",color:"#b85c28",display:"grid",placeItems:"center",margin:"0 auto"}}><Ico n="quiz" size={34}/></span>
    <h2>{lesson.title}</h2>
    <p className="mut" style={{lineHeight:1.9}}>اختبر فهمك لما تعلمته في {lesson.unit}. الاختبار {quiz.questions.length} أسئلة
     بمجموع {quiz.questions.reduce((n:number,q:any)=>n+q.points,0)} نقطة.</p>
    <button className="btn amber" onClick={()=>setTab("quiz")}><Ico n="play" size={16}/> ابدأ الاختبار</button>
   </div>}

   {/* prev / complete / next */}
   <div className="row between" style={{marginTop:16}}>
    <button className="btn ghost" disabled={cur===0} onClick={()=>openLesson(cur-1)}>→ الدرس السابق</button>
    <button className={done?"btn ghost":"btn"} onClick={()=>toggleLesson(lesson.id)}>
     <Ico n="check" size={16}/> {done?"مكتمل — اضغط للإلغاء":"وضع علامة إكمال"}</button>
    <button className="btn" disabled={cur>=flat.length-1} onClick={()=>openLesson(cur+1)}>الدرس التالي ←</button>
   </div>

   {/* tabs */}
   <div className="tabs" style={{marginTop:22}}>
    {[["overview","نظرة عامة","book"],["notes","ملاحظات","note"],["discuss","تعليقات","msg"],
      ["resources","موارد","clip"],["quiz","الاختبار","quiz"]].map(([k,l,ic])=>
     <button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>
      <span className="row" style={{gap:6,flexWrap:"nowrap"}}><Ico n={ic} size={15}/> {l}</span></button>)}
   </div>

   {tab==="overview"&&<div className="card">
    <h3>عن هذا الدرس</h3>
    <p className="mut" style={{lineHeight:1.95}}>في هذا الدرس نتناول «{lesson.title}» ضمن {lesson.unit} من دورة {c.title}،
     مع أمثلة قرآنية وتدريبات تطبيقية. أكمل الدرس ثم انتقل للاختبار القصير لتثبيت الفهم.</p>
    <h3>ماذا ستتعلم في هذه الدورة؟</h3>
    <ul style={{lineHeight:2.1,paddingInlineStart:20}}>
     {(c.learn||[]).map((x:string)=><li key={x}>{x}</li>)}
    </ul>
    <p className="mut">المدرس: <b style={{color:"var(--ink)"}}>{instructor.name}</b> · {c.cat} · المستوى: {c.level}</p>
   </div>}

   {tab==="quiz"&&<div className="card"><h2>{quiz.title}</h2>
    <p className="mut">{quiz.questions.length} أسئلة · {quiz.questions.reduce((n:number,q:any)=>n+q.points,0)} نقطة</p>
    {quiz.questions.map((q:any,i:number)=><div key={i} style={{margin:"20px 0"}}>
     <b>{i+1}. {q.q}</b> <span className="badge">{q.points} نقاط</span>
     {q.options.map((o:string,oi:number)=>{
      const cls=result?(oi===q.answer?"opt right":answers[i]===oi?"opt wrong":"opt"):(answers[i]===oi?"opt sel":"opt");
      return <button key={oi} className={cls} disabled={!!result} onClick={()=>setAnswers({...answers,[i]:oi})}>{o}</button>;})}
    </div>)}
    {!result?<button className="btn amber" disabled={Object.keys(answers).length<quiz.questions.length} onClick={submitQuiz}>تسليم الاختبار</button>
    :<div className="card" style={{textAlign:"center",background:"var(--soft)"}}>
      <span style={{width:64,height:64,borderRadius:"50%",background:"#f7ead9",color:"#b85c28",display:"grid",placeItems:"center",margin:"0 auto"}}>
       <Ico n={result.score/result.total>=0.6?"award":"book"} size={30}/></span>
      <h3>نتيجتك: {result.score} / {result.total} ({Math.round(result.score/result.total*100)}%)</h3>
      <p className="mut">{result.score/result.total>=0.6?"أحسنت! اجتزت الاختبار بنجاح.":"راجع الدروس وحاول مرة أخرى."}</p>
      <button className="btn" onClick={()=>{setResult(null);setAnswers({});}}>إعادة المحاولة</button></div>}
   </div>}

   {tab==="resources"&&<div className="card"><h2>موارد الدرس</h2>
    {[["ورقة تدريبات الدرس","PDF"],["تسجيل صوتي للتلاوة","MP3"],["ملخص الدرس","PDF"]].map(([t,f])=>
     <div key={t} className="row between" style={{padding:"12px 0",borderBottom:"1px solid var(--line)"}}>
      <span className="row" style={{flexWrap:"nowrap"}}><Ico n="doc"/><b>{t}</b><span className="badge gray" dir="ltr">{f}</span></span>
      <button className="btn ghost small"><Ico n="download" size={15}/> تحميل</button>
     </div>)}
   </div>}

   {tab==="notes"&&<div className="card"><h2>ملاحظاتي</h2>
    <textarea rows={8} value={note} onChange={e=>setNote(e.target.value)} placeholder="اكتب ملاحظاتك على الدرس هنا…"/>
    <div className="row" style={{marginTop:12}}>
     <button className="btn" onClick={()=>setSavedNote(note)}>حفظ الملاحظة</button>
     {savedNote&&<span className="badge"><Ico n="check" size={13}/> حُفظت ملاحظتك</span>}
    </div>
    <p className="mut" style={{fontSize:13}}>تُحفظ ملاحظاتك في حسابك عند ربط Supabase.</p></div>}

   {tab==="discuss"&&<div className="card"><h2>تعليقات الدورة</h2>
    {comments.map((cm:any,i:number)=>
     <div key={i} style={{borderBottom:"1px solid var(--line)",padding:"12px 0"}} className="row">
      <span aria-hidden="true" style={{width:38,height:38,borderRadius:"50%",background:"linear-gradient(135deg,#e07b39,#6b4429)",
       color:"#fff",display:"grid",placeItems:"center",fontWeight:800,flexShrink:0}}>{cm.name.charAt(0)}</span>
      <span className="grow"><b>{cm.name}</b><p className="mut" style={{margin:"2px 0"}}>{cm.text}</p></span>
     </div>)}
    <form className="row" style={{marginTop:14}} onSubmit={e=>{e.preventDefault();
      setComments([...comments,{name:state.user?.name||"أنت",text:comment}]);setComment("");}}>
     <input className="grow" required value={comment} onChange={e=>setComment(e.target.value)} placeholder="اكتب تعليقك أو سؤالك…"/>
     <button className="btn">نشر</button></form>
   </div>}
  </div>

  {/* curriculum sidebar */}
  <aside className="card" style={{padding:"18px 14px"}}>
   <h3 style={{padding:"0 6px"}}>منهج الدورة</h3>
   <div style={{padding:"0 6px 6px"}}>
    <div className="row between" style={{fontSize:13}}><span className="mut">تقدمك في الدورة</span><b>{pct}%</b></div>
    <div className="bar" style={{marginTop:6}}><i style={{width:pct+"%"}}/></div>
    <p className="mut" style={{fontSize:12.5}}>{doneCount} من {flat.length} درسًا مكتملًا</p>
   </div>
   {c.units.map((u:any,ui:number)=>{
    const uDone=u.lessons.filter((l:any)=>state.progress[l.id]).length;
    return <div key={u.id}>
     <div className="row between" style={{margin:"16px 6px 6px"}}>
      <h4 style={{margin:0}}>القسم {ui+1}: {u.title}</h4>
      <span className="badge gray">{uDone}/{u.lessons.length}</span>
     </div>
     {u.lessons.map((l:any,li:number)=>{
      const idx=flat.findIndex((f:any)=>f.id===l.id);
      const lt=lessonType(l);
      const isDone=!!state.progress[l.id];
      const locked=!isDone&&firstIncomplete>=0&&idx>firstIncomplete;
      return <button key={l.id} className={"ala-lesson"+(idx===cur?" on":"")}
       title={locked?"أكمل الدروس السابقة أولًا — يمكنك المعاينة":l.title}
       onClick={()=>openLesson(idx)}>
       <span className={"ala-check"+(isDone?" done":idx===cur?" cur":"")}>
        <Ico n={isDone?"check":locked?"lock":TYPE[lt].icon} size={13}/></span>
       <span className="grow">{ui+1}.{li+1} {l.title}
        <span className="mut" style={{display:"block",fontSize:11.5}}>{TYPE[lt].label}</span></span>
       <span className="mut" style={{fontSize:12}}>{l.duration}</span>
      </button>;})}
    </div>;})}
   {pct===100&&<div className="card" style={{background:"var(--soft)",textAlign:"center",marginTop:16,boxShadow:"none"}}>
    <Ico n="award" size={30}/><h4>أتممت الدورة كاملة</h4>
    <Link className="btn small" href="/dashboard/student">عرض شهاداتي</Link></div>}
  </aside>
 </div>
 </div>;
}

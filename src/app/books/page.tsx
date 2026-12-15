"use client";
import Link from "next/link";
import { useState } from "react";
import { seedBooks } from "@/lib/seed";

const BROWN = "#3b2416", ORANGE = "#e07b39";
const COVER = ["#3b2416","#8a5a36","#7c4a2d","#a9713f","#e07b39","#5b3a29"];

export default function Books(){
 const [q,setQ]=useState(""); const [cat,setCat]=useState("الكل"); const [msg,setMsg]=useState("");
 const cats=["الكل",...Array.from(new Set(seedBooks.map(b=>b.cat)))];
 const list=seedBooks.filter(b=>(cat==="الكل"||b.cat===cat)
   &&(b.title.includes(q)||b.titleEn.toLowerCase().includes(q.toLowerCase())||b.author.includes(q)));
 return <>
 <section className="hero" style={{padding:"46px 0 40px"}}><div className="wrap">
  <span className="badge amber">📚 المكتبة · Library</span>
  <h1 style={{fontSize:"clamp(28px,4vw,42px)",margin:"10px 0 6px"}}>مكتبة أكاديمية النور العربية</h1>
  <p style={{margin:0}}>كتب ومناهج عربية وقرآنية للكبار والأطفال، بأسعار واضحة بالجنيه المصري —
   ابدأ بكتاب الأدعية اليومية Daily Duas بسعر 10 EGP فقط.</p>
 </div></section>

 <div className="wrap" style={{padding:"30px 18px 54px"}}>
  <div className="card row" style={{marginBottom:16}}>
   <input className="grow" placeholder="🔍 ابحث عن كتاب أو مؤلف…" value={q}
    onChange={e=>setQ(e.target.value)} style={{minWidth:210}}/>
   <div className="tabs" style={{margin:0}}>
    {cats.map(c=><button key={c} className={cat===c?"on":""} onClick={()=>setCat(c)}>{c}</button>)}
   </div>
  </div>
  <p className="mut" style={{margin:"0 0 16px"}}>عرض <b style={{color:BROWN}}>{list.length}</b> من {seedBooks.length} كتب</p>
  {msg&&<p className="badge" style={{display:"block",padding:13,marginBottom:16,lineHeight:1.8}}>{msg}{" "}
   <Link href="/checkout" style={{color:ORANGE,fontWeight:900}}>إتمام الشراء ←</Link></p>}

  {list.length
   ? <div className="grid g3">{list.map((b,idx)=><div className="card" key={b.id}>
      <div className="course-thumb" style={{background:`linear-gradient(150deg,${COVER[idx%COVER.length]},#8a5a36)`,height:170}}>
       <div><div style={{fontSize:62,lineHeight:1.1}}>{b.emoji}</div>
        <div style={{fontSize:16,fontWeight:900}}>{b.titleEn}</div></div>
      </div>
      <div className="row between">
       <span className="badge">{b.cat}</span>
       {b.id==="b1"&&<span className="badge amber">⭐ الأكثر مبيعًا</span>}
       <span className="mut" style={{fontSize:13}}>📄 {b.pages} صفحة</span>
      </div>
      <h3 style={{color:BROWN}}>{b.title}</h3>
      <p className="mut" style={{fontSize:13,margin:"0 0 4px"}}>{b.titleEn}</p>
      <p className="mut" style={{lineHeight:1.85,margin:"0 0 6px"}}>{b.desc}</p>
      <p className="mut" style={{fontSize:14}}>✍️ {b.author}</p>
      <div className="row between">
       <span className="price" style={{color:BROWN}}>{b.price} {b.currency}</span>
       <button className="btn small amber" onClick={()=>setMsg(`تمت إضافة «${b.titleEn}» إلى سلة الشراء — ${b.price} ${b.currency}.`)}>
        أضف للسلة 🛒</button>
      </div>
     </div>)}</div>
   : <div className="card" style={{textAlign:"center",padding:56}}>
      <div style={{fontSize:54}}>📚</div><h3 style={{color:BROWN}}>لا توجد كتب مطابقة</h3>
      <p className="mut">جرّب كلمة بحث أخرى أو غيّر التصنيف.</p>
      <button className="btn ghost" onClick={()=>{setQ("");setCat("الكل");}}>إعادة تعيين الفلاتر</button>
     </div>}

  <div className="card row between" style={{marginTop:24,border:`1.5px dashed ${ORANGE}`}}>
   <div><h3 style={{color:BROWN,margin:0}}>تبحث عن كتاب أو منهج معين؟</h3>
    <p className="mut" style={{margin:"6px 0 0"}}>راسلنا وسنساعدك في اختيار الكتاب المناسب لمستواك أو مستوى طفلك.</p></div>
   <Link href="/contact" className="btn">تواصل معنا</Link>
  </div>
 </div>
 </>;
}

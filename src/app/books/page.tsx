"use client";
import { useState } from "react";
import { seedBooks } from "@/lib/seed";
export default function Books(){
 const [q,setQ]=useState(""); const [msg,setMsg]=useState("");
 const list=seedBooks.filter(b=>b.title.includes(q)||b.author.includes(q));
 return <div className="wrap" style={{padding:"34px 18px"}}>
 <h1>📚 مكتبة الكتب</h1><p className="mut">كتب ومناهج عربية وقرآنية للكبار والأطفال</p>
 <input placeholder="🔍 ابحث عن كتاب أو مؤلف…" value={q} onChange={e=>setQ(e.target.value)} style={{maxWidth:420,margin:"14px 0"}}/>
 {msg&&<p className="badge" style={{display:"block",padding:12}}>{msg}</p>}
 <div className="grid g3">{list.map(b=><div className="card" key={b.id}>
  <div style={{fontSize:64,textAlign:"center",padding:14}}>{b.emoji}</div>
  <span className="badge">{b.cat}</span><h3>{b.title}</h3><p className="mut">{b.author}</p>
  <div className="row between"><span className="price">{b.price} ج.م</span>
  <button className="btn small" onClick={()=>setMsg(`تمت إضافة «${b.title}» إلى سلة الشراء (تجريبي).`)}>أضف للسلة 🛒</button></div>
 </div>)}</div></div>;
}

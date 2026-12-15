"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { categories } from "@/lib/seed";
import { CourseCard } from "@/components/ui";

const BROWN = "#3b2416", ORANGE = "#e07b39";

function Catalog(){
 const {state}=useStore(); const sp=useSearchParams();
 const [q,setQ]=useState(""); const [cat,setCat]=useState(sp.get("cat")||"الكل");
 const [level,setLevel]=useState("الكل"); const [price,setPrice]=useState("الكل"); const [sort,setSort]=useState("popular");
 const published=state.courses.filter((c:any)=>c.status==="published");
 let list=published.filter((c:any)=>
   (cat==="الكل"||c.cat===cat)&&(level==="الكل"||c.level===level)
   &&(price==="الكل"||(price==="free"?c.price===0:c.price>0))
   &&(c.title.includes(q)||c.titleEn.toLowerCase().includes(q.toLowerCase())||c.cat.includes(q)));
 if(sort==="newest")list=[...list].sort((a:any,b:any)=>String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
 if(sort==="price")list=[...list].sort((a:any,b:any)=>a.price-b.price);
 if(sort==="price-desc")list=[...list].sort((a:any,b:any)=>b.price-a.price);
 if(sort==="popular")list=[...list].sort((a:any,b:any)=>b.students-a.students);
 if(sort==="rating")list=[...list].sort((a:any,b:any)=>b.rating-a.rating);
 const reset=()=>{setQ("");setCat("الكل");setLevel("الكل");setPrice("الكل");setSort("popular");};
 return <>
 <section className="hero" style={{padding:"46px 0 40px"}}><div className="wrap">
  <span className="badge amber">📚 كتالوج الدورات · Courses</span>
  <h1 style={{fontSize:"clamp(28px,4vw,42px)",margin:"10px 0 6px"}}>دورات العربية والقرآن والتجويد</h1>
  <p style={{margin:0}}>مسارات متدرجة للكبار والأطفال في التجويد والدراسات الإسلامية والعربية،
   بدروس مباشرة ومسجلة وشهادات إتمام — وكل دورة كاملة بسعر موحد 240 USD.</p>
 </div></section>

 <div className="wrap" style={{padding:"30px 18px 54px"}}>
  <div className="tabs" style={{marginTop:0}}>
   {["الكل",...categories].map(c=><button key={c} className={cat===c?"on":""} onClick={()=>setCat(c)}>
     {c==="الكل"?"كل التصنيفات":c}</button>)}
  </div>
  <div className="card row" style={{margin:"6px 0 18px"}}>
   <input className="grow" placeholder="🔍 ابحث عن دورة بالعربية أو الإنجليزية…" value={q}
    onChange={e=>setQ(e.target.value)} style={{minWidth:210}}/>
   <select value={cat} onChange={e=>setCat(e.target.value)} style={{width:190}} aria-label="التصنيف">
    <option value="الكل">كل التصنيفات</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
   <select value={level} onChange={e=>setLevel(e.target.value)} style={{width:150}} aria-label="المستوى">
    <option value="الكل">كل المستويات</option><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select>
   <select value={price} onChange={e=>setPrice(e.target.value)} style={{width:150}} aria-label="السعر">
    <option value="الكل">كل الأسعار</option><option value="free">مجاني</option><option value="paid">مدفوع</option></select>
   <select value={sort} onChange={e=>setSort(e.target.value)} style={{width:190}} aria-label="الترتيب">
    <option value="popular">الأكثر شعبية</option><option value="newest">الأحدث</option>
    <option value="price">السعر: من الأقل</option><option value="price-desc">السعر: من الأعلى</option>
    <option value="rating">الأعلى تقييمًا</option></select>
  </div>

  <p className="mut" style={{margin:"0 0 16px"}}>
   عرض <b style={{color:BROWN}}>{list.length}</b> من {published.length} دورة
   {cat!=="الكل"&&<> في تصنيف <b style={{color:ORANGE}}>{cat}</b></>}
   {level!=="الكل"&&<> · مستوى <b style={{color:ORANGE}}>{level}</b></>}
  </p>

  {list.length
   ? <div className="grid g3">{list.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
   : <div className="card" style={{textAlign:"center",padding:56}}>
      <div style={{fontSize:54}}>🔍</div>
      <h3 style={{color:BROWN}}>لا توجد دورات مطابقة لبحثك</h3>
      <p className="mut" style={{lineHeight:1.9}}>جرّب تغيير كلمة البحث أو إزالة بعض الفلاتر،
       أو احجز درسًا تجريبيًا مجانيًا وسنرشح لك المسار المناسب لمستواك.</p>
      <button className="btn ghost" onClick={reset}>إعادة تعيين الفلاتر</button>
     </div>}
 </div>
 </>;
}
export default function Page(){return <Suspense><Catalog/></Suspense>;}

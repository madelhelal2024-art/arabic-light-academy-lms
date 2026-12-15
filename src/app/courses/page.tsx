"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { categories } from "@/lib/seed";
import { CourseCard } from "@/components/ui";
function Catalog(){
 const {state}=useStore(); const sp=useSearchParams();
 const [q,setQ]=useState(""); const [cat,setCat]=useState(sp.get("cat")||"الكل");
 const [level,setLevel]=useState("الكل"); const [price,setPrice]=useState("الكل"); const [sort,setSort]=useState("popular");
 let list=state.courses.filter((c:any)=>c.status==="published")
  .filter((c:any)=>(cat==="الكل"||c.cat===cat)&&(level==="الكل"||c.level===level)
   &&(price==="الكل"||(price==="free"?c.price===0:price==="low"?c.price<450:c.price>=450))
   &&(c.title.includes(q)||c.titleEn.toLowerCase().includes(q.toLowerCase())));
 if(sort==="rating")list=[...list].sort((a:any,b:any)=>b.rating-a.rating);
 if(sort==="price")list=[...list].sort((a:any,b:any)=>a.price-b.price);
 if(sort==="popular")list=[...list].sort((a:any,b:any)=>b.students-a.students);
 return <div className="wrap" style={{padding:"34px 18px"}}>
  <h1>📚 كتالوج الدورات</h1><p className="mut">{list.length} دورة متاحة — ابحث وصفِّ حسب التصنيف والمستوى والسعر</p>
  <div className="card row" style={{margin:"18px 0"}}>
   <input className="grow" placeholder="🔍 ابحث عن دورة…" value={q} onChange={e=>setQ(e.target.value)} style={{minWidth:200}}/>
   <select value={cat} onChange={e=>setCat(e.target.value)} style={{width:200}}><option>الكل</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
   <select value={level} onChange={e=>setLevel(e.target.value)} style={{width:140}}><option>الكل</option><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select>
   <select value={price} onChange={e=>setPrice(e.target.value)} style={{width:160}}><option value="الكل">كل الأسعار</option><option value="free">مجاني</option><option value="low">أقل من 450 ج.م</option><option value="high">450 ج.م فأكثر</option></select>
   <select value={sort} onChange={e=>setSort(e.target.value)} style={{width:160}}><option value="popular">الأكثر التحاقًا</option><option value="rating">الأعلى تقييمًا</option><option value="price">السعر: الأقل</option></select>
  </div>
  {list.length?<div className="grid g3">{list.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
   :<div className="card" style={{textAlign:"center",padding:50}}><div style={{fontSize:50}}>🔍</div><h3>لا توجد دورات مطابقة</h3><p className="mut">جرّب تغيير كلمة البحث أو الفلاتر</p></div>}
 </div>;
}
export default function Page(){return <Suspense><Catalog/></Suspense>;}

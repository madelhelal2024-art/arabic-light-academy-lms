"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore, courseProgress } from "@/lib/store";
import { categories, seedBooks, seedLive, plans } from "@/lib/seed";
import { Stats, Bars, CourseCard, inst } from "@/components/ui";

const MENUS:any={
 admin:[["الرئيسية",[["overview","📊","لوحة التحكم"]]],
  ["المستخدمون",[["users","👥","كل المستخدمين"],["students","🎓","الطلاب"],["instructors","🧑‍🏫","المحاضرون"]]],
  ["المحتوى",[["courses","📚","الدورات"],["builder","🧩","باني المنهج"],["categories","🗂️","التصنيفات"],["bundles","🎁","الحزم"],["books","📖","الكتب"],["certificates","🏆","الشهادات وقوالبها"]]],
  ["التشغيل",[["enrollments","📝","التسجيلات"],["live","🎥","الحصص المباشرة"],["reviews","⭐","التقييمات"],["announcements","📢","الإعلانات"]]],
  ["المال",[["payments","💳","المدفوعات"],["plans","👑","خطط الاشتراك"],["coupons","🎟️","الكوبونات"],["reports","📈","التقارير"]]],
  ["الموقع",[["sitebuilder","🎨","منشئ الموقع"],["gateways","🏦","بوابات الدفع"],["settings","⚙️","الإعدادات والهوية"]]]],
 instructor:[["الرئيسية",[["overview","📊","لوحة التحكم"]]],
  ["إدارة الدورات",[["courses","📚","جميع الدورات"],["create","➕","إنشاء دورة جديدة"],["featured","⭐","دورات مميزة"],["drafts","📝","دورات مسودة"],["paths","🛤️","مسارات تعلم"],["bundles","🎁","حزم دورات"]]],
  ["الدروس والوحدات",[["units","🧩","جميع الوحدات"],["lessons","🎬","جميع الدروس"],["media","🖼️","مكتبة الوسائط"],["resources","📎","إدارة الموارد"]]],
  ["الاختبارات",[["quizzes","📝","جميع الاختبارات"],["qbank","❓","بنك الأسئلة"],["qresults","📊","نتائج الاختبارات"],["certificates","🏆","إدارة الشهادات"]]],
  ["الواجبات والكتب",[["assignments","✍️","جميع الواجبات"],["books","📖","الكتب"]]],
  ["حصص مباشرة",[["live","🎥","الحصص المباشرة"],["schedule","🗓️","جدولة حصة"]]],
  ["الطلاب والرسائل",[["students","🎓","جميع الطلاب"],["progress","📈","تقدم الطلاب"],["messages","✉️","الرسائل"],["notifications","🔔","الإشعارات"]]],
  ["أدوات الذكاء الاصطناعي",[["ai","🤖","مساعد المحتوى والاختبارات"]]],
  ["التحليلات والأرباح",[["analytics","📈","التحليلات"],["earnings","💰","الأرباح والسحب"],["marketing","🎟️","التسويق والكوبونات"]]],
  ["الملف الشخصي",[["profile","👤","تعديل الملف"],["help","🆘","مركز المساعدة"]]]],
 student:[["الرئيسية",[["overview","📊","لوحتي"],["mycourses","📚","دوراتي"],["paths","🛤️","مسارات التعلم"]]],
  ["البث المباشر",[["live","🎥","كل الجلسات"],["myschedule","🗓️","جدولي"],["recordings","⏺️","التسجيلات"],["attendance","✅","الحضور"]]],
  ["تعلمي",[["assignments","✍️","الواجبات"],["quizzes2","📝","اختباراتي"],["leaderboard","🏆","لوحة الشرف"],["library","📖","مكتبتي"],["certificates","🎓","شهاداتي"]]],
  ["أدوات الدراسة",[["planner","🗂️","المخطط والأهداف"],["notes","🗒️","ملاحظاتي والمفضلة"],["calendar","📅","التقويم"],["achievements","🏅","إنجازاتي وشاراتي"],["analytics2","📈","تقدمي وتحليلاتي"]]],
  ["التسوق والفوترة",[["cart","🛒","سلة الشراء"],["wishlist","❤️","المفضلة"],["orders","🧾","طلباتي وفواتيري"],["refunds","↩️","طلبات الاسترداد"],["paymethods","💳","طرق الدفع"]]],
  ["المجتمع والدعم",[["messages","✉️","الرسائل"],["community","👥","المجتمع والمنتديات"],["announcements","📢","الإعلانات"],["notifications","🔔","الإشعارات"],["tickets","🎫","تذاكر الدعم"]]],
  ["حسابي",[["profile","👤","الملف والإعدادات"],["apply","🧑‍🏫","التقديم كمحاضر"]]]],
};
const TITLES:any={admin:"لوحة تحكم المدير",instructor:"لوحة تحكم المحاضر",student:"لوحة الطالب"};

export default function Dashboard(){
 const {role}=useParams(); const router=useRouter(); const store=useStore(); const {state}=store;
 const [sec,setSec]=useState("overview"); const [q,setQ]=useState(""); const [msg,setMsg]=useState("");
 if(!state.user) return <div className="wrap" style={{padding:60,textAlign:"center"}}>
  <div style={{fontSize:56}}>🔐</div><h1>سجّل الدخول أولًا</h1>
  <p className="mut">استخدم الدخول التجريبي الفوري لتجربة {TITLES[role as string]||"اللوحة"}</p>
  <Link className="btn" href="/login">تسجيل الدخول</Link></div>;
 const menu=MENUS[role as string]||MENUS.student;
 const flash=(m:string)=>{setMsg(m);setTimeout(()=>setMsg(""),3500);};
 return <div className="dash">
  <aside className="side">
   <div className="row" style={{padding:"4px 8px"}}><span style={{fontSize:34}}>{state.user.emoji}</span>
    <span><b>{state.user.name}</b><br/><span className="badge">{TITLES[role as string]}</span></span></div>
   <input placeholder="🔍 بحث في القائمة…" value={q} onChange={e=>setQ(e.target.value)} style={{margin:"12px 0 4px"}}/>
   {menu.map(([group,items]:any)=><div key={group}><h4>{group}</h4>
    {items.filter((i:any)=>i[2].includes(q)).map(([k,icon,label]:any)=>
     <button key={k} className={sec===k?"on":""} onClick={()=>setSec(k)}>{icon} {label}</button>)}
   </div>)}
   <h4>عام</h4>
   <button onClick={()=>router.push("/")}>🌐 عرض الموقع</button>
   <button onClick={store.toggleDark}>{state.dark?"☀️":"🌙"} الوضع الليلي</button>
   <button onClick={async()=>{await store.logout();router.push("/");}}>🚪 تسجيل الخروج</button>
  </aside>
  <div className="main">
   {msg&&<p className="badge" style={{display:"block",padding:12,marginBottom:14}}>✅ {msg}</p>}
   <Section sec={sec} role={role as string} store={store} flash={flash} setSec={setSec}/>
  </div>
 </div>;
}

function Section({sec,role,store,flash,setSec}:any){
 const {state}=store;
 const courses=state.courses;
 if(sec==="overview"){
  if(role==="admin")return <><h1>📊 لوحة التحكم</h1><p className="mut">مرحبًا، مدير المنصة!</p>
   <Stats items={[["👥","إجمالي المستخدمين",state.users.length+12400],["📚","الدورات",courses.length],["🎓","التسجيلات",state.enrollments.length+8930],["💰","إيرادات الشهر","48,250 ج.م"]]}/>
   <div className="grid g2" style={{marginTop:18}}>
    <div className="card"><h3>📈 الإيرادات — آخر 6 أشهر</h3><Bars data={[["يوليو",18200],["أغسطس",22400],["سبتمبر",26100],["أكتوبر",31900],["نوفمبر",38700],["ديسمبر",48250]]}/></div>
    <div className="card"><h3>⚡ إجراءات سريعة</h3>
     <div className="grid" style={{gap:10}}>
      <button className="btn" onClick={()=>setSec("courses")}>📚 إدارة الدورات</button>
      <button className="btn amber" onClick={()=>setSec("payments")}>💳 تأكيد مدفوعات يدوية</button>
      <button className="btn ghost" onClick={()=>setSec("announcements")}>📢 إعلان جديد</button>
      <button className="btn ghost" onClick={()=>setSec("coupons")}>🎟️ كوبون جديد</button>
     </div>
     <h3 style={{marginTop:20}}>🕐 أحدث النشاط</h3>
     <p className="mut">🎓 تسجيل جديد في «العربية القرآنية»<br/>💳 دفعة اشتراك سنوي بانتظار التأكيد<br/>⭐ تقييم 5 نجوم على «أحكام التجويد»</p>
    </div></div></>;
  if(role==="instructor")return <><h1>📊 لوحة التحكم</h1><p className="mut">أهلًا بك، {state.user.name}</p>
   <Stats items={[["🎓","إجمالي الطلاب","3,200"],["📚","دورات نشطة",courses.filter((c:any)=>c.status==="published").length],["⭐","متوسط التقييم","4.9"],["💰","أرباح هذا الشهر","12,480 ج.م"]]}/>
   <div className="grid g2" style={{marginTop:18}}>
    <div className="card"><h3>📈 أداء الدورات</h3><Bars data={courses.slice(0,5).map((c:any)=>[c.title.slice(0,26),c.students])}/></div>
    <div className="card"><h3>⚡ إجراءات سريعة</h3><div className="grid" style={{gap:10}}>
     <button className="btn" onClick={()=>setSec("create")}>➕ إنشاء دورة جديدة</button>
     <button className="btn amber" onClick={()=>setSec("schedule")}>🎥 جدولة حصة مباشرة</button>
     <button className="btn ghost" onClick={()=>setSec("qbank")}>❓ بنك الأسئلة</button></div>
     <h3 style={{marginTop:20}}>🎯 أهداف هذا الشهر</h3>
     <p>إكمال دورة جديدة</p><div className="bar"><i style={{width:"65%"}}/></div>
     <p>حلقتان مباشرتان</p><div className="bar"><i style={{width:"50%"}}/></div></div>
   </div></>;
  const mine=courses.filter((c:any)=>state.enrollments.includes(c.id));
  return <><h1>📊 لوحتي</h1><p className="mut">أهلًا بك، {state.user.name} — واصل التعلم 🌙</p>
   <Stats items={[["📚","دوراتي",mine.length],["🏆","شهاداتي",state.certificates.length],["📝","اختبارات منجزة",state.quizResults.length],["❤️","المفضلة",state.wishlist.length]]}/>
   <h2 style={{marginTop:26}}>أكمل من حيث توقفت</h2>
   <div className="grid g3">{mine.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
   {state.announcements.length>0&&<div className="card" style={{marginTop:20}}><h3>📢 إعلانات الأكاديمية</h3>
    {state.announcements.map((a:any)=><p key={a.id}><b>{a.title}</b> — <span className="mut">{a.body}</span></p>)}</div>}
  </>;
 }
 if(["users","students","instructors"].includes(sec)){
  const list=state.users.filter((u:any)=>sec==="users"||u.role===(sec==="students"?"student":"instructor"));
  return <><h1>{sec==="users"?"👥 كل المستخدمين":sec==="students"?"🎓 الطلاب":"🧑‍🏫 المحاضرون"}</h1>
   <Stats items={[["👥","الإجمالي",list.length],["✅","نشطون",list.filter((u:any)=>u.status==="نشط").length],["⏸️","موقوفون",list.filter((u:any)=>u.status!=="نشط").length],["🆕","جدد هذا الشهر",3]]}/>
   <div className="card" style={{marginTop:18,overflowX:"auto"}}><table><thead><tr><th>المستخدم</th><th>البريد</th><th>الدور</th><th>الحالة</th><th>إجراءات</th></tr></thead>
   <tbody>{list.map((u:any)=><tr key={u.id}><td>{u.emoji} <b>{u.name}</b></td><td dir="ltr" style={{textAlign:"right"}}>{u.email}</td>
    <td><span className="badge">{u.role==="admin"?"مدير":u.role==="instructor"?"محاضر":"طالب"}</span></td>
    <td><span className={u.status==="نشط"?"badge":"badge red"}>{u.status}</span></td>
    <td>{role==="admin"&&<button className="btn ghost small" onClick={()=>{store.setUserStatus(u.id,u.status==="نشط"?"موقوف":"نشط");flash("تم تحديث حالة المستخدم");}}>
     {u.status==="نشط"?"إيقاف":"تفعيل"}</button>}</td></tr>)}</tbody></table></div></>;
 }
 if(sec==="courses"||sec==="featured"||sec==="drafts"||sec==="mycourses"){
  const [tab,setTab]=useState("all");
  let list=sec==="featured"?courses.filter((c:any)=>c.featured):sec==="drafts"?courses.filter((c:any)=>c.status==="draft")
   :sec==="mycourses"?courses.filter((c:any)=>state.enrollments.includes(c.id)):courses;
  if(tab!=="all")list=list.filter((c:any)=>c.status===tab);
  return <><div className="row between"><h1>📚 {sec==="mycourses"?"دوراتي":"الدورات"}</h1>
   {role!=="student"&&<span className="row"><button className="btn ghost" onClick={()=>flash("إنشاء بالذكاء الاصطناعي — قريبًا")}>🤖 إنشاء بالذكاء الاصطناعي</button>
   <button className="btn" onClick={()=>setSec(role==="instructor"?"create":"builder")}>➕ إنشاء دورة</button></span>}</div>
   <div className="tabs">{[["all","الكل"],["published","منشور"],["draft","مسودة"]].map(([k,l])=>
    <button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>{l} ({k==="all"?list.length:courses.filter((c:any)=>c.status===k).length})</button>)}</div>
   {sec==="mycourses"
    ?<div className="grid g3">{list.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
    :<div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الدورة</th><th>التصنيف</th><th>المحاضر</th><th>الطلاب</th><th>السعر</th><th>الحالة</th><th>إجراءات</th></tr></thead>
     <tbody>{list.map((c:any)=><tr key={c.id}><td>{c.emoji} <b>{c.title}</b></td><td>{c.cat}</td><td>{inst(c.instructor).name}</td>
      <td>{c.students.toLocaleString("ar-EG")}</td><td>{c.price} ج.م</td>
      <td><span className={c.status==="published"?"badge":"badge amber"}>{c.status==="published"?"منشور":"مسودة"}</span></td>
      <td><span className="row">
       <button className="btn ghost small" onClick={()=>{store.updateCourse(c.id,{status:c.status==="published"?"draft":"published"});flash("تم تحديث حالة الدورة");}}>
        {c.status==="published"?"إلغاء النشر":"نشر"}</button>
       <button className="btn ghost small" onClick={()=>{store.updateCourse(c.id,{featured:!c.featured});flash("تم تحديث التمييز");}}>{c.featured?"إلغاء التمييز":"تمييز ⭐"}</button>
       <button className="btn danger small" onClick={()=>{store.deleteCourse(c.id);flash("حُذفت الدورة");}}>حذف</button>
      </span></td></tr>)}</tbody></table>
     {!list.length&&<p className="mut" style={{textAlign:"center",padding:30}}>لا توجد دورات هنا بعد</p>}</div>}
  </>;
 }
 if(sec==="create"||sec==="builder")return <CourseWizard store={store} flash={flash} setSec={setSec}/>;
 if(sec==="categories")return <><h1>🗂️ التصنيفات</h1><div className="grid g3">
  {categories.map(c=><div className="card" key={c}><h3>{c}</h3>
   <p className="mut">{courses.filter((x:any)=>x.cat===c).length} دورة · {courses.filter((x:any)=>x.cat===c).reduce((n:number,x:any)=>n+x.students,0).toLocaleString("ar-EG")} طالب</p></div>)}
  </div><AddForm title="تصنيف جديد" fields={["اسم التصنيف بالعربية","الاسم بالإنجليزية"]} onAdd={()=>flash("تمت إضافة التصنيف (تجريبي)")}/></>;
 if(sec==="bundles"||sec==="paths")return <><h1>{sec==="bundles"?"🎁 حزم الدورات":"🛤️ مسارات التعلم"}</h1>
  <div className="grid g2">{[["حزمة العربية القرآنية الكاملة","4 دورات بسعر 3","1,499 ج.م"],["مسار حفظ القرآن","من جزء عمّ إلى الإجازة","2,999 ج.م"],["حزمة الأطفال","دورات + كتب + قصص","899 ج.م"]].map(([t,d,p])=>
   <div className="card" key={t}><h3>🎁 {t}</h3><p className="mut">{d}</p><p className="price">{p}</p>
   <button className="btn small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></div>)}</div>
  <AddForm title={sec==="bundles"?"حزمة جديدة":"مسار جديد"} fields={["الاسم","الوصف","السعر"]} onAdd={()=>flash("تمت الإضافة (تجريبي)")}/></>;
 if(sec==="books")return <><h1>📖 الكتب</h1><div className="grid g3">{seedBooks.map(b=>
  <div className="card" key={b.id}><div style={{fontSize:52,textAlign:"center"}}>{b.emoji}</div>
  <span className="badge">{b.cat}</span><h3>{b.title}</h3><p className="mut">{b.author}</p>
  <div className="row between"><span className="price">{b.price} ج.م</span>
  <button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></div></div>)}</div>
  <AddForm title="إضافة كتاب" fields={["عنوان الكتاب","المؤلف","السعر"]} onAdd={()=>flash("تمت إضافة الكتاب (تجريبي)")}/></>;
 if(sec==="certificates")return <><h1>🏆 الشهادات{role==="admin"?" وقوالبها":""}</h1>
  {role==="student"
   ?<div className="grid g2">{state.certificates.map((c:any)=><div className="card" style={{textAlign:"center",border:"2.5px solid var(--amber)"}} key={c.id}>
     <div style={{fontSize:54}}>🏆</div><h3>شهادة إتمام</h3><p>تشهد أكاديمية أرابيك لايت بأن <b>{state.user.name}</b><br/>أتمّ دورة <b>{c.course}</b></p>
     <p className="mut">{c.date} · رقم التحقق {c.code}</p>
     <button className="btn small" onClick={()=>flash("جارٍ تجهيز ملف الشهادة (تجريبي)")}>تحميل PDF</button></div>)}</div>
   :<><Stats items={[["🏆","شهادات صادرة","1,240"],["🎨","قوالب",4],["✅","طلبات اعتماد",7],["📅","هذا الشهر",96]]}/>
     <div className="grid g4" style={{marginTop:18}}>{["القالب الذهبي","القالب الأخضر","قالب الأطفال","قالب الإجازة"].map(t=>
      <div className="card" key={t} style={{textAlign:"center"}}><div style={{fontSize:46}}>🎓</div><h3>{t}</h3>
      <button className="btn ghost small" onClick={()=>flash("تم اختيار القالب")}>استخدام</button></div>)}</div></>}</>;
 if(sec==="enrollments")return <><h1>📝 التسجيلات</h1><div className="card" style={{overflowX:"auto"}}>
  <table><thead><tr><th>الطالب</th><th>الدورة</th><th>التقدم</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>
  {[["مريم خالد","العربية القرآنية من الصفر","72%"],["يوسف أحمد","أحكام التجويد كاملة","45%"],["حسن علي","العربية للأطفال","90%"],["سارة محمود","النحو الميسّر","18%"]].map(([n,c,p])=>
   <tr key={n}><td><b>{n}</b></td><td>{c}</td><td>{p}</td><td>2026-12-0{Math.floor(Math.random()*8)+1}</td><td><span className="badge">نشط</span></td></tr>)}
  </tbody></table></div></>;
 if(sec==="live"||sec==="schedule")return <><h1>🎥 الحصص المباشرة</h1>
  <div className="grid g2">{seedLive.map(l=><div className="card row" key={l.id}><span style={{fontSize:44}}>{l.emoji}</span>
   <span className="grow"><h3>{l.title}</h3><p className="mut">{l.instructor} · 🕐 {l.when} · 👥 {l.joined}/{l.seats}</p></span>
   <button className="btn small" onClick={()=>flash(role==="student"?"تم حجز مقعدك، رابط الاجتماع في إشعاراتك":"رابط الاجتماع جاهز للنسخ (تجريبي)")}>
    {role==="student"?"احجز مقعدي":"بدء/رابط الحصة"}</button></div>)}</div>
  {role!=="student"&&<AddForm title="جدولة حصة جديدة" fields={["عنوان الحصة","التاريخ والوقت","عدد المقاعد","رابط الاجتماع"]} onAdd={()=>flash("تمت جدولة الحصة")}/>}</>;
 if(sec==="reviews")return <><h1>⭐ التقييمات</h1>
  {[["مريم خالد","العربية القرآنية",5,"شرح رائع وأمثلة قرآنية جميلة."],["يوسف أحمد","التجويد",5,"تصحيح التلاوة غيّر قراءتي تمامًا."],["أم سارة","العربية للأطفال",4,"ابني يحب القصص والأنشطة."]].map(([n,c,s,t]:any)=>
  <div className="card" key={n} style={{marginBottom:12}}><b>{n}</b> · {c} · {"⭐".repeat(s)}<p className="mut">{t}</p>
  {role==="admin"&&<span className="row"><button className="btn small" onClick={()=>flash("تم اعتماد التقييم")}>اعتماد</button>
  <button className="btn ghost small" onClick={()=>flash("تم إخفاء التقييم")}>إخفاء</button></span>}</div>)}</>;
 if(sec==="announcements")return <Announcements store={store} flash={flash}/>;
 if(sec==="payments"||sec==="orders")return <><h1>{sec==="orders"?"🧾 طلباتي واشتراكي":"💳 المدفوعات"}</h1>
  {sec==="orders"&&<div className="card" style={{marginBottom:16}}><h3>👑 اشتراكي الحالي: الخطة السنوية</h3>
   <p className="mut">ينتهي في 2027-12-01 · تجديد تلقائي مفعّل</p>
   <div className="grid g3">{plans.map(p=><div className="card" key={p.id}><h4>{p.name}</h4>
    <p className="price">{p.price.toLocaleString("ar-EG")} ج.م <span className="mut" style={{fontSize:13}}>{p.period}</span></p>
    <button className="btn small" onClick={()=>flash("تم اختيار الخطة (تجريبي)")}>اختيار</button></div>)}</div></div>}
  <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>المستخدم</th><th>البند</th><th>المبلغ</th><th>الطريقة</th><th>التاريخ</th><th>الحالة</th><th></th></tr></thead>
  <tbody>{state.payments.map((p:any)=><tr key={p.id}><td><b>{p.user}</b></td><td>{p.item}</td><td>{p.amount.toLocaleString("ar-EG")} ج.م</td>
   <td>{p.method}</td><td>{p.date}</td><td><span className={p.status==="مكتمل"?"badge":"badge amber"}>{p.status}</span></td>
   <td>{role==="admin"&&p.status!=="مكتمل"&&<button className="btn small" onClick={()=>{store.confirmPayment(p.id);flash("تم تأكيد الدفعة اليدوية");}}>تأكيد</button>}</td></tr>)}
  </tbody></table></div></>;
 if(sec==="plans")return <><h1>👑 خطط الاشتراك</h1><div className="grid g3">{plans.map(p=>
  <div className="card" key={p.id}>{p.popular&&<span className="badge amber">الأكثر اختيارًا</span>}<h3>{p.name}</h3>
  <p className="price">{p.price.toLocaleString("ar-EG")} ج.م <span className="mut" style={{fontSize:13}}>{p.period}</span></p>
  <ul style={{lineHeight:2,paddingInlineStart:18}}>{p.features.map(f=><li key={f}>✓ {f}</li>)}</ul>
  <button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل الخطة</button></div>)}</div></>;
 if(sec==="coupons"||sec==="marketing")return <Coupons store={store} flash={flash}/>;
 if(sec==="reports"||sec==="analytics")return <><h1>📈 {sec==="reports"?"التقارير":"التحليلات"}</h1>
  <Stats items={[["💰","الإيرادات","48,250 ج.م"],["🎓","طلاب جدد","1,240"],["📝","تسجيلات","2,860"],["⭐","متوسط التقييم","4.9"]]}/>
  <div className="grid g2" style={{marginTop:18}}>
   <div className="card"><h3>الإيرادات الشهرية</h3><Bars data={[["سبتمبر",26100],["أكتوبر",31900],["نوفمبر",38700],["ديسمبر",48250]]}/></div>
   <div className="card"><h3>التسجيلات حسب التصنيف</h3><Bars data={categories.map((c,i)=>[c,[820,1240,640,980,760,210][i]] as [string,number])}/></div>
   <div className="card"><h3>معدل الإكمال</h3><Bars data={[["العربية القرآنية",72],["التجويد",68],["الأطفال",84],["النحو",55]]}/></div>
   <div className="card"><h3>أفضل الدورات</h3>{[...courses].sort((a:any,b:any)=>b.students-a.students).slice(0,4).map((c:any)=>
    <p key={c.id}>{c.emoji} <b>{c.title}</b> — {c.students.toLocaleString("ar-EG")} طالب</p>)}
    <button className="btn" onClick={()=>flash("جارٍ تجهيز تقرير Excel (تجريبي)")}>تصدير التقرير ⬇️</button></div>
  </div></>;
 if(sec==="sitebuilder")return <><h1>🎨 منشئ الموقع ومحرر الصفحات</h1>
  <div className="grid g2">{[["الصفحة الرئيسية","البطل، التصنيفات، الدورات المميزة"],["صفحة من نحن","قصة الأكاديمية ورسالتها"],["الأسئلة الشائعة","أسئلة وأجوبة قابلة للتعديل"],["صفحة التواصل","نموذج وبيانات التواصل"]].map(([t,d])=>
   <div className="card" key={t}><h3>{t}</h3><p className="mut">{d}</p>
   <button className="btn ghost small" onClick={()=>flash("فتح المحرر المرئي (تجريبي)")}>تحرير الصفحة ✏️</button></div>)}</div>
  <AddForm title="تحرير سريع — عنوان البطل الرئيسي" fields={["العنوان الرئيسي","النص الفرعي","نص زر البدء"]} onAdd={()=>flash("تم حفظ محتوى الصفحة الرئيسية")}/></>;
 if(sec==="gateways")return <Gateways flash={flash}/>;
 if(sec==="settings")return <Settings store={store} flash={flash}/>;
 if(sec==="units"||sec==="lessons")return <><h1>{sec==="units"?"🧩 جميع الوحدات":"🎬 جميع الدروس"}</h1>
  <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>{sec==="units"?"الوحدة":"الدرس"}</th><th>الدورة</th><th>{sec==="units"?"الدروس":"المدة"}</th><th>إجراءات</th></tr></thead><tbody>
  {courses.slice(0,6).flatMap((c:any)=>c.units.map((u:any)=>sec==="units"
   ?<tr key={u.id}><td><b>{u.title}</b></td><td>{c.title}</td><td>{u.lessons.length}</td>
     <td><button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></td></tr>
   :u.lessons.map((l:any)=><tr key={l.id}><td>▶️ <b>{l.title}</b></td><td>{c.title}</td><td>{l.duration}</td>
     <td><button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></td></tr>)))}
  </tbody></table></div>
  <AddForm title={sec==="units"?"وحدة جديدة":"درس جديد"} fields={sec==="units"?["عنوان الوحدة","الدورة"]:["عنوان الدرس","رابط الفيديو (YouTube/Vimeo)","المدة"]} onAdd={()=>flash("تمت الإضافة")}/></>;
 if(sec==="media"||sec==="resources")return <><h1>{sec==="media"?"🖼️ مكتبة الوسائط":"📎 إدارة الموارد"}</h1>
  <div className="grid g4">{["🎬 فيديو تعريفي","🖼️ غلاف دورة","📄 ورقة تدريبات","🎧 تلاوة صوتية","📊 عرض تقديمي","🗂️ ملف PDF"].map(m=>
   <div className="card" key={m} style={{textAlign:"center"}}><div style={{fontSize:42}}>{m.split(" ")[0]}</div><p>{m.slice(2)}</p>
   <button className="btn ghost small" onClick={()=>flash("تم النسخ (تجريبي)")}>نسخ الرابط</button></div>)}</div>
  <div className="card" style={{marginTop:18,textAlign:"center",padding:36,borderStyle:"dashed"}}>
   <div style={{fontSize:44}}>⬆️</div><p className="mut">اسحب الملفات هنا أو اضغط للرفع — تُخزن في Supabase Storage عند الربط</p>
   <button className="btn" onClick={()=>flash("الرفع يعمل بعد ربط Supabase Storage")}>رفع ملف</button></div></>;
 if(sec==="quizzes")return <><h1>📝 جميع الاختبارات</h1>
  <Stats items={[["📝","اختبارات",12],["❓","أسئلة",store.quiz.questions.length+180],["🎓","محاولات","3,420"],["📊","متوسط الدرجة","78%"]]}/>
  <div className="card" style={{marginTop:18,overflowX:"auto"}}><table><thead><tr><th>الاختبار</th><th>الدورة</th><th>الأسئلة</th><th>المحاولات</th><th>متوسط الدرجة</th><th>الحالة</th></tr></thead>
  <tbody>{[[store.quiz.title,"العربية القرآنية",5,"1,240","82%"],[ "اختبار أحكام النون","التجويد",10,"860","76%"],["اختبار النحو الشامل","النحو الميسّر",15,"640","71%"]].map(([t,c,n,a,s]:any)=>
   <tr key={t}><td><b>{t}</b></td><td>{c}</td><td>{n}</td><td>{a}</td><td>{s}</td><td><span className="badge">منشور</span></td></tr>)}</tbody></table></div>
  <AddForm title="اختبار جديد" fields={["عنوان الاختبار","الدورة","درجة النجاح %"]} onAdd={()=>flash("تم إنشاء الاختبار")}/></>;
 if(sec==="qbank")return <QBank store={store} flash={flash}/>;
 if(sec==="qresults")return <><h1>📊 نتائج الاختبارات</h1>
  <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الطالب</th><th>الاختبار</th><th>النتيجة</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>
  {[...state.quizResults.map((r:any)=>[state.user.name,r.quiz,`${r.score}/${r.total}`,r.date]),
    ["مريم خالد",store.quiz.title,"45/50","2026-12-12"],["يوسف أحمد","اختبار أحكام النون","38/50","2026-12-11"]].map(([n,t,s,d]:any,i:number)=>
   <tr key={i}><td><b>{n}</b></td><td>{t}</td><td>{s}</td><td>{d}</td><td><span className="badge">ناجح</span></td></tr>)}
  </tbody></table></div></>;
 if(sec==="assignments")return <Assignments store={store} flash={flash} role={role}/>;
 if(sec==="progress")return <><h1>📈 تقدم الطلاب</h1>
  <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الطالب</th><th>الدورة</th><th>التقدم</th><th>الدرجة</th><th>آخر نشاط</th></tr></thead><tbody>
  {[["مريم خالد","العربية القرآنية",72,"92%","اليوم"],["يوسف أحمد","التجويد",45,"85%","أمس"],["سارة محمود","النحو الميسّر",18,"—","قبل 3 أيام"]].map(([n,c,p,g,a]:any)=>
   <tr key={n}><td><b>{n}</b></td><td>{c}</td><td style={{minWidth:160}}><div className="bar"><i style={{width:p+"%"}}/></div>{p}%</td><td>{g}</td><td>{a}</td></tr>)}
  </tbody></table></div></>;
 if(sec==="messages")return <Messages store={store} flash={flash}/>;
 if(sec==="notifications")return <><h1>🔔 الإشعارات</h1>
  {["🎥 حصتك المباشرة غدًا 7 مساءً","🏆 أكملت وحدة جديدة، أحسنت!","📢 خصم 20% بكود LIGHT20","💬 رسالة جديدة من مدرّسك"].map(n=>
  <div className="card" key={n} style={{marginBottom:10}}>{n}</div>)}</>;
 if(sec==="ai")return <><h1>🤖 أدوات الذكاء الاصطناعي</h1>
  <div className="grid g3">{[["✍️","مساعد المحتوى","صياغة أوصاف الدروس والأهداف"],["❓","منشئ الاختبارات","توليد أسئلة من نص الدرس"],["📊","تحليل الأداء","رؤى عن تقدم الطلاب ونقاط الضعف"]].map(([e,t,d])=>
   <div className="card" key={t}><div style={{fontSize:42}}>{e}</div><h3>{t}</h3><p className="mut">{d}</p>
   <button className="btn ghost small" onClick={()=>flash("أدوات الذكاء الاصطناعي تُفعّل بمفتاح API من الإعدادات")}>فتح الأداة</button></div>)}</div></>;
 if(sec==="earnings")return <><h1>💰 الأرباح</h1>
  <Stats items={[["💵","رصيد متاح","8,240 ج.م"],["⏳","معلّقة","1,120 ج.م"],["🏦","إجمالي مسحوب","32,500 ج.م"],["📈","إجمالي الأرباح","41,860 ج.م"]]}/>
  <div className="grid g2" style={{marginTop:18}}>
   <div className="card"><h3>أرباح آخر 6 أشهر</h3><Bars data={[["يوليو",4200],["أغسطس",5100],["سبتمبر",6300],["أكتوبر",7800],["نوفمبر",9200],["ديسمبر",12480]]}/></div>
   <div className="card"><h3>طلب سحب</h3><label>المبلغ</label><input type="number" placeholder="0"/>
    <label>طريقة الاستلام</label><select><option>تحويل بنكي</option><option>محفظة إلكترونية</option></select>
    <button className="btn" style={{marginTop:14}} onClick={()=>flash("تم إرسال طلب السحب للإدارة")}>طلب سحب</button></div>
  </div>
  <div className="card" style={{marginTop:18,overflowX:"auto"}}><h3>سجل المعاملات</h3>
   <table><thead><tr><th>التاريخ</th><th>النوع</th><th>الوصف</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody>
   {[["2026-12-10","بيع دورة","العربية القرآنية","349 ج.م","مكتمل"],["2026-12-08","اشتراك","حصة من الخطة السنوية","1,680 ج.م","مكتمل"],["2026-12-01","سحب","تحويل بنكي","5,000 ج.م","تم"]].map(r=>
    <tr key={r[0]+r[2]}>{r.map((c,i)=><td key={i}>{c}</td>)}</tr>)}
   </tbody></table></div></>;
 if(sec==="wishlist"){const list=courses.filter((c:any)=>state.wishlist.includes(c.id));
  return <><h1>❤️ المفضلة</h1>{list.length?<div className="grid g3">{list.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
   :<div className="card" style={{textAlign:"center",padding:44}}><div style={{fontSize:48}}>🤍</div>
    <p className="mut">لا توجد دورات في المفضلة بعد — اضغط القلب على أي دورة</p>
    <Link className="btn" href="/courses">تصفح الدورات</Link></div>}</>;}
 if(sec==="profile")return <Profile store={store} flash={flash}/>;
 if(sec==="help")return <><h1>🆘 مركز المساعدة</h1>
  {[["كيف أنشئ دورة جديدة؟","من إدارة الدورات ← إنشاء دورة، واتبع المعالج من 7 خطوات."],
    ["كيف أجدول حصة مباشرة؟","من حصص مباشرة ← جدولة حصة، وأدخل رابط الاجتماع."],
    ["متى تصلني أرباحي؟","طلبات السحب تُراجع خلال 3 أيام عمل."]].map(([q,a])=>
   <details className="card" key={q} style={{marginBottom:10}}><summary>{q}</summary><p className="mut" style={{lineHeight:1.9}}>{a}</p></details>)}
  <Link className="btn" href="/contact">تواصل مع الدعم</Link></>;
 const GEN:any={
  paths:["🛤️ مسارات التعلم","مسار العربية القرآنية: من الحروف إلى إعراب الآيات في 4 مراحل متدرجة.","ابدأ المسار"],
  myschedule:["🗓️ جدولي","حصصك المحجوزة القادمة تظهر هنا مع روابط الاجتماع.","تصفح الحصص"],
  recordings:["⏺️ تسجيلات الحصص","تسجيلات الحصص المباشرة التي حضرتها، متاحة للمشتركين.","مشاهدة"],
  attendance:["✅ الحضور","سجل حضورك في الحصص المباشرة ونسبة التزامك.","عرض السجل"],
  quizzes2:["📝 اختباراتي","نتائج اختباراتك السابقة ومتوسط درجاتك من دوراتك.","عرض النتائج"],
  leaderboard:["🏆 لوحة الشرف","أوائل الطلاب هذا الشهر بالنقاط وسلاسل التعلم.","عرض الترتيب"],
  library:["📖 مكتبتي","الكتب التي اشتريتها أو أضفتها لمكتبتك.","تصفح الكتب"],
  planner:["🗂️ المخطط والأهداف","حدد هدفك الأسبوعي وتابع سلسلة أيام التعلم والتحديات اليومية.","حفظ الهدف"],
  notes:["🗒️ ملاحظاتي والمفضلة","كل ملاحظاتك وعلاماتك المرجعية من الدروس في مكان واحد.","ملاحظة جديدة"],
  calendar:["📅 التقويم","حصصك ومواعيد تسليم الواجبات والاختبارات.","إضافة تذكير"],
  achievements:["🏅 إنجازاتي وشاراتي","نقاطك وشاراتك وسلسلة تعلمك الحالية وتحديات الأسبوع.","عرض الشارات"],
  analytics2:["📈 تقدمي وتحليلاتي","دقائق التعلم والدروس المكتملة وتقدمك في كل دورة.","عرض التحليلات"],
  cart:["🛒 سلة الشراء","راجع بنودك وطبّق كوبون الخصم ثم أكمل الدفع.","إتمام الشراء"],
  refunds:["↩️ طلبات الاسترداد","قدّم طلب استرداد وتابع حالته؛ يصل الطلب إلى بريد الإدارة.","طلب استرداد"],
  paymethods:["💳 طرق الدفع","PayPal، تحويل بنكي، فودافون كاش، فوري، أورانج كاش، وبطاقات Visa/Mastercard.","إضافة طريقة دفع"],
  community:["👥 المجتمع والمنتديات","مجموعات نقاش الطلاب ومنتديات الدورات وتقييماتك.","فتح المجتمع"],
  tickets:["🎫 تذاكر الدعم","تذاكرك السابقة وردود فريق الدعم.","تذكرة جديدة"],
  apply:["🧑‍🏫 التقديم كمحاضر","شارك خبرتك مع طلاب الأكاديمية؛ يصل طلبك إلى بريد الإدارة.","إرسال الطلب"],
 };
 if(GEN[sec]){const [title,desc,cta]=GEN[sec];
  return <><h1>{title}</h1><div className="card">
   {sec==="achievements"&&<Stats items={[["⭐","نقاطي","1,240"],["🏅","شاراتي",8],["🔥","سلسلة التعلم","6 أيام"],["🎯","تحدي الأسبوع","3/5"]]}/>}
   {sec==="analytics2"&&<Bars data={[["السبت",45],["الأحد",60],["الاثنين",30],["الثلاثاء",75],["الأربعاء",50],["الخميس",90],["الجمعة",40]]}/>}
   {sec==="leaderboard"&&<table><tbody>{[["مريم خالد","2,480"],["يوسف أحمد","2,310"],["أنت","1,240"]].map(([n,s],i)=>
    <tr key={n}><td>{["🥇","🥈","🥉"][i]} <b>{n}</b></td><td>{s} نقطة</td></tr>)}</tbody></table>}
   <p className="mut" style={{lineHeight:1.9}}>{desc}</p>
   {sec==="cart"
    ?<Link className="btn amber" href="/checkout">إتمام الشراء والدفع ←</Link>
    :<button className="btn" onClick={()=>flash("تم الحفظ — يصل إشعار للإدارة عند الحاجة")}>{cta}</button>}
  </div></>;}
 return <div className="card"><h2>قسم قيد التطوير</h2><p className="mut">هذا القسم ضمن خطة المنصة وسيُفعّل قريبًا.</p></div>;
}

function Gateways({flash}:any){
 const [gws,setGws]=useState([
  ["PayPal","دفع دولي بالدولار",true,"بريد حساب PayPal"],
  ["تحويل بنكي","حساب بنكي محلي/دولي",true,"بيانات الحساب البنكي"],
  ["Visa / Mastercard","بطاقات بنكية عبر Stripe/Paymob",false,"مفتاح API (في Vercel Env)"],
  ["فودافون كاش","محفظة إلكترونية مصرية",false,"رقم المحفظة"],
  ["فوري Fawry","دفع نقدي بكود مرجعي",false,"كود التاجر"],
  ["أورانج كاش","محفظة إلكترونية مصرية",false,"رقم المحفظة"],
 ]);
 return <><h1>🏦 بوابات الدفع</h1>
 <p className="mut">فعّل أو عطّل كل بوابة واملأ بياناتها. المفاتيح السرية تُحفظ في متغيرات بيئة Vercel فقط، لا داخل الكود.</p>
 <div className="grid g2">{gws.map(([name,desc,on,field]:any,i)=>
  <div className="card" key={name}><div className="row between"><h3>{name}</h3>
   <button className={on?"btn small":"btn ghost small"} onClick={()=>{const g=[...gws];g[i]=[name,desc,!on,field];setGws(g);flash(on?"تم تعطيل "+name:"تم تفعيل "+name);}}>
    {on?"✅ مفعّلة":"تفعيل"}</button></div>
   <p className="mut">{desc}</p><label>{field}</label><input placeholder={field}/>
   <button className="btn ghost small" style={{marginTop:10}} onClick={()=>flash("تم حفظ إعدادات "+name)}>حفظ</button>
  </div>)}</div></>;
}
function AddForm({title,fields,onAdd}:any){
 const [vals,setVals]=useState<string[]>(fields.map(()=>""));
 return <form className="card" style={{marginTop:20}} onSubmit={e=>{e.preventDefault();onAdd(vals);setVals(fields.map(()=>""));}}>
  <h3>➕ {title}</h3>
  <div className="grid g2">{fields.map((f:string,i:number)=><span key={f}><label>{f}</label>
   <input required={i===0} value={vals[i]} onChange={e=>{const v=[...vals];v[i]=e.target.value;setVals(v);}}/></span>)}</div>
  <button className="btn" style={{marginTop:14}}>حفظ</button></form>;
}
function Announcements({store,flash}:any){
 const [t,setT]=useState(""); const [b,setB]=useState("");
 return <><h1>📢 الإعلانات</h1>
  {store.state.announcements.map((a:any)=><div className="card" key={a.id} style={{marginBottom:12}}><b>{a.title}</b><p className="mut">{a.body}</p></div>)}
  <form className="card" onSubmit={e=>{e.preventDefault();store.addAnnouncement(t,b);setT("");setB("");flash("تم نشر الإعلان");}}>
   <h3>إعلان جديد</h3><label>العنوان</label><input required value={t} onChange={e=>setT(e.target.value)}/>
   <label>النص</label><textarea required rows={3} value={b} onChange={e=>setB(e.target.value)}/>
   <button className="btn" style={{marginTop:12}}>نشر الإعلان</button></form></>;
}
function Coupons({store,flash}:any){
 const [code,setCode]=useState(""); const [d,setD]=useState(10);
 return <><h1>🎟️ الكوبونات والتسويق</h1>
  <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الكود</th><th>الخصم</th><th>الاستخدامات</th><th>الحالة</th></tr></thead>
  <tbody>{store.state.coupons.map((c:any)=><tr key={c.id}><td><b dir="ltr">{c.code}</b></td><td>{c.discount}%</td><td>{c.uses}</td>
   <td><span className="badge">{c.active?"نشط":"متوقف"}</span></td></tr>)}</tbody></table></div>
  <form className="card" style={{marginTop:18}} onSubmit={e=>{e.preventDefault();store.addCoupon(code.toUpperCase(),d);setCode("");flash("تم إنشاء الكوبون");}}>
   <h3>كوبون جديد</h3><div className="grid g2">
   <span><label>الكود</label><input required value={code} onChange={e=>setCode(e.target.value)} placeholder="WELCOME10"/></span>
   <span><label>نسبة الخصم %</label><input type="number" min={1} max={90} value={d} onChange={e=>setD(+e.target.value)}/></span></div>
   <button className="btn" style={{marginTop:14}}>إنشاء الكوبون</button></form>
  <div className="card" style={{marginTop:18}}><h3>🔗 برنامج الإحالة</h3>
   <p className="mut">رابطك: <b dir="ltr">arabiclightacademy.com/r/demo</b> — اكسب 15% عن كل طالب يسجل من رابطك. إحالاتك: 23 · أرباح الإحالة: 1,840 ج.م</p></div></>;
}
function QBank({store,flash}:any){
 const [qs,setQs]=useState<any[]>(store.quiz.questions);
 const [q,setQ]=useState(""); const [opts,setOpts]=useState(""); const [ans,setAns]=useState(0);
 return <><h1>❓ بنك الأسئلة</h1>
  <Stats items={[["❓","إجمالي الأسئلة",qs.length+180],["🗂️","البنوك",6],["🔁","الاستخدامات","3,420"],["🎯","متوسط النقاط",10]]}/>
  <div className="card" style={{marginTop:18}}><h3>أسئلة بنك العربية القرآنية</h3>
   {qs.map((x:any,i:number)=><div key={i} style={{borderBottom:"1px solid var(--line)",padding:"10px 0"}}>
    <b>{i+1}. {x.q}</b> <span className="badge">{x.points} نقاط</span>
    <p className="mut">{x.options.map((o:string,oi:number)=><span key={oi}>{oi===x.answer?"✅":"○"} {o} &nbsp;</span>)}</p></div>)}
  </div>
  <form className="card" style={{marginTop:18}} onSubmit={e=>{e.preventDefault();
    setQs([...qs,{q,options:opts.split("،").map(s=>s.trim()).filter(Boolean),answer:ans,points:10}]);
    setQ("");setOpts("");flash("تمت إضافة السؤال إلى البنك");}}>
   <h3>سؤال جديد</h3><label>نص السؤال</label><input required value={q} onChange={e=>setQ(e.target.value)}/>
   <label>الاختيارات (افصل بينها بفاصلة عربية ،)</label><input required value={opts} onChange={e=>setOpts(e.target.value)} placeholder="اختيار أول، اختيار ثانٍ، اختيار ثالث"/>
   <label>رقم الإجابة الصحيحة (يبدأ من 0)</label><input type="number" min={0} max={5} value={ans} onChange={e=>setAns(+e.target.value)}/>
   <button className="btn" style={{marginTop:14}}>إضافة السؤال</button></form></>;
}
function Assignments({store,flash,role}:any){
 const [text,setText]=useState("");
 return <><h1>✍️ الواجبات</h1>
  <Stats items={[["✍️","إجمالي الواجبات",8],["🟢","نشطة",3],["📥","تسليمات",214],["⏳","بانتظار المراجعة",store.state.submissions.length+9]]}/>
  <div className="card" style={{marginTop:18,overflowX:"auto"}}><table><thead><tr><th>الواجب</th><th>الدورة</th><th>الموعد النهائي</th><th>النقاط</th><th>الحالة</th></tr></thead>
  <tbody>{store.state.assignments.map((a:any)=><tr key={a.id}><td><b>{a.title}</b></td><td>{a.course}</td><td>{a.due}</td><td>{a.points}</td>
   <td><span className="badge">{a.status}</span></td></tr>)}</tbody></table></div>
  {role==="student"
   ?<form className="card" style={{marginTop:18}} onSubmit={e=>{e.preventDefault();store.submitAssignment(text);setText("");flash("تم تسليم الواجب، بالتوفيق!");}}>
     <h3>تسليم واجب: إعراب آيات من سورة الفاتحة</h3>
     <textarea required rows={6} value={text} onChange={e=>setText(e.target.value)} placeholder="اكتب إعرابك هنا…"/>
     <button className="btn" style={{marginTop:12}}>تسليم الواجب</button>
     {store.state.submissions.map((s:any)=><p key={s.id} className="mut">📥 سُلّم في {s.date} — {s.status}</p>)}
    </form>
   :<AddForm title="واجب جديد" fields={["عنوان الواجب","الدورة","الموعد النهائي","النقاط"]} onAdd={()=>flash("تم إنشاء الواجب")}/>}</>;
}
function Messages({store,flash}:any){
 const [text,setText]=useState(""); const [sent,setSent]=useState<string[]>([]);
 return <><h1>✉️ الرسائل</h1>
  <div className="tabs"><button className="on">الكل</button><button>غير مقروءة</button><button>مؤرشفة</button></div>
  <div className="card">
   {store.state.messages.map((m:any)=><div key={m.id} style={{borderBottom:"1px solid var(--line)",padding:"12px 0"}}>
    <b>{m.from}</b>{!m.read&&<span className="badge amber">جديدة</span>}<p className="mut">{m.text}</p></div>)}
   {sent.map((s,i)=><div key={i} style={{padding:"12px 0",textAlign:"left"}}><span className="badge">أنت</span><p>{s}</p></div>)}
   <form className="row" style={{marginTop:14}} onSubmit={e=>{e.preventDefault();setSent([...sent,text]);setText("");flash("تم إرسال الرسالة");}}>
    <input className="grow" required value={text} onChange={e=>setText(e.target.value)} placeholder="اكتب رسالتك…"/>
    <button className="btn">إرسال</button></form>
  </div></>;
}
function Settings({store,flash}:any){
 const [s,setS]=useState(store.state.settings);
 return <><h1>⚙️ الإعدادات العامة وهوية العلامة</h1>
  <form className="card" onSubmit={e=>{e.preventDefault();store.saveSettings(s);flash("تم حفظ الإعدادات");}}>
   <div className="grid g2">
    <span><label>اسم الموقع</label><input value={s.siteName} onChange={e=>setS({...s,siteName:e.target.value})}/></span>
    <span><label>الشعار النصي</label><input value={s.tagline} onChange={e=>setS({...s,tagline:e.target.value})}/></span>
    <span><label>اللون الأساسي</label><input type="color" value={s.primary} onChange={e=>setS({...s,primary:e.target.value})} style={{height:48}}/></span>
    <span><label>لون التمييز</label><input type="color" value={s.accent} onChange={e=>setS({...s,accent:e.target.value})} style={{height:48}}/></span>
    <span><label>العملة</label><select value={s.currency} onChange={e=>setS({...s,currency:e.target.value})}>
     <option>ج.م</option><option>ر.س</option><option>$</option></select></span>
    <span><label>بريد إشعارات الإدارة 📧</label><input type="email" value={s.notificationEmail||"arabiclightacademy@gmail.com"} onChange={e=>setS({...s,notificationEmail:e.target.value})}/></span>
    <span><label>لغة الموقع الافتراضية</label><select><option>العربية</option><option>English</option></select></span>
   </div>
   <button className="btn" style={{marginTop:16}}>حفظ الإعدادات</button>
  </form></>;
}
function Profile({store,flash}:any){
 const [tab,setTab]=useState("personal");
 return <><h1>👤 الملف الشخصي</h1>
  <div className="tabs">{[["personal","معلومات شخصية"],["pro","معلومات مهنية"],["social","الروابط الاجتماعية"],["security","الأمان"],["notif","الإشعارات"]].map(([k,l])=>
   <button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>{l}</button>)}</div>
  <form className="card" onSubmit={e=>{e.preventDefault();flash("تم حفظ الملف الشخصي");}}>
   <div className="row"><span style={{fontSize:64}}>{store.state.user.emoji}</span>
    <button type="button" className="btn ghost small" onClick={()=>flash("رفع الصورة يعمل بعد ربط Supabase Storage")}>تغيير الصورة</button></div>
   {tab==="personal"&&<div className="grid g2">
    <span><label>الاسم الأول</label><input defaultValue={store.state.user.name.split(" ")[0]}/></span>
    <span><label>الاسم الأخير</label><input defaultValue={store.state.user.name.split(" ").slice(1).join(" ")}/></span>
    <span><label>البريد الإلكتروني</label><input defaultValue={store.state.user.email}/></span>
    <span><label>الهاتف</label><input placeholder="+20…"/></span>
    <span><label>تاريخ الميلاد</label><input type="date"/></span>
    <span><label>الجنس</label><select><option>ذكر</option><option>أنثى</option></select></span>
    <span><label>اللغة المفضلة</label><select><option>العربية</option><option>English</option></select></span>
    <span><label>المدينة / الدولة</label><input placeholder="القاهرة، مصر"/></span>
    <span style={{gridColumn:"1/-1"}}><label>نبذة عني</label><textarea rows={3}/></span></div>}
   {tab==="pro"&&<div className="grid g2">
    <span><label>التخصص</label><input placeholder="العربية القرآنية"/></span>
    <span><label>سنوات الخبرة</label><input type="number"/></span>
    <span><label>المؤهل</label><input placeholder="ليسانس لغة عربية"/></span>
    <span><label>جهة العمل</label><input/></span></div>}
   {tab==="social"&&<div className="grid g2">
    {["الموقع الشخصي","فيسبوك","تويتر / X","لينكدإن","يوتيوب"].map(s=><span key={s}><label>{s}</label><input placeholder="https://…"/></span>)}</div>}
   {tab==="security"&&<div className="grid g2">
    <span><label>كلمة المرور الحالية</label><input type="password"/></span>
    <span><label>كلمة المرور الجديدة</label><input type="password"/></span></div>}
   {tab==="notif"&&<div>
    {["إشعارات الحصص المباشرة","رسائل جديدة","إعلانات الأكاديمية","تذكير بالواجبات"].map(n=>
     <label key={n} style={{fontWeight:500}}><input type="checkbox" defaultChecked style={{width:"auto"}}/> {n}</label>)}</div>}
   <button className="btn" style={{marginTop:16}}>حفظ التغييرات</button>
  </form></>;
}
function CourseWizard({store,flash,setSec}:any){
 const steps=["المعلومات الأساسية","المحتوى التعليمي","المنهج الدراسي","التسعير","الوسائط","إعدادات متقدمة","المراجعة والنشر"];
 const [step,setStep]=useState(0);
 const [f,setF]=useState({title:"",titleEn:"",desc:"",descEn:"",cat:categories[0],level:"مبتدئ",lang:"العربية",price:399,oldPrice:599,unit:"",lesson:"",video:""});
 const set=(k:string,v:any)=>setF({...f,[k]:v});
 const publish=(status:string)=>{
  store.addCourse({id:"c"+Date.now(),title:f.title||"دورة جديدة",titleEn:f.titleEn,cat:f.cat,level:f.level,
   price:+f.price,oldPrice:+f.oldPrice,rating:5,reviews:0,students:0,instructor:"i1",emoji:"📚",color:"#0f766e",
   status,featured:false,desc:f.desc||"وصف الدورة",learn:["هدف تعليمي أول","هدف تعليمي ثانٍ"],
   units:[{id:"u"+Date.now(),title:f.unit||"الوحدة الأولى",lessons:[{id:"l"+Date.now(),title:f.lesson||"الدرس الأول",duration:"10:00",type:"video"}]}]});
  flash(status==="published"?"تم نشر الدورة بنجاح 🎉":"تم حفظ المسودة"); setSec("courses");
 };
 return <><h1>➕ إنشاء دورة جديدة</h1>
  <div className="tabs">{steps.map((s,i)=><button key={s} className={step===i?"on":""} disabled={i>0&&!f.title}
   onClick={()=>setStep(i)}>{i+1}. {s}</button>)}</div>
  <div className="card">
   {step===0&&<><h3>المعلومات الأساسية</h3>
    <div className="grid g2">
     <span><label>الصورة المصغرة (PNG/JPG/WebP حتى 5MB)</label><input type="file" accept="image/*"/></span>
     <span><label>فيديو تعريفي (يوتيوب/فيميو أو رفع حتى 100MB)</label><input placeholder="https://youtube.com/…" value={f.video} onChange={e=>set("video",e.target.value)}/></span>
     <span><label>عنوان الدورة بالعربية *</label><input required value={f.title} onChange={e=>set("title",e.target.value)} placeholder="مثال: العربية القرآنية من الصفر"/></span>
     <span><label>Course title (English)</label><input value={f.titleEn} onChange={e=>set("titleEn",e.target.value)}/></span>
     <span><label>التصنيف</label><select value={f.cat} onChange={e=>set("cat",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></span>
     <span><label>المستوى</label><select value={f.level} onChange={e=>set("level",e.target.value)}><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select></span>
     <span><label>لغة التدريس</label><select value={f.lang} onChange={e=>set("lang",e.target.value)}><option>العربية</option><option>English</option><option>العربية + English</option></select></span>
    </div>
    <label>وصف قصير بالعربية</label><textarea rows={2} value={f.desc} onChange={e=>set("desc",e.target.value)}/>
    <label>Short description (English)</label><textarea rows={2} value={f.descEn} onChange={e=>set("descEn",e.target.value)}/></>}
   {step===1&&<><h3>المحتوى التعليمي</h3>
    <label>ماذا سيتعلم الطلاب؟ (كل هدف في سطر)</label><textarea rows={4} placeholder={"قراءة الآيات بثقة\nأهم الكلمات القرآنية"}/>
    <label>المتطلبات السابقة</label><textarea rows={2}/>
    <label>الفئة المستهدفة</label><textarea rows={2}/></>}
   {step===2&&<><h3>المنهج الدراسي</h3>
    <label>عنوان الوحدة الأولى</label><input value={f.unit} onChange={e=>set("unit",e.target.value)} placeholder="الوحدة الأولى: …"/>
    <label>عنوان الدرس الأول</label><input value={f.lesson} onChange={e=>set("lesson",e.target.value)} placeholder="الدرس الأول: …"/>
    <p className="mut">يمكنك إضافة وحدات ودروس واختبارات أخرى بعد الحفظ من باني المنهج.</p></>}
   {step===3&&<><h3>التسعير</h3><div className="grid g2">
    <span><label>السعر (ج.م)</label><input type="number" value={f.price} onChange={e=>set("price",e.target.value)}/></span>
    <span><label>السعر قبل الخصم</label><input type="number" value={f.oldPrice} onChange={e=>set("oldPrice",e.target.value)}/></span>
    <span><label>مشمولة في خطة الاشتراك؟</label><select><option>نعم</option><option>لا</option></select></span></div></>}
   {step===4&&<><h3>الوسائط</h3>
    <label>غلاف الدورة</label><input type="file" accept="image/*"/>
    <label>ملفات قابلة للتحميل (PDF)</label><input type="file" multiple/></>}
   {step===5&&<><h3>إعدادات متقدمة</h3>
    <label style={{fontWeight:500}}><input type="checkbox" defaultChecked style={{width:"auto"}}/> إصدار شهادة عند الإتمام</label>
    <label style={{fontWeight:500}}><input type="checkbox" defaultChecked style={{width:"auto"}}/> السماح بالتعليقات والنقاش</label>
    <label style={{fontWeight:500}}><input type="checkbox" style={{width:"auto"}}/> دورة مميزة في الصفحة الرئيسية</label></>}
   {step===6&&<><h3>المراجعة والنشر</h3>
    <p>📚 <b>{f.title||"—"}</b> · {f.cat} · {f.level} · {f.price} ج.م</p>
    <p className="mut">{f.desc||"بدون وصف قصير"}</p>
    <p>🧩 {f.unit||"الوحدة الأولى"} ← 🎬 {f.lesson||"الدرس الأول"}</p></>}
   <div className="row between" style={{marginTop:22}}>
    <button className="btn ghost" disabled={step===0} onClick={()=>setStep(step-1)}>→ السابق</button>
    <span className="row">
     <button className="btn ghost" onClick={()=>publish("draft")}>حفظ كمسودة</button>
     {step<6?<button className="btn" disabled={step===0&&!f.title} onClick={()=>setStep(step+1)}>التالي ←</button>
      :<button className="btn amber" onClick={()=>publish("published")}>🚀 نشر الدورة</button>}
    </span>
   </div>
  </div></>;
}

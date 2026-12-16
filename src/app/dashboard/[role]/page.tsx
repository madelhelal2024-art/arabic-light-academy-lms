"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { useStore, courseProgress } from "@/lib/store";
import { categories, seedBooks, seedLive, plans, instructors } from "@/lib/seed";
import { meetingPath, newRoomSlug, sanitizeRoom, teacherRoom } from "@/lib/meeting";
import { Bars, CourseCard, inst } from "@/components/ui";
import { PROGRAMS, LEVELS, TRIAL_STATUS } from "@/lib/trial";

const MENUS:any={
 admin:[["الرئيسية",[["overview","grid","لوحة التحكم"]]],
 ["المستخدمون",[["users","users","كل المستخدمين"],["students","grad","الطلاب"],["instructors","teach","المحاضرون"]]],
 ["المحتوى والدورات",[["courses","book","الدورات"],["builder","layers","باني المنهج (الوحدات والدروس والاختبارات)"],["categories","tag","التصنيفات"],["bundles","gift","الحزم والباقات"],["books","lib","الكتب"],["certificates","cert","الشهادات وقوالبها"]]],
 ["التشغيل",[["trials","cal","الحصص التجريبية"],["enrollments","pen","التسجيلات"],["live","video","الحصص المباشرة"],["reviews","star","التقييمات"],["announcements","mega","الإعلانات"]]],
 ["المال والمدفوعات",[["payments","card","المدفوعات"],["manual","wallet","المدفوعات اليدوية"],["plans","crown","خطط الاشتراك"],["coupons","ticket","الكوبونات"],["reports","chart","التقارير"]]],
 ["الموقع والإعدادات",[["sitebuilder","globe","منشئ الموقع ومحرر الصفحات"],["gateways","bank","بوابات الدفع"],["settings","gear","الإعدادات العامة والهوية والألوان"]]]],
 instructor:[["الرئيسية",[["overview","grid","لوحة التحكم"]]],
 ["إدارة الدورات",[["courses","book","جميع الدورات"],["create","plus","إنشاء دورة جديدة"],["featured","star","دورات مميزة"],["drafts","pen","دورات مسودة"],["paths","path","مسارات تعلم"],["bundles","gift","حزم دورات"]]],
 ["الدروس والوحدات",[["units","layers","جميع الوحدات"],["lessons","film","جميع الدروس"],["newlesson","plus","درس جديد"],["media","image","مكتبة الوسائط"],["resources","clip","إدارة الموارد"]]],
 ["الاختبارات",[["quizzes","quiz","جميع الاختبارات"],["newquiz","plus","اختبار جديد"],["qbank","help","بنك الأسئلة"],["qresults","chart","نتائج الاختبارات"],["certificates","cert","إدارة الشهادات"]]],
 ["الواجبات",[["assignments","assign","جميع الواجبات"],["newassign","plus","واجب جديد"],["submissions","inbox","تسليمات بانتظار المراجعة"]]],
 ["الكتب",[["books","lib","جميع الكتب"],["addbook","plus","إضافة كتاب"],["mybooks","book","كتبي"]]],
 ["الحصص المباشرة",[["live","video","الحصص المباشرة"],["schedule","cal","جدولة حصة"],["upcoming","cal","الحصص القادمة"],["past","check","الحصص السابقة"]]],
 ["الطلاب",[["students","grad","جميع الطلاب"],["activestudents","users","الطلاب النشطون"],["progress","chart","تقدم الطلاب"],["myenrollments","pen","تسجيلاتي"]]],
 ["الرسائل",[["messages","msg","البريد الوارد"],["sent","send","المرسلة"],["notifications","bell","الإشعارات"],["discussions","forum","المناقشات"],["reviews","star","التقييمات"],["announcements","mega","الإعلانات"]]],
 ["أدوات الذكاء الاصطناعي",[["ai","ai","مساعد المحتوى"],["aiquiz","quiz","منشئ الاختبارات"],["aiperf","chart","تحليل الأداء"]]],
 ["التحليلات",[["analytics","chart","نظرة عامة"],["analyticscourses","book","تحليلات الدورات"],["analyticsstudents","grad","تحليلات الطلاب"],["analyticsrevenue","wallet","تحليلات الإيرادات"],["reports","pen","التقارير"]]],
 ["الأرباح",[["earnings","wallet","نظرة عامة على الأرباح"],["transactions","receipt","المعاملات"],["withdrawals","bank","طلبات السحب"],["payout","gear","إعدادات الصرف"]]],
 ["التسويق",[["marketing","ticket","الكوبونات"],["offers","gift","العروض"],["referral","path","برنامج الإحالة"]]],
 ["الملف الشخصي",[["profile","profile","عرض وتعديل الملف"],["accountsettings","gear","إعدادات الحساب"],["notifsettings","bell","إعدادات الإشعارات"],["security","lock","الأمان"]]],
 ["الدعم",[["help","help","مركز المساعدة"]]]],
 student:[["الرئيسية",[["overview","grid","لوحة التحكم"],["mytrials","cal","حصصي التجريبية"]]],
 ["دوراتي",[["mycourses","book","الدورات المسجلة"],["inprogress","play","قيد التقدم"],["completed","check","المكتملة"],["recommendations","star","التوصيات"],["/courses","globe","تصفح الدورات"]]],
 ["البث المباشر",[["live","video","كل الجلسات"],["schedules","cal","الجداول"],["myschedule","cal","جدولي"],["recordings","film","التسجيلات"],["attendance","check","الحضور"]]],
 ["الكتب",[["library","lib","مكتبتي"],["/books","globe","تصفح الكتب"]]],
 ["الواجبات والاختبارات",[["assignments","assign","جميع الواجبات"],["pendingassign","clock","واجبات معلقة"],["quizzes2","quiz","جميع الاختبارات"],["quizresults","chart","نتائجي"],["leaderboard","trophy","لوحة الشرف"]]],
 ["مسارات التعلم",[["paths","path","مسارات التعلم"]]],
 ["أدوات الدراسة",[["planner","planner","المخطط"],["goals","target","الأهداف"],["reminders","bell","التذكيرات"],["notes","note","الملاحظات والعلامات المرجعية"],["calendar","cal","التقويم"]]],
 ["التسوق",[["cart","cart","سلة الشراء"],["wishlist","heart","المفضلة"]]],
 ["المجتمع والتواصل",[["announcements","mega","الإعلانات"],["messages","msg","الرسائل"],["community","forum","المجموعات والمنتديات والمناقشات"],["myreviews","star","تقييماتي"]]],
 ["الإنجازات والتقدم",[["achievements","trophy","الإنجازات"],["badges","cert","الشارات"],["points","star","النقاط"],["analytics2","chart","التقدم والتحليلات"],["activity","chart","نشاطي"],["certificates","cert","شهاداتي"]]],
 ["الفوترة والاشتراكات",[["orders","receipt","سجل الشراء"],["invoices","receipt","الفواتير"],["subscriptions","crown","اشتراكاتي"],["refunds","refund","طلبات الاسترداد"],["paymethods","card","طرق الدفع"]]],
 ["حسابي",[["profile","profile","عرض وتعديل الملف"],["portfolio","lib","معرض أعمالي"],["apply","teach","التقديم كمحاضر"],["settings2","gear","الإعدادات (الحساب والإشعارات والخصوصية والأمان)"],["notifications","bell","الإشعارات"]]],
 ["الدعم",[["tickets","ticket","تذاكري"],["newticket","plus","تذكرة جديدة"],["help","help","مركز المساعدة"]]]],
};
const TITLES:any={admin:"لوحة تحكم المدير",instructor:"لوحة تحكم المحاضر",student:"لوحة الطالب"};

const ICONS:any={
 grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
 users:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
 grad:"M22 9 12 4 2 9l10 5 10-5ZM6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v5",
 teach:"M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1M2 7l10-4 10 4-10 4z",
 book:"M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15ZM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
 lib:"M12 7v14M3 5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2zM21 5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2z",
 layers:"m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5",
 tag:"M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4L12 2ZM7 7h.01",
 gift:"M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7ZM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z",
 cert:"M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8.5 14 7 22l5-3 5 3-1.5-8",
 pen:"M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z",
 video:"m22 8-6 4 6 4V8ZM2 6h14v12H2z",
 film:"M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5",
 star:"m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1L12 2z",
 mega:"m3 11 18-5v12L3 14v-3ZM11.6 16.8a3 3 0 1 1-5.8-1.6",
 card:"M2 8.5h20M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z",
 crown:"m3 7 4.5 4L12 4l4.5 7L21 7l-1.8 11H4.8L3 7ZM5 21h14",
 ticket:"M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6ZM13 5v2M13 11v2M13 17v2",
 chart:"M3 3v18h18M8 17V9M13 17V5M18 17v-7",
 globe:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2a15.3 15.3 0 0 1 0 20 15.3 15.3 0 0 1 0-20z",
 gear:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
 plus:"M12 5v14M5 12h14",
 path:"M6 3v12a3 3 0 0 0 3 3h9M6 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM18 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
 image:"M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 16l5-5 4 4 3-3 6 6M8.5 8.5h.01",
 clip:"m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5",
 quiz:"M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
 help:"M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
 assign:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
 cal:"M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM16 2v4M8 2v4M3 10h18",
 msg:"M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM22 6l-10 7L2 6",
 send:"m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13",
 inbox:"M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z",
 bell:"M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0",
 ai:"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z",
 wallet:"M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5M18 12a2 2 0 0 0 0 4h4v-4z",
 bank:"M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2 3 7h18l-9-5z",
 profile:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
 play:"m6 4 14 8-14 8z",
 check:"M20 6 9 17l-5-5",
 refresh:"M20 12a8 8 0 1 1-2.3-5.6M20 3v4.5h-4.5",
 clock:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2",
 planner:"M8 2v4M16 2v4M3 8h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 16l2 2 4-4",
 target:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
 note:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
 cart:"M2 3h3l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L22 7H6M9 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM20 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
 heart:"M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3.4 1-4.5 2.5C10.9 4 9.3 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z",
 forum:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
 trophy:"M6 9a6 6 0 0 0 12 0V3H6v6ZM6 5H4a2 2 0 0 0 0 4h2M18 5h2a2 2 0 0 1 0 4h-2M12 15v3M8 21h8M10 18h4l.5 3h-5L10 18z",
 receipt:"M5 2h14v20l-2.3-1.5L14.3 22l-2.3-1.5L9.7 22l-2.4-1.5L5 22zM9 7h6M9 11h6M9 15h4",
 refund:"M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
 lock:"M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM8 11V7a4 4 0 0 1 8 0v4",
 search:"M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3",
 menu:"M4 6h16M4 12h16M4 18h16",
 moon:"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
 logout:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
 flame:"M12 22c4.4 0 7-2.8 7-6.5 0-3-2-5.4-3.5-7C14 6.8 13 5 13 2c-3 2-5 4.5-5 7-1-.5-1.8-1.3-2.3-2.5C5 8.3 5 10 5 12c0 5.5 3 10 7 10z",
 bolt:"M13 2 4 14h6l-1 8 9-12h-6l1-8z",
 download:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
 eye:"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
};
function Ico({n,size=19}:{n:string;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink:0}}><path d={ICONS[n]||ICONS.grid}/></svg>;
}
function Avatar({name,size=40}:{name:string;size?:number}){
 return <span aria-hidden="true" style={{width:size,height:size,borderRadius:"50%",background:"linear-gradient(135deg,#e07b39,#6b4429)",color:"#fff",display:"inline-grid",placeItems:"center",fontWeight:800,fontSize:size*0.42,flexShrink:0}}>{(name||"؟").trim().charAt(0)}</span>;
}
const TINTS=[["#f7ead9","#6b4429"],["#fde8d7","#b85c28"],["#e9f0e2","#4d6b35"],["#f6e8f0","#8a4a6b"]];
function StatRow({items}:{items:any[]}){
 return <div className="grid g4">{items.map(([icon,label,val,sub]:any,i:number)=>
 <div className="card ala-stat" key={label}>
 <span className="ala-stat-ico" style={{background:TINTS[i%4][0],color:TINTS[i%4][1]}}><Ico n={icon} size={22}/></span>
 <span><span className="stat">{val}</span><span className="mut" style={{display:"block",fontSize:13.5}}>{label}</span>
 {sub&&<span style={{display:"block",fontSize:12,color:"#b85c28",fontWeight:700}}>{sub}</span>}</span>
 </div>)}</div>;
}
function Empty({icon="book",title,text,cta,onCta,href}:any){
 return <div className="card ala-empty">
 <span className="ala-stat-ico" style={{background:"#f7ead9",color:"#6b4429",width:64,height:64,borderRadius:"50%"}}><Ico n={icon} size={30}/></span>
 <h3>{title}</h3><p className="mut" style={{maxWidth:420,lineHeight:1.9}}>{text}</p>
 {cta&&(href?<Link className="btn" href={href}>{cta}</Link>:<button className="btn" onClick={onCta}>{cta}</button>)}
 </div>;
}
function Stars({n}:{n:number}){
 return <span style={{color:"#e07b39",display:"inline-flex",gap:1}} aria-label={n+" من 5"}>{[1,2,3,4,5].map(i=>
 <svg key={i} width="15" height="15" viewBox="0 0 24 24" fill={i<=n?"currentColor":"none"} stroke="currentColor" strokeWidth="1.8"><path d={ICONS.star}/></svg>)}</span>;
}
const doneLessons=(state:any)=>Object.values(state.progress).filter(Boolean).length;
const pointsOf=(state:any)=>doneLessons(state)*20+state.quizResults.reduce((n:number,r:any)=>n+r.score,0);
const WEEK:[string,number][]=[["السبت",45],["الأحد",60],["الاثنين",30],["الثلاثاء",75],["الأربعاء",50],["الخميس",90],["الجمعة",40]];
const ALA_STYLE=`
.ala-top{position:sticky;top:67px;z-index:30;display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:9px 12px;margin-bottom:18px;box-shadow:0 4px 18px #0000000a;flex-wrap:wrap}
.ala-iconbtn{position:relative;width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--teal);display:grid;place-items:center;cursor:pointer;font-family:inherit}
.ala-iconbtn:hover{background:var(--soft)}
.ala-nbadge{position:absolute;top:-6px;inset-inline-start:-6px;min-width:19px;height:19px;border-radius:99px;background:#e07b39;color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;padding:0 5px}
.ala-search{position:relative;flex:1;min-width:170px;max-width:420px}
.ala-search input{padding-inline-start:38px;padding-inline-end:52px}
.ala-search .ala-sico{position:absolute;inset-inline-start:12px;top:50%;transform:translateY(-50%);color:var(--mut);display:grid}
.ala-kbd{position:absolute;inset-inline-end:10px;top:50%;transform:translateY(-50%);font-size:11px;color:var(--mut);border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;padding:1px 6px;background:var(--soft);direction:ltr}
.ala-pop{position:absolute;top:calc(100% + 8px);inset-inline-end:0;width:250px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 18px 44px #00000026;padding:8px;z-index:60}
.ala-pop button{display:flex;width:100%;gap:10px;align-items:center;background:none;border:0;padding:10px;border-radius:10px;cursor:pointer;font-family:inherit;font-size:14.5px;color:var(--ink);text-align:right}
.ala-pop button:hover{background:var(--soft)}
.ala-stat{display:flex;gap:14px;align-items:center}
.ala-stat-ico{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;flex-shrink:0}
.ala-empty{text-align:center;padding:44px 20px;display:flex;flex-direction:column;align-items:center;gap:4px}
.ala-row{display:flex;gap:14px;align-items:center;padding:13px 0;border-bottom:1px solid var(--line)}
.ala-row:last-child{border-bottom:0}
.ala-thumb{width:64px;height:52px;border-radius:12px;display:grid;place-items:center;color:#fff;flex-shrink:0}
.main table th{background:var(--soft);color:var(--teal);font-size:13px}
.main table th:first-child{border-start-start-radius:10px}.main table th:last-child{border-start-end-radius:10px}
.main table tbody tr:hover{background:color-mix(in srgb,var(--soft) 45%,transparent)}
.side button svg{opacity:.85}.side button.on svg{opacity:1}
.ala-collapsed .side button{justify-content:center;padding:11px 0}
.ala-collapsed .side h4,.ala-collapsed .ala-side-label{display:none}
@media(max-width:860px){.ala-top{top:0}.dash{grid-template-columns:1fr!important}}
`;


export default function Dashboard(){
 const {role}=useParams(); const router=useRouter(); const store=useStore(); const {state}=store;
 const [sec,setSec]=useState("overview"); const [q,setQ]=useState(""); const [msg,setMsg]=useState("");
 const [collapsed,setCollapsed]=useState(false); const [acct,setAcct]=useState(false);
 const searchRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{const h=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();searchRef.current?.focus();}};
 window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);},[]);
 if(!state.user) return <div className="wrap" style={{padding:60}}><style>{ALA_STYLE}</style>
 <Empty icon="lock" title="سجّل الدخول أولًا" text={`استخدم الدخول التجريبي الفوري لتجربة ${TITLES[role as string]||"اللوحة"}`} cta="تسجيل الدخول" href="/login"/></div>;
 // With real accounts, each user only opens the dashboard of their own role.
 if(store.supabaseEnabled&&state.user.role!==role) return <div className="wrap" style={{padding:60}}><style>{ALA_STYLE}</style>
 <Empty icon="lock" title="هذه اللوحة غير متاحة لحسابك" text="انتقل إلى لوحة حسابك لمتابعة دروسك وحجوزاتك." cta="لوحة حسابي" href={`/dashboard/${state.user.role}`}/></div>;
 const menu=MENUS[role as string]||MENUS.student;
 const flash=(m:string)=>{setMsg(m);setTimeout(()=>setMsg(""),3500);};
 const go=(k:string)=>{if(k.startsWith("/"))router.push(k);else setSec(k);};
 const unread=state.messages.filter((m:any)=>!m.read).length+state.announcements.length;
 const firstMatch=menu.flatMap(([,items]:any)=>items).find((i:any)=>q&&i[2].includes(q));
 return <div className={"dash"+(collapsed?" ala-collapsed":"")} style={{gridTemplateColumns:collapsed?"78px 1fr":"270px 1fr"}}>
 <style>{ALA_STYLE}</style>
 <aside className="side">
 <div className="row" style={{padding:"2px 6px 12px",flexWrap:"nowrap"}}>
 <span style={{width:42,height:42,borderRadius:12,background:"linear-gradient(135deg,#e07b39,#b85c28)",display:"grid",placeItems:"center",color:"#fff",flexShrink:0}}><Ico n="lib" size={24}/></span>
 <span className="ala-side-label"><b style={{fontFamily:"Cairo"}}>Arabic Light Academy</b>
 <span className="mut" style={{display:"block",fontSize:11.5}}>Arabic Light Academy</span></span>
 </div>
 {!collapsed&&<div className="ala-search" style={{maxWidth:"none",margin:"2px 0 8px"}}>
 <span className="ala-sico"><Ico n="search" size={17}/></span>
 <input placeholder="بحث في القائمة…" value={q} onChange={e=>setQ(e.target.value)}
 onKeyDown={e=>{if(e.key==="Enter"&&firstMatch){go(firstMatch[0]);setQ("");}}}/>
 <span className="ala-kbd">⌘K</span></div>}
 {menu.map(([group,items]:any)=>{
 const shown=items.filter((i:any)=>i[2].includes(q));
 if(!shown.length)return null;
 return <div key={group}><h4>{group}</h4>
 {shown.map(([k,icon,label]:any)=>
 <button key={k} title={label} className={sec===k?"on":""} onClick={()=>go(k)}>
 <Ico n={icon}/><span className="ala-side-label">{label}</span></button>)}
 </div>;})}
 {q&&!firstMatch&&<p className="mut ala-side-label" style={{padding:"8px 10px",fontSize:13}}>لا توجد نتائج مطابقة في القائمة</p>}
 </aside>
 <div className="main">
 <div className="ala-top">
 <button className="ala-iconbtn" title={collapsed?"توسيع القائمة":"طيّ القائمة"} onClick={()=>setCollapsed(!collapsed)}><Ico n="menu"/></button>
 <button className="ala-iconbtn" title="زيارة الموقع" onClick={()=>router.push("/")}><Ico n="globe"/></button>
 <div className="ala-search">
 <span className="ala-sico"><Ico n="search" size={17}/></span>
 <input ref={searchRef} placeholder="بحث سريع…" value={q} onChange={e=>setQ(e.target.value)}
 onKeyDown={e=>{if(e.key==="Enter"&&firstMatch){go(firstMatch[0]);setQ("");}}}/>
 <span className="ala-kbd">⌘K</span>
 </div>
 <span className="grow"/>
 <button className="ala-iconbtn" title="سلة الشراء" onClick={()=>role==="student"?setSec("cart"):router.push("/checkout")}>
 <Ico n="cart"/>{state.wishlist.length>0&&<span className="ala-nbadge">{state.wishlist.length}</span>}</button>
 <button className="ala-iconbtn" title="الإشعارات" onClick={()=>setSec(role==="admin"?"announcements":"notifications")}>
 <Ico n="bell"/>{unread>0&&<span className="ala-nbadge">{unread}</span>}</button>
 <span style={{position:"relative"}}>
 <button onClick={()=>setAcct(!acct)} style={{display:"flex",gap:10,alignItems:"center",background:"none",border:0,cursor:"pointer",fontFamily:"inherit",color:"var(--ink)",padding:2}}>
 <Avatar name={state.user.name}/>
 <span style={{textAlign:"right"}}><b style={{display:"block",fontSize:14.5}}>{state.user.name}</b>
 <span className="mut" style={{fontSize:12}}>{TITLES[role as string]}</span></span>
 </button>
 {acct&&<span className="ala-pop" style={{display:"block"}}>
 <span style={{display:"block",padding:"8px 10px",borderBottom:"1px solid var(--line)"}}>
 <b>{state.user.name}</b><span className="mut" style={{display:"block",fontSize:12.5}}>{TITLES[role as string]} · <span dir="ltr">{state.user.email}</span></span></span>
 <button onClick={()=>{setAcct(false);setSec(role==="admin"?"settings":"profile");}}><Ico n="profile"/> الملف الشخصي</button>
 <button onClick={()=>{setAcct(false);setSec(role==="admin"?"settings":role==="student"?"settings2":"accountsettings");}}><Ico n="gear"/> الإعدادات</button>
 <button onClick={()=>{const h=document.documentElement;const en=h.lang!=="en";h.lang=en?"en":"ar";h.dir=en?"ltr":"rtl";setAcct(false);}}>
 <Ico n="globe"/> English <b dir="ltr">EN</b></button>
 <button onClick={()=>{store.toggleDark();setAcct(false);}}><Ico n="moon"/> {state.dark?"الوضع الفاتح":"الوضع الليلي"}</button>
 <button onClick={async()=>{await store.logout();router.push("/");}}><Ico n="logout"/> تسجيل الخروج</button>
 </span>}
 </span>
 </div>
 {msg&&<p className="badge" style={{display:"flex",gap:8,alignItems:"center",padding:12,marginBottom:14,fontSize:14}}><Ico n="check" size={16}/> {msg}</p>}
 <Section sec={sec} role={role as string} store={store} flash={flash} setSec={setSec}/>
 </div>
 </div>;
}

function Section({sec:rawSec,role,store,flash,setSec}:any){
 const {state}=store;
 const courses=state.courses;
 const [tab,setTab]=useState("all"); const [cq,setCq]=useState(""); const [sort,setSort]=useState("students");
 const [roomTitle,setRoomTitle]=useState(""); const [createdRoom,setCreatedRoom]=useState<any>(null); const [joinCode,setJoinCode]=useState("");
 const ALIAS:any={manual:"payments",newlesson:"lessons",newquiz:"quizzes",newassign:"assignments",submissions:"assignments",
 addbook:"books",mybooks:"books",upcoming:"live",past:"live",activestudents:"students",myenrollments:"enrollments",
 sent:"messages",discussions:"messages",aiquiz:"ai",aiperf:"ai",analyticscourses:"analytics",analyticsstudents:"analytics",
 analyticsrevenue:"analytics",transactions:"earnings",withdrawals:"earnings",payout:"earnings",offers:"marketing",
 referral:"marketing",accountsettings:"profile",notifsettings:"profile",security:"profile",settings2:"profile",
 pendingassign:"assignments",quizresults:"qresults",myreviews:"reviews",invoices:"orders",subscriptions:"orders"};
 const sec=ALIAS[rawSec]||rawSec;
 if(rawSec==="recommendations"){const rec=courses.filter((c:any)=>c.status==="published"&&!state.enrollments.includes(c.id));
 return <><h1>دورات موصى بها لك</h1><p className="mut">بناءً على دوراتك الحالية واهتماماتك في العربية والقرآن.</p>
 {rec.length?<div className="grid g3">{rec.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
 :<Empty icon="star" title="لا توجد توصيات جديدة" text="أنت مسجل في كل الدورات المنشورة حاليًا. أحسنت!" cta="تصفح الدورات" href="/courses"/>}</>;}
 if(sec==="overview"){
 const revenue:[string,number][]=[["يوليو",18200],["أغسطس",22400],["سبتمبر",26100],["أكتوبر",31900],["نوفمبر",38700],["ديسمبر",48250]];
 if(role==="admin"){
 const totalStudents=courses.reduce((n:number,c:any)=>n+c.students,0);
 const pending=state.payments.filter((x:any)=>x.status!=="مكتمل");
 return <><h1>لوحة التحكم</h1><p className="mut">مرحبًا، {state.user.name}! إليك نظرة عامة على المنصة اليوم.</p>
 <StatRow items={[["users","إجمالي المستخدمين",state.users.length.toLocaleString("ar-EG"),"حسابات مسجلة في المنصة"],
 ["book","الدورات",courses.length,courses.filter((c:any)=>c.status==="published").length+" منشورة"],
 ["grad","إجمالي تسجيلات الدورات",totalStudents.toLocaleString("ar-EG")],
 ["wallet","إيرادات الشهر","48,250 ج.م","+24% عن نوفمبر"]]}/>
 <div className="grid g2" style={{marginTop:18}}>
 <div className="card"><h3>الإيرادات — آخر 6 أشهر (ج.م)</h3><Bars data={revenue}/></div>
 <div className="card"><h3>التسجيلات حسب التصنيف</h3>
 <Bars data={categories.map((c,i)=>[c,[820,1240,640,980,760,210][i]] as [string,number])}/></div>
 <div className="card"><h3>إجراءات سريعة</h3>
 <div className="grid" style={{gap:10}}>
 <button className="btn" onClick={()=>setSec("courses")}><Ico n="book"/> إدارة الدورات</button>
 <button className="btn amber" onClick={()=>setSec("payments")}><Ico n="card"/> تأكيد مدفوعات يدوية{pending.length?` (${pending.length} بانتظار التأكيد)`:""}</button>
 <button className="btn ghost" onClick={()=>setSec("announcements")}><Ico n="mega"/> إعلان جديد</button>
 <button className="btn ghost" onClick={()=>setSec("coupons")}><Ico n="ticket"/> كوبون جديد</button>
 </div></div>
 <div className="card"><h3>أحدث النشاط</h3>
 {[["grad","تسجيل جديد في «العربية القرآنية من الصفر»","قبل ساعة"],
 ["card","دفعة اشتراك سنوي بانتظار التأكيد اليدوي","قبل 3 ساعات"],
 ["star","تقييم 5 نجوم على «أحكام التجويد كاملة»","أمس"]].map(([ic,t,when])=>
 <div className="ala-row" key={t}><span className="ala-stat-ico" style={{width:40,height:40,background:"#f7ead9",color:"#6b4429"}}><Ico n={ic} size={19}/></span>
 <span className="grow">{t}</span><span className="mut" style={{fontSize:12.5}}>{when}</span></div>)}
 <h3 style={{marginTop:18}}>أفضل الدورات</h3>
 {[...courses].sort((a:any,b:any)=>b.students-a.students).slice(0,3).map((c:any)=>
 <div className="ala-row" key={c.id}><span className="ala-thumb" style={{background:c.color,width:48,height:40}}><Ico n="book" size={20}/></span>
 <span className="grow"><b>{c.title}</b><span className="mut" style={{display:"block",fontSize:12.5}}>{inst(c.instructor).name}</span></span>
 <span className="badge">{c.students.toLocaleString("ar-EG")} طالب</span></div>)}
 </div>
 </div>
 <div className="card" style={{marginTop:18,overflowX:"auto"}}><h3>أحدث المدفوعات</h3>
 <table><thead><tr><th>المستخدم</th><th>البند</th><th>المبلغ</th><th>الطريقة</th><th>التاريخ</th><th>الحالة</th></tr></thead>
 <tbody>{state.payments.map((x:any)=><tr key={x.id}><td><b>{x.user}</b></td><td>{x.item}</td>
 <td>{x.amount.toLocaleString("ar-EG")} ج.م</td><td>{x.method}</td><td>{x.date}</td>
 <td><span className={x.status==="مكتمل"?"badge":"badge amber"}>{x.status}</span></td></tr>)}</tbody></table>
 {!state.payments.length&&<Empty icon="card" title="لا توجد مدفوعات بعد" text="ستظهر هنا أحدث عمليات الدفع والاشتراكات."/>}
 </div></>;}
 if(role==="instructor"){
 const published=courses.filter((c:any)=>c.status==="published");
 const avg=(published.reduce((n:number,c:any)=>n+c.rating,0)/Math.max(published.length,1)).toFixed(1);
 return <><h1>لوحة التحكم</h1><p className="mut">أهلًا بك، {state.user.name} — إليك ملخص أدائك ودوراتك.</p>
 <StatRow items={[["grad","إجمالي الطلاب","3,200"],["book","دورات نشطة",published.length],
 ["star","متوسط التقييم",avg],["wallet","أرباح هذا الشهر","12,480 ج.م","+36% عن نوفمبر"]]}/>
 <div className="grid g2" style={{marginTop:18}}>
 <div className="card"><h3>أداء الدورات (عدد الطلاب)</h3>
 <Bars data={[...published].sort((a:any,b:any)=>b.students-a.students).slice(0,5).map((c:any)=>[c.title.slice(0,26),c.students] as [string,number])}/></div>
 <div className="card"><h3>إجراءات سريعة</h3><div className="grid" style={{gap:10}}>
 <button className="btn" onClick={()=>setSec("create")}><Ico n="plus"/> إنشاء دورة جديدة</button>
 <button className="btn amber" onClick={()=>setSec("schedule")}><Ico n="video"/> جدولة حصة مباشرة</button>
 <button className="btn ghost" onClick={()=>setSec("qbank")}><Ico n="quiz"/> بنك الأسئلة</button>
 <button className="btn ghost" onClick={()=>setSec("assignments")}><Ico n="assign"/> مراجعة الواجبات ({state.submissions.length+9} بانتظار المراجعة)</button></div>
 <h3 style={{marginTop:20}}>أهداف هذا الشهر</h3>
 <p style={{marginBottom:4}}>إكمال دورة جديدة <span className="mut">65%</span></p><div className="bar"><i style={{width:"65%"}}/></div>
 <p style={{marginBottom:4}}>حلقتان مباشرتان <span className="mut">1 من 2</span></p><div className="bar"><i style={{width:"50%"}}/></div>
 <p style={{marginBottom:4}}>هدف الأرباح الشهري <span className="mut">12,480 / 15,000 ج.م</span></p><div className="bar"><i style={{width:"83%"}}/></div>
 </div>
 <div className="card"><h3>أحدث النشاط</h3>
 {[["grad","طالب جديد التحق بـ«العربية القرآنية من الصفر»","قبل ساعة"],
 ["assign","تسليم واجب جديد بانتظار المراجعة","قبل ساعتين"],
 ["star","تقييم جديد 5 نجوم على دورة التجويد","أمس"]].map(([ic,t,when])=>
 <div className="ala-row" key={t}><span className="ala-stat-ico" style={{width:40,height:40,background:"#f7ead9",color:"#6b4429"}}><Ico n={ic} size={19}/></span>
 <span className="grow">{t}</span><span className="mut" style={{fontSize:12.5}}>{when}</span></div>)}
 <h3 style={{marginTop:18}}>أحدث الرسائل</h3>
 {state.messages.length?state.messages.map((m:any)=>
 <div className="ala-row" key={m.id}><Avatar name={m.from} size={38}/>
 <span className="grow"><b>{m.from}</b><span className="mut" style={{display:"block",fontSize:13}}>{m.text}</span></span>
 {!m.read&&<span className="badge amber">جديدة</span>}</div>)
 :<p className="mut">لا توجد رسائل جديدة.</p>}
 <button className="btn ghost small" style={{marginTop:10}} onClick={()=>setSec("messages")}>فتح البريد الوارد</button>
 </div>
 <div className="card"><h3>الحصص القادمة</h3>
 {seedLive.slice(0,3).map((l:any)=>
 <div className="ala-row" key={l.id}><span className="ala-stat-ico" style={{width:40,height:40,background:"#fde8d7",color:"#b85c28"}}><Ico n="video" size={19}/></span>
 <span className="grow"><b>{l.title}</b><span className="mut" style={{display:"block",fontSize:12.5}}>{l.when} · {l.joined}/{l.seats} مقعدًا محجوزًا</span></span>
 <button className="btn ghost small" onClick={()=>setSec("live")}>التفاصيل</button></div>)}
 <h3 style={{marginTop:18}}>مهام معلقة</h3>
 <div className="ala-row"><Ico n="assign"/><span className="grow">مراجعة تسليمات الواجبات</span><span className="badge amber">{state.submissions.length+9}</span></div>
 <div className="ala-row"><Ico n="msg"/><span className="grow">الرد على رسائل الطلاب</span><span className="badge amber">{state.messages.filter((m:any)=>!m.read).length}</span></div>
 <div className="ala-row"><Ico n="pen"/><span className="grow">إكمال مسودة دورة البلاغة</span><span className="badge">مسودة</span></div>
 </div>
 <div className="card"><h3>أفضل الدورات</h3>
 {[...published].sort((a:any,b:any)=>b.students-a.students).slice(0,4).map((c:any)=>
 <div className="ala-row" key={c.id}><span className="ala-thumb" style={{background:c.color,width:48,height:40}}><Ico n="book" size={20}/></span>
 <span className="grow"><b>{c.title}</b><span className="mut" style={{display:"block",fontSize:12.5}}>{c.students.toLocaleString("ar-EG")} طالب</span></span>
 <Stars n={Math.round(c.rating)}/></div>)}
 </div>
 <div className="card"><h3>أحدث التقييمات والتسجيلات</h3>
 {[["مريم خالد","العربية القرآنية من الصفر",5,"شرح رائع وأمثلة قرآنية جميلة."],
 ["يوسف أحمد","أحكام التجويد كاملة",5,"تصحيح التلاوة غيّر قراءتي تمامًا."]].map(([n,c,st,t]:any)=>
 <div className="ala-row" key={n}><Avatar name={n} size={38}/>
 <span className="grow"><b>{n}</b> <span className="mut">· {c}</span>
 <span className="mut" style={{display:"block",fontSize:13}}>{t}</span></span><Stars n={st}/></div>)}
 {[["سارة محمود","النحو الميسّر بالأمثلة القرآنية"],["حسن علي","العربية للأطفال — مستوى النجوم"]].map(([n,c])=>
 <div className="ala-row" key={n}><Avatar name={n} size={38}/>
 <span className="grow"><b>{n}</b><span className="mut" style={{display:"block",fontSize:13}}>تسجيل جديد في {c}</span></span>
 <span className="badge">طالب جديد</span></div>)}
 </div>
 </div>
 {state.announcements.length>0&&<div className="card" style={{marginTop:18}}><h3>إعلانات الأكاديمية</h3>
 {state.announcements.map((a:any)=><p key={a.id}><b>{a.title}</b> — <span className="mut">{a.body}</span></p>)}</div>}
 </>;}
 const mine=courses.filter((c:any)=>state.enrollments.includes(c.id));
 const completed=mine.filter((c:any)=>courseProgress(state,c)===100).length;
 const overall=mine.length?Math.round(mine.reduce((n:number,c:any)=>n+courseProgress(state,c),0)/mine.length):0;
 const rec=courses.filter((c:any)=>c.status==="published"&&!state.enrollments.includes(c.id)).slice(0,3);
 const next=mine.find((c:any)=>courseProgress(state,c)<100)||mine[0];
 return <><div className="card" style={{background:"linear-gradient(135deg,#2e1c10,#5b3a29 60%,#8a5a36)",color:"#fff",border:0,padding:"26px 24px"}}>
 <h1 style={{margin:0}}>أهلًا بعودتك، {state.user.name}</h1>
 <p style={{opacity:.92,lineHeight:1.9,maxWidth:620}}>واصل رحلتك في تعلّم العربية والقرآن. سلسلة تعلمك الحالية 6 أيام — حافظ عليها بدرس اليوم.</p>
 {next?<Link className="btn amber" href={`/learn/${next.id}`}><Ico n="play" size={17}/> متابعة التعلم: {next.title}</Link>
 :<Link className="btn amber" href="/courses"><Ico n="book" size={17}/> تصفح الدورات وابدأ التعلم</Link>}
 </div>
 <div style={{height:18}}/>
 <StatRow items={[["book","دورات مسجلة",mine.length],["check","دورات مكتملة",completed],
 ["cert","شهادات",state.certificates.length],["star","نقاطي",pointsOf(state).toLocaleString("ar-EG")]]}/>
 <div className="grid g2" style={{marginTop:18}}>
 <div className="card"><h3>سلسلة التعلم</h3>
 <div className="row" style={{gap:22}}>
 <span><span className="stat" style={{color:"#b85c28"}}>6</span><span className="mut" style={{display:"block",fontSize:13}}>السلسلة الحالية (أيام)</span></span>
 <span><span className="stat">12</span><span className="mut" style={{display:"block",fontSize:13}}>أطول سلسلة</span></span>
 <span><span className="stat">5/7</span><span className="mut" style={{display:"block",fontSize:13}}>أيام هذا الأسبوع</span></span>
 </div>
 <div className="row" style={{marginTop:12,gap:6}}>{WEEK.map(([d],i)=>
 <span key={d} title={d} style={{width:34,height:34,borderRadius:"50%",display:"grid",placeItems:"center",
 background:i<5?"#e07b39":"var(--soft)",color:i<5?"#fff":"var(--mut)"}}>{i<5?<Ico n="check" size={16}/>:<Ico n="flame" size={16}/>}</span>)}</div>
 </div>
 <div className="card"><h3>التحديات</h3>
 <p style={{marginBottom:4}}><b>تحدي اليوم:</b> أكمل درسًا واحدًا <span className="mut">({Math.min(doneLessons(state),1)}/1)</span></p>
 <div className="bar"><i style={{width:(doneLessons(state)>0?100:0)+"%"}}/></div>
 <p style={{marginBottom:4}}><b>تحدي الأسبوع:</b> 5 أيام تعلم <span className="mut">(5/7)</span></p>
 <div className="bar"><i style={{width:"71%"}}/></div>
 <p style={{marginBottom:4}}><b>تحدي الشهر:</b> اجتز اختبارين <span className="mut">({Math.min(state.quizResults.length,2)}/2)</span></p>
 <div className="bar"><i style={{width:(Math.min(state.quizResults.length,2)/2*100)+"%"}}/></div>
 </div>
 <div className="card"><h3>نشاط آخر 7 أيام (دقيقة)</h3><Bars data={WEEK}/></div>
 <div className="card"><h3>التقدم العام</h3>
 <div className="row"><span className="stat" style={{color:"#b85c28"}}>{overall}%</span>
 <span className="mut">متوسط إكمال دوراتك المسجلة ({mine.length})<br/>{doneLessons(state)} درسًا مكتملًا حتى الآن</span></div>
 <div className="bar" style={{marginTop:10}}><i style={{width:overall+"%"}}/></div>
 <h3 style={{marginTop:18}}>مهام قادمة</h3>
 {state.assignments.map((a:any)=>
 <div className="ala-row" key={a.id}><Ico n="assign"/>
 <span className="grow"><b>{a.title}</b><span className="mut" style={{display:"block",fontSize:12.5}}>{a.course} · الموعد النهائي {a.due}</span></span>
 <span className="badge amber">{a.status}</span></div>)}
 {seedLive.slice(0,1).map((l:any)=>
 <div className="ala-row" key={l.id}><Ico n="video"/>
 <span className="grow"><b>{l.title}</b><span className="mut" style={{display:"block",fontSize:12.5}}>{l.instructor} · {l.when}</span></span>
 <button className="btn ghost small" onClick={()=>setSec("live")}>حجز مقعد</button></div>)}
 </div>
 </div>
 <h2 style={{marginTop:26}}>متابعة التعلم</h2>
 {mine.length?<div className="card">{mine.map((c:any)=>{
 const lessons=c.units.flatMap((u:any)=>u.lessons);
 const done=lessons.filter((l:any)=>state.progress[l.id]).length;
 return <div className="ala-row" key={c.id}>
 <span className="ala-thumb" style={{background:c.color}}><Ico n="book" size={26}/></span>
 <span className="grow" style={{minWidth:200}}><b>{c.title}</b>
 <span className="mut" style={{display:"block",fontSize:12.5}}>{inst(c.instructor).name} · {c.cat} · {done}/{lessons.length} درسًا</span>
 <span className="bar" style={{display:"block",marginTop:7}}><i style={{width:courseProgress(state,c)+"%"}}/></span></span>
 <b>{courseProgress(state,c)}%</b>
 <Link className="btn small" href={`/learn/${c.id}`}>{courseProgress(state,c)===100?"مراجعة":done?"متابعة":"ابدأ"}</Link>
 </div>;})}</div>
 :<Empty icon="book" title="لا توجد دورات مسجلة بعد" text="ابدأ رحلتك باختيار دورة من كتالوج الأكاديمية." cta="تصفح الدورات" href="/courses"/>}
 {state.announcements.length>0&&<div className="card" style={{marginTop:20}}><h3>إعلانات الأكاديمية</h3>
 {state.announcements.map((a:any)=><p key={a.id}><b>{a.title}</b> — <span className="mut">{a.body}</span></p>)}</div>}
 {rec.length>0&&<><div className="row between" style={{marginTop:26}}><h2>موصى به لك</h2>
 <button className="btn ghost small" onClick={()=>setSec("recommendations")}>عرض كل التوصيات</button></div>
 <div className="grid g3">{rec.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div></>}
 </>;
 }
 if(["users","students","instructors"].includes(sec)){
 const all=state.users.filter((u:any)=>sec==="users"||u.role===(sec==="students"?"student":"instructor"));
 const list=all.filter((u:any)=>(u.name+u.email).includes(cq));
 return <><h1>{sec==="users"?"كل المستخدمين":sec==="students"?"الطلاب":"المحاضرون"}</h1>
 <StatRow items={[["users","الإجمالي",all.length],["check","نشطون",all.filter((u:any)=>u.status==="نشط").length],
 ["clock","موقوفون",all.filter((u:any)=>u.status!=="نشط").length],["plus","جدد هذا الشهر",3]]}/>
 <div className="card" style={{marginTop:18,overflowX:"auto"}}>
 <div className="ala-search" style={{marginBottom:12}}><span className="ala-sico"><Ico n="search" size={17}/></span>
 <input placeholder="بحث بالاسم أو البريد…" value={cq} onChange={e=>setCq(e.target.value)}/></div>
 {list.length?<table><thead><tr><th>المستخدم</th><th>البريد</th><th>الدور</th><th>الحالة</th><th>إجراءات</th></tr></thead>
 <tbody>{list.map((u:any)=><tr key={u.id}><td><span className="row" style={{flexWrap:"nowrap"}}><Avatar name={u.name} size={34}/><b>{u.name}</b></span></td>
 <td dir="ltr" style={{textAlign:"right"}}>{u.email}</td>
 <td><span className="badge">{u.role==="admin"?"مدير":u.role==="instructor"?"محاضر":"طالب"}</span></td>
 <td><span className={u.status==="نشط"?"badge":"badge red"}>{u.status}</span></td>
 <td>{role==="admin"&&<button className="btn ghost small" onClick={()=>{store.setUserStatus(u.id,u.status==="نشط"?"موقوف":"نشط");flash("تم تحديث حالة المستخدم");}}>
 {u.status==="نشط"?"إيقاف":"تفعيل"}</button>}</td></tr>)}</tbody></table>
 :<Empty icon="users" title="لا توجد نتائج" text="لا يوجد مستخدمون مطابقون لبحثك الحالي." cta="مسح البحث" onCta={()=>setCq("")}/>}
 </div></>;
 }
 if(sec==="courses"||sec==="featured"||sec==="drafts"||sec==="mycourses"||rawSec==="inprogress"||rawSec==="completed"){
 const isMine=sec==="mycourses"||rawSec==="inprogress"||rawSec==="completed";
 let base=sec==="featured"?courses.filter((c:any)=>c.featured):sec==="drafts"?courses.filter((c:any)=>c.status==="draft")
 :isMine?courses.filter((c:any)=>state.enrollments.includes(c.id)):courses;
 let list=[...base];
 if(isMine){
 if(tab==="inprogress"||rawSec==="inprogress")list=list.filter((c:any)=>{const p=courseProgress(state,c);return p>0&&p<100;});
 else if(tab==="completed"||rawSec==="completed")list=list.filter((c:any)=>courseProgress(state,c)===100);
 else if(tab==="active")list=list.filter((c:any)=>courseProgress(state,c)<100);
 else if(tab==="notstarted")list=list.filter((c:any)=>courseProgress(state,c)===0);
 }else if(tab!=="all")list=list.filter((c:any)=>c.status===tab);
 if(cq)list=list.filter((c:any)=>c.title.includes(cq)||c.cat.includes(cq));
 list.sort((a:any,b:any)=>sort==="price"?a.price-b.price:sort==="title"?a.title.localeCompare(b.title,"ar"):b.students-a.students);
 const mineTabs:[string,string,number][]=[["all","الكل",base.length],
 ["inprogress","قيد التقدم",base.filter((c:any)=>{const p=courseProgress(state,c);return p>0&&p<100;}).length],
 ["active","نشطة",base.filter((c:any)=>courseProgress(state,c)<100).length],
 ["completed","مكتملة",base.filter((c:any)=>courseProgress(state,c)===100).length],
 ["notstarted","لم تبدأ",base.filter((c:any)=>courseProgress(state,c)===0).length]];
 const staffTabs:[string,string,number][]=[["all","الكل",base.length],
 ["published","منشورة",base.filter((c:any)=>c.status==="published").length],
 ["draft","مسودات",base.filter((c:any)=>c.status==="draft").length],
 ["review","قيد المراجعة",0],["archived","مؤرشفة",0]];
 return <><div className="row between"><h1>{isMine?"دوراتي":sec==="featured"?"الدورات المميزة":sec==="drafts"?"الدورات المسودة":"الدورات"}</h1>
 {role!=="student"&&<span className="row">
 <button className="btn ghost" onClick={()=>flash("إنشاء بالذكاء الاصطناعي — قريبًا")}><Ico n="ai" size={17}/> إنشاء بالذكاء الاصطناعي</button>
 <button className="btn ghost" onClick={()=>flash("استيراد الدورات — قريبًا")}><Ico n="download" size={17}/> استيراد</button>
 <button className="btn" onClick={()=>setSec(role==="instructor"?"create":"builder")}><Ico n="plus" size={17}/> إنشاء دورة</button></span>}</div>
 {isMine&&<StatRow items={[["book","دورات مسجلة",base.length],
 ["play","قيد التقدم",mineTabs[1][2]],["check","مكتملة",mineTabs[3][2]],["cert","شهادات",state.certificates.length]]}/>}
 <div className="tabs">{(isMine?mineTabs:staffTabs).map(([k,l,n])=>
 <button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>{l} ({n})</button>)}</div>
 <div className="row" style={{marginBottom:14}}>
 <div className="ala-search"><span className="ala-sico"><Ico n="search" size={17}/></span>
 <input placeholder="بحث في الدورات…" value={cq} onChange={e=>setCq(e.target.value)}/></div>
 {!isMine&&<select value={sort} onChange={e=>setSort(e.target.value)} style={{width:"auto"}}>
 <option value="students">الترتيب: الأكثر طلابًا</option><option value="price">الترتيب: السعر</option><option value="title">الترتيب: العنوان</option></select>}
 </div>
 {!list.length
 ?<Empty icon="book" title={isMine?"لا توجد دورات هنا بعد":"لا توجد دورات مطابقة"}
 text={cq?"جرّب كلمة بحث مختلفة أو امسح البحث لعرض كل الدورات.":isMine?"سجّل في دورة جديدة لتبدأ التعلم وتظهر هنا.":"أنشئ أول دورة في هذا القسم لتظهر هنا."}
 cta={cq?"مسح البحث":isMine?"تصفح الدورات":"إنشاء دورة"}
 href={!cq&&isMine?"/courses":undefined}
 onCta={()=>cq?setCq(""):setSec(role==="instructor"?"create":"builder")}/>
 :isMine
 ?<div className="grid g3">{list.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
 :<div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الدورة</th><th>التصنيف</th><th>المحاضر</th><th>الطلاب</th><th>السعر</th><th>الحالة</th><th>إجراءات</th></tr></thead>
 <tbody>{list.map((c:any)=><tr key={c.id}>
 <td><span className="row" style={{flexWrap:"nowrap"}}><span className="ala-thumb" style={{background:c.color,width:46,height:38}}><Ico n="book" size={19}/></span><b>{c.title}</b>{c.featured&&<span className="badge amber">مميزة</span>}</span></td>
 <td>{c.cat}</td><td>{inst(c.instructor).name}</td>
 <td>{c.students.toLocaleString("ar-EG")}</td><td>{c.price} {c.currency||"USD"}</td>
 <td><span className={c.status==="published"?"badge":"badge amber"}>{c.status==="published"?"منشور":"مسودة"}</span></td>
 <td><span className="row">
 <button className="btn ghost small" onClick={()=>{store.updateCourse(c.id,{status:c.status==="published"?"draft":"published"});flash("تم تحديث حالة الدورة");}}>
 {c.status==="published"?"إلغاء النشر":"نشر"}</button>
 <button className="btn ghost small" onClick={()=>{store.updateCourse(c.id,{featured:!c.featured});flash("تم تحديث التمييز");}}>{c.featured?"إلغاء التمييز":"تمييز"}</button>
 <button className="btn danger small" onClick={()=>{store.deleteCourse(c.id);flash("حُذفت الدورة");}}>حذف</button>
 </span></td></tr>)}</tbody></table></div>}
 </>;
 }
 if(sec==="create"||sec==="builder")return <CourseWizard store={store} flash={flash} setSec={setSec}/>;
 if(sec==="categories")return <><h1> التصنيفات</h1><div className="grid g3">
 {categories.map(c=><div className="card" key={c}><h3>{c}</h3>
 <p className="mut">{courses.filter((x:any)=>x.cat===c).length} دورة · {courses.filter((x:any)=>x.cat===c).reduce((n:number,x:any)=>n+x.students,0).toLocaleString("ar-EG")} طالب</p></div>)}
 </div><AddForm title="تصنيف جديد" fields={["اسم التصنيف بالعربية","الاسم بالإنجليزية"]} onAdd={()=>flash("تمت إضافة التصنيف (تجريبي)")}/></>;
 if(sec==="bundles"||sec==="paths")return <><h1>{sec==="bundles"?" حزم الدورات":" مسارات التعلم"}</h1>
 <div className="grid g2">{[["حزمة العربية القرآنية الكاملة","4 دورات بسعر 3","1,499 ج.م"],["مسار حفظ القرآن","من جزء عمّ إلى الإجازة","2,999 ج.م"],["حزمة الأطفال","دورات + كتب + قصص","899 ج.م"]].map(([t,d,p])=>
 <div className="card" key={t}><h3>{t}</h3><p className="mut">{d}</p><p className="price">{p}</p>
 <button className="btn small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></div>)}</div>
 <AddForm title={sec==="bundles"?"حزمة جديدة":"مسار جديد"} fields={["الاسم","الوصف","السعر"]} onAdd={()=>flash("تمت الإضافة (تجريبي)")}/></>;
 if(sec==="books")return <><h1> الكتب</h1><div className="grid g3">{seedBooks.map(b=>
 <div className="card" key={b.id}><div className="ala-thumb" style={{height:110,width:"100%",background:"linear-gradient(135deg,#6b4429,#b85c28)",marginBottom:12}}><Ico n="lib" size={44}/></div>
 <span className="badge">{b.cat}</span><h3>{b.title}</h3><p className="mut">{b.author}</p>
 <div className="row between"><span className="price">{b.price} ج.م</span>
 <button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></div></div>)}</div>
 <AddForm title="إضافة كتاب" fields={["عنوان الكتاب","المؤلف","السعر"]} onAdd={()=>flash("تمت إضافة الكتاب (تجريبي)")}/></>;
 if(sec==="certificates")return <><h1> الشهادات{role==="admin"?" وقوالبها":""}</h1>
 {role==="student"
 ?(state.certificates.length?<div className="grid g2">{state.certificates.map((c:any)=><div className="card" style={{textAlign:"center",border:"2.5px solid var(--amber)"}} key={c.id}>
 <span className="ala-stat-ico" style={{background:"#f7ead9",color:"#b85c28",width:72,height:72,borderRadius:"50%",margin:"0 auto"}}><Ico n="cert" size={36}/></span><h3>شهادة إتمام</h3><p>تشهد Arabic Light Academy بأن <b>{state.user.name}</b><br/>أتمّ دورة <b>{c.course}</b></p>
 <p className="mut">{c.date} · رقم التحقق {c.code}</p>
 <button className="btn small" onClick={()=>flash("جارٍ تجهيز ملف الشهادة (تجريبي)")}>تحميل PDF</button></div>)}</div>
 :<Empty icon="cert" title="لا توجد شهادات بعد" text="أكمل دورة واجتز اختبارها النهائي لتحصل على أول شهادة إتمام." cta="دوراتي" onCta={()=>setSec("mycourses")}/>)
 :<><StatRow items={[["cert","شهادات صادرة","1,240"],["image","قوالب",4],["check","طلبات اعتماد",7],["cal","هذا الشهر",96]]}/>
 <div className="grid g4" style={{marginTop:18}}>{["القالب الذهبي","القالب الأخضر","قالب الأطفال","قالب الإجازة"].map(t=>
 <div className="card" key={t} style={{textAlign:"center"}}><span className="ala-stat-ico" style={{background:"#f7ead9",color:"#6b4429",margin:"0 auto"}}><Ico n="cert" size={26}/></span><h3>{t}</h3>
 <button className="btn ghost small" onClick={()=>flash("تم اختيار القالب")}>استخدام</button></div>)}</div></>}</>;
 if(sec==="trials"&&role==="admin")return <TrialsAdmin store={store} flash={flash}/>;
 if(sec==="mytrials")return <MyTrials store={store}/>;
 if(sec==="enrollments")return <><h1> التسجيلات</h1><div className="card" style={{overflowX:"auto"}}>
 <table><thead><tr><th>الطالب</th><th>الدورة</th><th>التقدم</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>
 {[["مريم خالد","العربية القرآنية من الصفر","72%","2026-12-02"],["يوسف أحمد","أحكام التجويد كاملة","45%","2026-12-05"],["حسن علي","العربية للأطفال — مستوى النجوم","90%","2026-12-08"],["سارة محمود","النحو الميسّر بالأمثلة القرآنية","18%","2026-12-11"]].map(([n,c,p,d])=>
 <tr key={n}><td><span className="row" style={{flexWrap:"nowrap"}}><Avatar name={n} size={32}/><b>{n}</b></span></td><td>{c}</td><td>{p}</td><td>{d}</td><td><span className="badge">نشط</span></td></tr>)}
 </tbody></table></div></>;
 if(sec==="live"||sec==="schedule"){
 const joinRoom=(room:string,title?:string)=>{window.location.href=meetingPath(room,title);};
 const copyLink=async(room:string,title?:string)=>{const link=window.location.origin+meetingPath(room,title);
  try{await navigator.clipboard.writeText(link);flash("تم نسخ رابط الدعوة — شاركه مع طلابك");}catch{window.prompt("انسخ رابط الدعوة:",link);}};
 return <><h1> الحصص المباشرة وغرفة الاجتماع</h1>
 <p className="mut">غرفة اجتماع المنصة المباشرة بالصوت والصورة ومشاركة الشاشة — تعمل فورًا بدون أي إعداد، ولكل معلم غرفته الخاصة.</p>
 {(()=>{const teachers=[{id:"u-inst",name:"أ. محمد الهلال",title:"مدرّس العربية والقرآن"},...instructors.filter((t:any)=>t.id!=="i1")];
  const roomCard=(t:any,heading:string)=>{const room=teacherRoom(t);const title=`غرفة ${t.name} الدائمة`;
   return <div className="card" key={t.id} style={{border:"2.5px solid var(--amber)",background:"linear-gradient(135deg,#fff8ef,#fde8d7)"}}>
   <span className="badge amber">متاحة دائمًا · 24/7</span>
   <h3 style={{marginTop:10}}><Ico n="video"/> {heading}</h3>
   <p className="mut">{t.name} · {t.title} — غرفة ثابتة خاصة بهذا المعلم برابط واحد لا يتغير ولا ينتهي، شغالة على طول في أي وقت.</p>
   <p dir="ltr" style={{fontSize:13.5,textAlign:"right",wordBreak:"break-all"}}>{typeof window!=="undefined"?window.location.origin:""}{meetingPath(room)}</p>
   <span className="row" style={{gap:8,flexWrap:"wrap"}}>
    <button className="btn amber" onClick={()=>joinRoom(room,title)}><Ico n="video"/> {role==="instructor"?"بدء الحصة في غرفتي":role==="admin"?"دخول/مراقبة":"انضم لغرفة المعلم"}</button>
    <button className="btn ghost" onClick={()=>copyLink(room)}>نسخ رابط الغرفة</button>
   </span></div>;};
  if(role==="instructor")return <div style={{marginBottom:18}}>{roomCard(state.user,"غرفتي الدائمة")}</div>;
  return <><h3 style={{margin:"6px 0 12px"}}>{role==="admin"?"غرف المعلمين الدائمة":"غرف معلميك الدائمة"}</h3>
  <p className="mut">لكل معلم غرفته الخاصة المختلفة عن غيره، برابط ثابت شغال على طول — اختر معلمك وادخل غرفته مباشرة.</p>
  <div className="grid g2" style={{marginBottom:18}}>{teachers.map((t:any)=>roomCard(t,`غرفة ${t.name}`))}</div></>;})()}
 {role!=="student"
 ?<div className="card" style={{marginBottom:18}}><h3>إنشاء غرفة اجتماع جديدة</h3>
  <p className="mut">اكتب عنوان الحصة وأنشئ غرفة خاصة بها، ثم شارك رابط الدعوة مع طلابك لينضموا مباشرة.</p>
  <div className="row" style={{gap:10,flexWrap:"wrap"}}>
  <input className="grow" style={{minWidth:220,padding:"11px 14px",borderRadius:12,border:"1.5px solid var(--line)",fontFamily:"inherit",fontSize:15}}
   placeholder="عنوان الحصة — مثال: حلقة تصحيح تلاوة" value={roomTitle} onChange={e=>setRoomTitle(e.target.value)}/>
  <button className="btn amber" onClick={()=>{const t=roomTitle.trim()||"حصة مباشرة";setCreatedRoom({room:newRoomSlug(t),title:t});flash("تم إنشاء غرفة الاجتماع");}}>
  <Ico n="video"/> إنشاء الغرفة</button></div>
  {createdRoom&&<div className="row" style={{gap:10,flexWrap:"wrap",marginTop:14,background:"var(--brown-soft)",borderRadius:12,padding:"12px 14px"}}>
   <span className="grow"><b>{createdRoom.title}</b>
   <span className="mut" dir="ltr" style={{display:"block",fontSize:13,textAlign:"right"}}>{typeof window!=="undefined"?window.location.origin:""}{meetingPath(createdRoom.room,createdRoom.title)}</span></span>
   <button className="btn ghost small" onClick={()=>copyLink(createdRoom.room,createdRoom.title)}>نسخ رابط الدعوة</button>
   <button className="btn small" onClick={()=>joinRoom(createdRoom.room,createdRoom.title)}><Ico n="video"/> بدء الحصة</button></div>}
  </div>
 :<div className="card" style={{marginBottom:18}}><h3>الانضمام برابط أو كود غرفة</h3>
  <p className="mut">الصق رابط الدعوة الذي أرسله معلمك أو اكتب كود الغرفة، أو انضم لحصتك من القائمة بالأسفل.</p>
  <div className="row" style={{gap:10,flexWrap:"wrap"}}>
  <input className="grow" dir="ltr" style={{minWidth:220,padding:"11px 14px",borderRadius:12,border:"1.5px solid var(--line)",fontFamily:"inherit",fontSize:15,textAlign:"left"}}
   placeholder="https://…/meeting/room-name" value={joinCode} onChange={e=>setJoinCode(e.target.value)}/>
  <button className="btn amber" onClick={()=>{const v=joinCode.trim();if(!v){flash("الصق رابط الدعوة أو كود الغرفة أولًا");return;}
   const m=v.match(/\/meeting\/([^/?#]+)/);joinRoom(sanitizeRoom(decodeURIComponent(m?m[1]:v)));}}>
  <Ico n="video"/> انضم الآن</button></div></div>}
 <div className="grid g2">{seedLive.map(l=><div className="card row" key={l.id}><span className="ala-stat-ico" style={{background:"#fde8d7",color:"#b85c28"}}><Ico n="video" size={24}/></span>
 <span className="grow"><h3>{l.title}</h3><p className="mut">{l.instructor} · {l.when} · {l.joined}/{l.seats}</p></span>
 <span className="row" style={{gap:8,flexWrap:"wrap"}}>
 <button className="btn small" onClick={()=>joinRoom(teacherRoom({id:(l as any).instructorId,name:l.instructor}),l.title)}>
 {role==="student"?"انضم الآن":role==="admin"?"دخول/مراقبة":"بدء الحصة"}</button>
 {role!=="student"&&<button className="btn ghost small" onClick={()=>copyLink(teacherRoom({id:(l as any).instructorId,name:l.instructor}))}>نسخ الرابط</button>}
 </span></div>)}</div>
 {role!=="student"&&<AddForm title="جدولة حصة جديدة" fields={["عنوان الحصة","التاريخ والوقت","عدد المقاعد"]} onAdd={()=>flash("تمت جدولة الحصة — أنشئ غرفتها من الأعلى عند موعدها")}/>}</>;}
 if(sec==="reviews")return <><h1> التقييمات</h1>
 {[["مريم خالد","العربية القرآنية",5,"شرح رائع وأمثلة قرآنية جميلة."],["يوسف أحمد","التجويد",5,"تصحيح التلاوة غيّر قراءتي تمامًا."],["أم سارة","العربية للأطفال",4,"ابني يحب القصص والأنشطة."]].map(([n,c,s,t]:any)=>
 <div className="card" key={n} style={{marginBottom:12}}><b>{n}</b> · {c} · <Stars n={s}/><p className="mut">{t}</p>
 {role==="admin"&&<span className="row"><button className="btn small" onClick={()=>flash("تم اعتماد التقييم")}>اعتماد</button>
 <button className="btn ghost small" onClick={()=>flash("تم إخفاء التقييم")}>إخفاء</button></span>}</div>)}</>;
 if(sec==="announcements")return <Announcements store={store} flash={flash}/>;
 if(sec==="payments"||sec==="orders")return <><h1>{sec==="orders"?" طلباتي واشتراكي":" المدفوعات"}</h1>
 {sec==="orders"&&<div className="card" style={{marginBottom:16}}><h3> اشتراكي الحالي: الخطة السنوية</h3>
 <p className="mut">ينتهي في 2027-12-01 · تجديد تلقائي مفعّل</p>
 <div className="grid g3">{plans.map(p=><div className="card" key={p.id}><h4>{p.name}</h4>
 <p className="price">{p.price.toLocaleString("ar-EG")} USD <span className="mut" style={{fontSize:13}}>{p.period}</span></p>
 <button className="btn small" onClick={()=>flash("تم اختيار الخطة (تجريبي)")}>اختيار</button></div>)}</div></div>}
 <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>المستخدم</th><th>البند</th><th>المبلغ</th><th>الطريقة</th><th>التاريخ</th><th>الحالة</th><th></th></tr></thead>
 <tbody>{state.payments.map((p:any)=><tr key={p.id}><td><b>{p.user}</b></td><td>{p.item}</td><td>{p.amount.toLocaleString("ar-EG")} ج.م</td>
 <td>{p.method}</td><td>{p.date}</td><td><span className={p.status==="مكتمل"?"badge":"badge amber"}>{p.status}</span></td>
 <td>{role==="admin"&&p.status!=="مكتمل"&&<button className="btn small" onClick={()=>{store.confirmPayment(p.id);flash("تم تأكيد الدفعة اليدوية");}}>تأكيد</button>}</td></tr>)}
 </tbody></table></div></>;
 if(sec==="plans")return <><h1> خطط الاشتراك</h1><div className="grid g3">{plans.map(p=>
 <div className="card" key={p.id}>{p.popular&&<span className="badge amber">الأكثر اختيارًا</span>}<h3>{p.name}</h3>
 <p className="price">{p.price.toLocaleString("ar-EG")} USD <span className="mut" style={{fontSize:13}}>{p.period}</span></p>
 <ul style={{lineHeight:2,paddingInlineStart:18}}>{p.features.map(f=><li key={f}> {f}</li>)}</ul>
 <button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل الخطة</button></div>)}</div></>;
 if(sec==="coupons"||sec==="marketing")return <Coupons store={store} flash={flash}/>;
 if(sec==="reports"||sec==="analytics")return <><h1> {sec==="reports"?"التقارير":"التحليلات"}</h1>
 <StatRow items={[["wallet","الإيرادات","48,250 ج.م"],["grad","طلاب جدد","1,240"],["quiz","تسجيلات","2,860"],["star","متوسط التقييم","4.9"]]}/>
 <div className="grid g2" style={{marginTop:18}}>
 <div className="card"><h3>الإيرادات الشهرية</h3><Bars data={[["سبتمبر",26100],["أكتوبر",31900],["نوفمبر",38700],["ديسمبر",48250]]}/></div>
 <div className="card"><h3>التسجيلات حسب التصنيف</h3><Bars data={categories.map((c,i)=>[c,[820,1240,640,980,760,210][i]] as [string,number])}/></div>
 <div className="card"><h3>معدل الإكمال</h3><Bars data={[["العربية القرآنية",72],["التجويد",68],["الأطفال",84],["النحو",55]]}/></div>
 <div className="card"><h3>أفضل الدورات</h3>{[...courses].sort((a:any,b:any)=>b.students-a.students).slice(0,4).map((c:any)=>
 <p key={c.id}><b>{c.title}</b> — {c.students.toLocaleString("ar-EG")} طالب</p>)}
 <button className="btn" onClick={()=>flash("جارٍ تجهيز تقرير Excel (تجريبي)")}>تصدير التقرير </button></div>
 </div></>;
 if(sec==="sitebuilder")return <><h1> منشئ الموقع ومحرر الصفحات</h1>
 <div className="grid g2">{[["الصفحة الرئيسية","البطل، التصنيفات، الدورات المميزة"],["صفحة من نحن","قصة الأكاديمية ورسالتها"],["الأسئلة الشائعة","أسئلة وأجوبة قابلة للتعديل"],["صفحة التواصل","نموذج وبيانات التواصل"]].map(([t,d])=>
 <div className="card" key={t}><h3>{t}</h3><p className="mut">{d}</p>
 <button className="btn ghost small" onClick={()=>flash("فتح المحرر المرئي (تجريبي)")}>تحرير الصفحة </button></div>)}</div>
 <AddForm title="تحرير سريع — عنوان البطل الرئيسي" fields={["العنوان الرئيسي","النص الفرعي","نص زر البدء"]} onAdd={()=>flash("تم حفظ محتوى الصفحة الرئيسية")}/></>;
 if(sec==="gateways")return <Gateways flash={flash}/>;
 if(sec==="settings")return <Settings store={store} flash={flash}/>;
 if(sec==="units"||sec==="lessons")return <><h1>{sec==="units"?" جميع الوحدات":" جميع الدروس"}</h1>
 <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>{sec==="units"?"الوحدة":"الدرس"}</th><th>الدورة</th><th>{sec==="units"?"الدروس":"المدة"}</th><th>إجراءات</th></tr></thead><tbody>
 {courses.slice(0,6).flatMap((c:any)=>c.units.map((u:any)=>sec==="units"
 ?<tr key={u.id}><td><b>{u.title}</b></td><td>{c.title}</td><td>{u.lessons.length}</td>
 <td><button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></td></tr>
 :u.lessons.map((l:any)=><tr key={l.id}><td><span className="row" style={{flexWrap:"nowrap"}}><Ico n="play" size={16}/><b>{l.title}</b></span></td><td>{c.title}</td><td>{l.duration}</td>
 <td><button className="btn ghost small" onClick={()=>flash("تم الحفظ (تجريبي)")}>تعديل</button></td></tr>)))}
 </tbody></table></div>
 <AddForm title={sec==="units"?"وحدة جديدة":"درس جديد"} fields={sec==="units"?["عنوان الوحدة","الدورة"]:["عنوان الدرس","رابط الفيديو (YouTube/Vimeo)","المدة"]} onAdd={()=>flash("تمت الإضافة")}/></>;
 if(sec==="media"||sec==="resources")return <><h1>{sec==="media"?" مكتبة الوسائط":" إدارة الموارد"}</h1>
 <div className="grid g4">{[" فيديو تعريفي"," غلاف دورة"," ورقة تدريبات"," تلاوة صوتية"," عرض تقديمي"," ملف PDF"].map(m=>
 <div className="card" key={m} style={{textAlign:"center"}}><div style={{fontSize:42}}>{m.split(" ")[0]}</div><p>{m.slice(2)}</p>
 <button className="btn ghost small" onClick={()=>flash("تم النسخ (تجريبي)")}>نسخ الرابط</button></div>)}</div>
 <div className="card" style={{marginTop:18,textAlign:"center",padding:36,borderStyle:"dashed"}}>
 <span className="ala-stat-ico" style={{background:"#fde8d7",color:"#b85c28",margin:"0 auto"}}><Ico n="download" size={26}/></span><p className="mut">اسحب الملفات هنا أو اضغط للرفع — تُخزن في Supabase Storage عند الربط</p>
 <button className="btn" onClick={()=>flash("الرفع يعمل بعد ربط Supabase Storage")}>رفع ملف</button></div></>;
 if(sec==="quizzes")return <><h1> جميع الاختبارات</h1>
 <StatRow items={[["quiz","اختبارات",12],["quiz","أسئلة",store.quiz.questions.length+180],["grad","محاولات","3,420"],["","متوسط الدرجة","78%"]]}/>
 <div className="card" style={{marginTop:18,overflowX:"auto"}}><table><thead><tr><th>الاختبار</th><th>الدورة</th><th>الأسئلة</th><th>المحاولات</th><th>متوسط الدرجة</th><th>الحالة</th></tr></thead>
 <tbody>{[[store.quiz.title,"العربية القرآنية",5,"1,240","82%"],[ "اختبار أحكام النون","التجويد",10,"860","76%"],["اختبار النحو الشامل","النحو الميسّر",15,"640","71%"]].map(([t,c,n,a,s]:any)=>
 <tr key={t}><td><b>{t}</b></td><td>{c}</td><td>{n}</td><td>{a}</td><td>{s}</td><td><span className="badge">منشور</span></td></tr>)}</tbody></table></div>
 <AddForm title="اختبار جديد" fields={["عنوان الاختبار","الدورة","درجة النجاح %"]} onAdd={()=>flash("تم إنشاء الاختبار")}/></>;
 if(sec==="qbank")return <QBank store={store} flash={flash}/>;
 if(sec==="qresults")return <><h1> نتائج الاختبارات</h1>
 <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الطالب</th><th>الاختبار</th><th>النتيجة</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>
 {[...state.quizResults.map((r:any)=>[state.user.name,r.quiz,`${r.score}/${r.total}`,r.date]),
 ["مريم خالد",store.quiz.title,"45/50","2026-12-12"],["يوسف أحمد","اختبار أحكام النون","38/50","2026-12-11"]].map(([n,t,s,d]:any,i:number)=>
 <tr key={i}><td><b>{n}</b></td><td>{t}</td><td>{s}</td><td>{d}</td><td><span className="badge">ناجح</span></td></tr>)}
 </tbody></table></div></>;
 if(sec==="assignments")return <Assignments store={store} flash={flash} role={role}/>;
 if(sec==="progress")return <><h1> تقدم الطلاب</h1>
 <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الطالب</th><th>الدورة</th><th>التقدم</th><th>الدرجة</th><th>آخر نشاط</th></tr></thead><tbody>
 {[["مريم خالد","العربية القرآنية",72,"92%","اليوم"],["يوسف أحمد","التجويد",45,"85%","أمس"],["سارة محمود","النحو الميسّر",18,"—","قبل 3 أيام"]].map(([n,c,p,g,a]:any)=>
 <tr key={n}><td><b>{n}</b></td><td>{c}</td><td style={{minWidth:160}}><div className="bar"><i style={{width:p+"%"}}/></div>{p}%</td><td>{g}</td><td>{a}</td></tr>)}
 </tbody></table></div></>;
 if(sec==="messages")return <Messages store={store} flash={flash}/>;
 if(sec==="notifications")return <><h1> الإشعارات</h1>
 {[" حصتك المباشرة غدًا 7 مساءً"," أكملت وحدة جديدة، أحسنت!"," خصم 20% بكود LIGHT20"," رسالة جديدة من مدرّسك"].map(n=>
 <div className="card" key={n} style={{marginBottom:10}}>{n}</div>)}</>;
 if(sec==="ai")return <><h1> أدوات الذكاء الاصطناعي</h1>
 <div className="grid g3">{[["pen","مساعد المحتوى","صياغة أوصاف الدروس والأهداف"],["quiz","منشئ الاختبارات","توليد أسئلة من نص الدرس"],["chart","تحليل الأداء","رؤى عن تقدم الطلاب ونقاط الضعف"]].map(([e,t,d])=>
 <div className="card" key={t}><span className="ala-stat-ico" style={{background:"#f7ead9",color:"#6b4429"}}><Ico n={e} size={26}/></span><h3>{t}</h3><p className="mut">{d}</p>
 <button className="btn ghost small" onClick={()=>flash("أدوات الذكاء الاصطناعي تُفعّل بمفتاح API من الإعدادات")}>فتح الأداة</button></div>)}</div></>;
 if(sec==="earnings")return <><h1> الأرباح</h1>
 <StatRow items={[["wallet","رصيد متاح","8,240 ج.م"],["clock","معلّقة","1,120 ج.م"],["bank","إجمالي مسحوب","32,500 ج.م"],["chart","إجمالي الأرباح","41,860 ج.م"]]}/>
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
 return <><h1> المفضلة</h1>{list.length?<div className="grid g3">{list.map((c:any)=><CourseCard key={c.id} c={c}/>)}</div>
 :<Empty icon="heart" title="المفضلة فارغة" text="لا توجد دورات في المفضلة بعد — اضغط القلب على أي دورة لحفظها هنا." cta="تصفح الدورات" href="/courses"/>}</>;}
 if(sec==="profile")return <Profile store={store} flash={flash}/>;
 if(sec==="help")return <><h1> مركز المساعدة</h1>
 {[["كيف أنشئ دورة جديدة؟","من إدارة الدورات إنشاء دورة، واتبع المعالج من 7 خطوات."],
 ["كيف أجدول حصة مباشرة؟","من حصص مباشرة جدولة حصة، وأدخل رابط الاجتماع."],
 ["متى تصلني أرباحي؟","طلبات السحب تُراجع خلال 3 أيام عمل."]].map(([q,a])=>
 <details className="card" key={q} style={{marginBottom:10}}><summary>{q}</summary><p className="mut" style={{lineHeight:1.9}}>{a}</p></details>)}
 <Link className="btn" href="/contact">تواصل مع الدعم</Link></>;
 const GEN:any={
 paths:["مسارات التعلم","مسار العربية القرآنية: من الحروف إلى إعراب الآيات في 4 مراحل متدرجة.","ابدأ المسار"],
 myschedule:["جدولي","حصصك المحجوزة القادمة تظهر هنا مع روابط الاجتماع.","تصفح الحصص"],
 recordings:["تسجيلات الحصص","تسجيلات الحصص المباشرة التي حضرتها، متاحة للمشتركين.","مشاهدة"],
 attendance:["الحضور","سجل حضورك في الحصص المباشرة ونسبة التزامك.","عرض السجل"],
 quizzes2:["اختباراتي","نتائج اختباراتك السابقة ومتوسط درجاتك من دوراتك.","عرض النتائج"],
 leaderboard:["لوحة الشرف","أوائل الطلاب هذا الشهر بالنقاط وسلاسل التعلم.","عرض الترتيب"],
 library:["مكتبتي","الكتب التي اشتريتها أو أضفتها لمكتبتك.","تصفح الكتب"],
 planner:["المخطط والأهداف","حدد هدفك الأسبوعي وتابع سلسلة أيام التعلم والتحديات اليومية.","حفظ الهدف"],
 notes:["ملاحظاتي والمفضلة","كل ملاحظاتك وعلاماتك المرجعية من الدروس في مكان واحد.","ملاحظة جديدة"],
 calendar:["التقويم","حصصك ومواعيد تسليم الواجبات والاختبارات.","إضافة تذكير"],
 achievements:["إنجازاتي وشاراتي","نقاطك وشاراتك وسلسلة تعلمك الحالية وتحديات الأسبوع.","عرض الشارات"],
 analytics2:["تقدمي وتحليلاتي","دقائق التعلم والدروس المكتملة وتقدمك في كل دورة.","عرض التحليلات"],
 cart:["سلة الشراء","راجع بنودك وطبّق كوبون الخصم ثم أكمل الدفع.","إتمام الشراء"],
 refunds:["طلبات الاسترداد","قدّم طلب استرداد وتابع حالته؛ يصل الطلب إلى بريد الإدارة.","طلب استرداد"],
 paymethods:["طرق الدفع","PayPal، تحويل بنكي، فودافون كاش، فوري، أورانج كاش، وبطاقات Visa/Mastercard.","إضافة طريقة دفع"],
 community:["المجتمع والمنتديات","مجموعات نقاش الطلاب ومنتديات الدورات وتقييماتك.","فتح المجتمع"],
 tickets:["تذاكر الدعم","تذاكرك السابقة وردود فريق الدعم.","تذكرة جديدة"],
 apply:["التقديم كمحاضر","شارك خبرتك مع طلاب الأكاديمية؛ يصل طلبك إلى بريد الإدارة.","إرسال الطلب"],
 schedules:["جداول الحصص المباشرة","كل جلسات البث المباشر المجدولة في الأكاديمية حسب اليوم والمدرس.","تصفح الجلسات"],
 goals:["أهدافي","هدفك الأسبوعي: 5 أيام تعلم، وقد حققت 5 من 7 أيام هذا الأسبوع.","تعديل الهدف"],
 reminders:["التذكيرات","تذكيرات الحصص المباشرة ومواعيد تسليم الواجبات والاختبارات.","إضافة تذكير"],
 badges:["شاراتي","شارات الإنجاز التي حصلت عليها مقابل إكمال الدروس والاختبارات وسلاسل التعلم.","عرض كل الشارات"],
 points:["نقاطي","تكسب 20 نقطة عن كل درس مكتمل، إضافة إلى نقاط اختباراتك.","كيف أكسب نقاطًا؟"],
 activity:["نشاطي","نشاط تعلمك اليومي ودقائق الدراسة في آخر 7 أيام.","عرض النشاط"],
 portfolio:["معرض أعمالي","شهاداتك وإنجازاتك وأعمالك المميزة في صفحة واحدة قابلة للمشاركة.","معاينة المعرض"],
 newticket:["تذكرة دعم جديدة","صف مشكلتك وسيرد عليك فريق الدعم، ويصل إشعار إلى بريد الإدارة.","إرسال التذكرة"],
 };
 if(GEN[sec]){const [title,desc,cta]=GEN[sec];
 return <><h1>{title}</h1><div className="card">
 {sec==="achievements"&&<StatRow items={[["star","نقاطي",pointsOf(state).toLocaleString("ar-EG")],["trophy","شاراتي",state.certificates.length+2],["flame","سلسلة التعلم","6 أيام"],["target","تحدي الأسبوع","5/7"]]}/>}
 {(sec==="analytics2"||sec==="activity")&&<Bars data={WEEK}/>}
 {sec==="leaderboard"&&<table><tbody>{[["مريم خالد","2,480"],["يوسف أحمد","2,310"],["أنت",pointsOf(state).toLocaleString("ar-EG")]].map(([n,s],i)=>
 <tr key={n}><td><span className="badge amber">{i+1}</span> <b>{n}</b></td><td>{s} نقطة</td></tr>)}</tbody></table>}
 <p className="mut" style={{lineHeight:1.9}}>{desc}</p>
 {sec==="cart"
 ?<Link className="btn amber" href="/checkout">إتمام الشراء والدفع </Link>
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
 return <><h1> بوابات الدفع</h1>
 <p className="mut">فعّل أو عطّل كل بوابة واملأ بياناتها. المفاتيح السرية تُحفظ في متغيرات بيئة Vercel فقط، لا داخل الكود.</p>
 <div className="grid g2">{gws.map(([name,desc,on,field]:any,i)=>
 <div className="card" key={name}><div className="row between"><h3>{name}</h3>
 <button className={on?"btn small":"btn ghost small"} onClick={()=>{const g=[...gws];g[i]=[name,desc,!on,field];setGws(g);flash(on?"تم تعطيل "+name:"تم تفعيل "+name);}}>
 {on?"مفعّلة ":"تفعيل"}</button></div>
 <p className="mut">{desc}</p><label>{field}</label><input placeholder={field}/>
 <button className="btn ghost small" style={{marginTop:10}} onClick={()=>flash("تم حفظ إعدادات "+name)}>حفظ</button>
 </div>)}</div></>;
}
function AddForm({title,fields,onAdd}:any){
 const [vals,setVals]=useState<string[]>(fields.map(()=>""));
 return <form className="card" style={{marginTop:20}} onSubmit={e=>{e.preventDefault();onAdd(vals);setVals(fields.map(()=>""));}}>
 <h3> {title}</h3>
 <div className="grid g2">{fields.map((f:string,i:number)=><span key={f}><label>{f}</label>
 <input required={i===0} value={vals[i]} onChange={e=>{const v=[...vals];v[i]=e.target.value;setVals(v);}}/></span>)}</div>
 <button className="btn" style={{marginTop:14}}>حفظ</button></form>;
}
function Announcements({store,flash}:any){
 const [t,setT]=useState(""); const [b,setB]=useState("");
 return <><h1> الإعلانات</h1>
 {store.state.announcements.map((a:any)=><div className="card" key={a.id} style={{marginBottom:12}}><b>{a.title}</b><p className="mut">{a.body}</p></div>)}
 <form className="card" onSubmit={e=>{e.preventDefault();store.addAnnouncement(t,b);setT("");setB("");flash("تم نشر الإعلان");}}>
 <h3>إعلان جديد</h3><label>العنوان</label><input required value={t} onChange={e=>setT(e.target.value)}/>
 <label>النص</label><textarea required rows={3} value={b} onChange={e=>setB(e.target.value)}/>
 <button className="btn" style={{marginTop:12}}>نشر الإعلان</button></form></>;
}
function Coupons({store,flash}:any){
 const [code,setCode]=useState(""); const [d,setD]=useState(10);
 return <><h1> الكوبونات والتسويق</h1>
 <div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الكود</th><th>الخصم</th><th>الاستخدامات</th><th>الحالة</th></tr></thead>
 <tbody>{store.state.coupons.map((c:any)=><tr key={c.id}><td><b dir="ltr">{c.code}</b></td><td>{c.discount}%</td><td>{c.uses}</td>
 <td><span className="badge">{c.active?"نشط":"متوقف"}</span></td></tr>)}</tbody></table></div>
 <form className="card" style={{marginTop:18}} onSubmit={e=>{e.preventDefault();store.addCoupon(code.toUpperCase(),d);setCode("");flash("تم إنشاء الكوبون");}}>
 <h3>كوبون جديد</h3><div className="grid g2">
 <span><label>الكود</label><input required value={code} onChange={e=>setCode(e.target.value)} placeholder="WELCOME10"/></span>
 <span><label>نسبة الخصم %</label><input type="number" min={1} max={90} value={d} onChange={e=>setD(+e.target.value)}/></span></div>
 <button className="btn" style={{marginTop:14}}>إنشاء الكوبون</button></form>
 <div className="card" style={{marginTop:18}}><h3> برنامج الإحالة</h3>
 <p className="mut">رابطك: <b dir="ltr">arabiclightacademy.com/r/demo</b> — اكسب 15% عن كل طالب يسجل من رابطك. إحالاتك: 23 · أرباح الإحالة: 1,840 ج.م</p></div></>;
}
function QBank({store,flash}:any){
 const [qs,setQs]=useState<any[]>(store.quiz.questions);
 const [q,setQ]=useState(""); const [opts,setOpts]=useState(""); const [ans,setAns]=useState(0);
 return <><h1> بنك الأسئلة</h1>
 <StatRow items={[["quiz","إجمالي الأسئلة",qs.length+180],["layers","البنوك",6],["refund","الاستخدامات","3,420"],["target","متوسط النقاط",10]]}/>
 <div className="card" style={{marginTop:18}}><h3>أسئلة بنك العربية القرآنية</h3>
 {qs.map((x:any,i:number)=><div key={i} style={{borderBottom:"1px solid var(--line)",padding:"10px 0"}}>
 <b>{i+1}. {x.q}</b> <span className="badge">{x.points} نقاط</span>
 <p className="mut">{x.options.map((o:string,oi:number)=><span key={oi}>{oi===x.answer?"":"○"} {o} &nbsp;</span>)}</p></div>)}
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
 return <><h1> الواجبات</h1>
 <StatRow items={[["assign","إجمالي الواجبات",8],["check","نشطة",3],["inbox","تسليمات",214],["clock","بانتظار المراجعة",store.state.submissions.length+9]]}/>
 <div className="card" style={{marginTop:18,overflowX:"auto"}}><table><thead><tr><th>الواجب</th><th>الدورة</th><th>الموعد النهائي</th><th>النقاط</th><th>الحالة</th></tr></thead>
 <tbody>{store.state.assignments.map((a:any)=><tr key={a.id}><td><b>{a.title}</b></td><td>{a.course}</td><td>{a.due}</td><td>{a.points}</td>
 <td><span className="badge">{a.status}</span></td></tr>)}</tbody></table></div>
 {role==="student"
 ?<form className="card" style={{marginTop:18}} onSubmit={e=>{e.preventDefault();store.submitAssignment(text);setText("");flash("تم تسليم الواجب، بالتوفيق!");}}>
 <h3>تسليم واجب: إعراب آيات من سورة الفاتحة</h3>
 <textarea required rows={6} value={text} onChange={e=>setText(e.target.value)} placeholder="اكتب إعرابك هنا…"/>
 <button className="btn" style={{marginTop:12}}>تسليم الواجب</button>
 {store.state.submissions.map((s:any)=><p key={s.id} className="mut"> سُلّم في {s.date} — {s.status}</p>)}
 </form>
 :<AddForm title="واجب جديد" fields={["عنوان الواجب","الدورة","الموعد النهائي","النقاط"]} onAdd={()=>flash("تم إنشاء الواجب")}/>}</>;
}
function Messages({store,flash}:any){
 const [text,setText]=useState(""); const [sent,setSent]=useState<string[]>([]);
 return <><h1> الرسائل</h1>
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
 return <><h1> الإعدادات العامة وهوية العلامة</h1>
 <form className="card" onSubmit={e=>{e.preventDefault();store.saveSettings(s);flash("تم حفظ الإعدادات");}}>
 <div className="grid g2">
 <span><label>اسم الموقع</label><input value={s.siteName} onChange={e=>setS({...s,siteName:e.target.value})}/></span>
 <span><label>الشعار النصي</label><input value={s.tagline} onChange={e=>setS({...s,tagline:e.target.value})}/></span>
 <span><label>اللون الأساسي</label><input type="color" value={s.primary} onChange={e=>setS({...s,primary:e.target.value})} style={{height:48}}/></span>
 <span><label>لون التمييز</label><input type="color" value={s.accent} onChange={e=>setS({...s,accent:e.target.value})} style={{height:48}}/></span>
 <span><label>العملة</label><select value={s.currency} onChange={e=>setS({...s,currency:e.target.value})}>
 <option>ج.م</option><option>ر.س</option><option>$</option></select></span>
 <span><label>بريد إشعارات الإدارة </label><input type="email" value={s.notificationEmail||"arabiclightacademy@gmail.com"} onChange={e=>setS({...s,notificationEmail:e.target.value})}/></span>
 <span><label>لغة الموقع الافتراضية</label><select><option>العربية</option><option>English</option></select></span>
 </div>
 <button className="btn" style={{marginTop:16}}>حفظ الإعدادات</button>
 </form></>;
}
function Profile({store,flash}:any){
 const [tab,setTab]=useState("personal");
 return <><h1> الملف الشخصي</h1>
 <div className="tabs">{[["personal","معلومات شخصية"],["pro","معلومات مهنية"],["social","الروابط الاجتماعية"],["security","الأمان"],["notif","الإشعارات"]].map(([k,l])=>
 <button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>{l}</button>)}</div>
 <form className="card" onSubmit={e=>{e.preventDefault();flash("تم حفظ الملف الشخصي");}}>
 <div className="row"><Avatar name={store.state.user.name} size={72}/>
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
 price:+f.price,oldPrice:+f.oldPrice,rating:5,reviews:0,students:0,instructor:"i1",emoji:"",color:"#0f766e",
 status,featured:false,desc:f.desc||"وصف الدورة",learn:["هدف تعليمي أول","هدف تعليمي ثانٍ"],
 units:[{id:"u"+Date.now(),title:f.unit||"الوحدة الأولى",lessons:[{id:"l"+Date.now(),title:f.lesson||"الدرس الأول",duration:"10:00",type:"video"}]}]});
 flash(status==="published"?"تم نشر الدورة بنجاح ":"تم حفظ المسودة"); setSec("courses");
 };
 return <><h1> إنشاء دورة جديدة</h1>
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
 <p> <b>{f.title||"—"}</b> · {f.cat} · {f.level} · {f.price} ج.م</p>
 <p className="mut">{f.desc||"بدون وصف قصير"}</p>
 <p> {f.unit||"الوحدة الأولى"} {f.lesson||"الدرس الأول"}</p></>}
 <div className="row between" style={{marginTop:22}}>
 <button className="btn ghost" disabled={step===0} onClick={()=>setStep(step-1)}>→ السابق</button>
 <span className="row">
 <button className="btn ghost" onClick={()=>publish("draft")}>حفظ كمسودة</button>
 {step<6?<button className="btn" disabled={step===0&&!f.title} onClick={()=>setStep(step+1)}>التالي ←</button>
 :<button className="btn amber" onClick={()=>publish("published")}> نشر الدورة</button>}
 </span>
 </div>
 </div></>;
}

const STATUS_TONE:any={new:["#fdebd7","#b85c28"],contacted:["#e8f1fb","#1d5fa8"],scheduled:["#e6f4ee","#167a4a"],completed:["#eef0f2","#4b5563"],cancelled:["#fdecec","#b42318"],no_show:["#fdecec","#b42318"]};
function StatusBadge({s}:{s:string}){const t=STATUS_TONE[s]||STATUS_TONE.new;
 return <span className="badge" style={{background:t[0],color:t[1],whiteSpace:"nowrap"}}>{TRIAL_STATUS[s]||s}</span>;}
const fmtDate=(v?:string|null)=>v?new Date(v).toLocaleString("ar-EG",{dateStyle:"medium",timeStyle:"short"}):"—";
// "YYYY-MM-DDTHH:mm" in the admin's local time for <input type="datetime-local">.
const toLocalInput=(v?:string|null)=>{if(!v)return "";const d=new Date(v);const p=(n:number)=>String(n).padStart(2,"0");
 return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;};

function useTrialRows(store:any){
 const [rows,setRows]=useState<any[]>([]); const [loading,setLoading]=useState(true); const [err,setErr]=useState("");
 const load=async()=>{setLoading(true);const r=await store.loadTrialBookings();setRows(r.rows);setErr(r.error||"");setLoading(false);};
 useEffect(()=>{load();},[store.state.user?.id]);
 return {rows,loading,err,load,setRows};
}

function TrialsAdmin({store,flash}:any){
 const {rows,loading,err,load}=useTrialRows(store);
 const [filter,setFilter]=useState("all"); const [open,setOpen]=useState<string|null>(null);
 const [edit,setEdit]=useState<any>({}); const [saving,setSaving]=useState(false);
 const shown=rows.filter(r=>filter==="all"||r.status===filter);
 const count=(k:string)=>rows.filter(r=>r.status===k).length;
 const startEdit=(r:any)=>{setOpen(open===r.id?null:r.id);setEdit({status:r.status,scheduled_at:toLocalInput(r.scheduled_at),admin_notes:r.admin_notes||""});};
 const save=async(id:string)=>{setSaving(true);
  const e=await store.updateTrialBooking(id,{status:edit.status,scheduled_at:edit.scheduled_at?new Date(edit.scheduled_at).toISOString():null,admin_notes:edit.admin_notes||null});
  setSaving(false); if(e){flash(e==="NOT_ALLOWED"?"لا تملك صلاحية تعديل هذا الحجز":"تعذر حفظ التعديل، حاول مرة أخرى");return;}
  flash("تم حفظ الحجز"); setOpen(null); load();};
 return <><div className="row between" style={{flexWrap:"wrap",gap:10}}><h1 style={{margin:0}}>الحصص التجريبية</h1>
 <button className="btn ghost small" onClick={load}><Ico n="refresh" size={16}/> تحديث</button></div>
 <p className="mut">طلبات الحصص التجريبية المجانية من صفحة الحجز، الأحدث أولًا.</p>
 <StatRow items={[["inbox","طلبات جديدة",count("new")],["msg","تم التواصل",count("contacted")],["cal","مواعيد محددة",count("scheduled")],["check","حصص تمت",count("completed")]]}/>
 <div className="row" style={{gap:8,margin:"18px 0 12px",flexWrap:"wrap"}}>
 {[["all","الكل"],...Object.entries(TRIAL_STATUS)].map(([k,v])=><button key={k} className={"btn small"+(filter===k?"":" ghost")} onClick={()=>setFilter(k)}>{v}{k!=="all"?` (${count(k)})`:` (${rows.length})`}</button>)}
 </div>
 {err?<Empty icon="lock" title="تعذر تحميل الحجوزات" text="تأكد أن حسابك مدير ثم حدّث الصفحة."/>
 :loading?<div className="card"><p className="mut" style={{margin:0}}>جارٍ تحميل الحجوزات…</p></div>
 :!shown.length?<Empty icon="cal" title="لا توجد حجوزات هنا بعد" text="أي حجز جديد من صفحة الحجز سيظهر في هذه القائمة." cta="فتح صفحة الحجز" href="/book"/>
 :<div className="card" style={{overflowX:"auto"}}><table><thead><tr><th>الاسم</th><th>التواصل</th><th>البرنامج</th><th>المواعيد المناسبة</th><th>تاريخ الطلب</th><th>الحالة</th><th></th></tr></thead><tbody>
 {shown.map((r:any)=><Fragment key={r.id}><tr>
 <td><b>{r.full_name}</b>{r.user_id&&<span className="mut" style={{display:"block",fontSize:12}}>لديه حساب</span>}</td>
 <td><a href={`https://wa.me/${String(r.phone).replace(/[^0-9]/g,"")}`} target="_blank" rel="noreferrer" dir="ltr" style={{display:"block",fontWeight:700}}>{r.phone}</a>
 <a href={`mailto:${r.email}`} dir="ltr" style={{fontSize:13}}>{r.email}</a></td>
 <td>{PROGRAMS[r.program]||r.program}<span className="mut" style={{display:"block",fontSize:12.5}}>{r.learner==="child"?`لطفل${r.learner_age?` (${r.learner_age} سنة)`:""}`:`لنفسه · ${LEVELS[r.level]||"—"}`}</span></td>
 <td style={{maxWidth:220}}>{r.preferred_times||"—"}{r.timezone&&<span className="mut" dir="ltr" style={{display:"block",fontSize:12}}>{r.timezone}{r.country?` · ${r.country}`:""}</span>}</td>
 <td style={{whiteSpace:"nowrap"}}>{fmtDate(r.created_at)}</td>
 <td><StatusBadge s={r.status}/>{r.scheduled_at&&<span className="mut" style={{display:"block",fontSize:12,whiteSpace:"nowrap"}}>{fmtDate(r.scheduled_at)}</span>}</td>
 <td><button className="btn small ghost" onClick={()=>startEdit(r)}>{open===r.id?"إغلاق":"إدارة"}</button></td></tr>
 {open===r.id&&<tr><td colSpan={7} style={{background:"var(--bg2, #faf6f0)"}}>
 {r.notes&&<p style={{margin:"0 0 10px",lineHeight:1.9}}><b>ملاحظات الطالب:</b> {r.notes}</p>}
 {r.source&&<p className="mut" style={{margin:"0 0 10px",fontSize:13}} dir="ltr">{r.source}</p>}
 <div className="grid g3" style={{gap:12}}>
 <span><label>الحالة</label><select value={edit.status} onChange={e=>setEdit({...edit,status:e.target.value})}>{Object.entries(TRIAL_STATUS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></span>
 <span><label>موعد الحصة (بتوقيتك)</label><input type="datetime-local" value={edit.scheduled_at} onChange={e=>setEdit({...edit,scheduled_at:e.target.value})}/></span>
 <span><label>ملاحظات داخلية</label><input maxLength={2000} value={edit.admin_notes} onChange={e=>setEdit({...edit,admin_notes:e.target.value})} placeholder="لا تظهر للطالب"/></span>
 </div>
 <button className="btn small" style={{marginTop:12}} disabled={saving} onClick={()=>save(r.id)}>{saving?"جارٍ الحفظ…":"حفظ"}</button>
 </td></tr>}</Fragment>)}
 </tbody></table></div>}</>;
}

function MyTrials({store}:any){
 const {rows,loading}=useTrialRows(store);
 return <><div className="row between" style={{flexWrap:"wrap",gap:10}}><h1 style={{margin:0}}>حصصي التجريبية</h1>
 <Link className="btn small" href="/book"><Ico n="cal" size={16}/> حجز حصة تجريبية</Link></div>
 <p className="mut">تابع حالة طلبات الحصص التجريبية المرتبطة بحسابك.</p>
 {loading?<div className="card"><p className="mut" style={{margin:0}}>جارٍ التحميل…</p></div>
 :!rows.length?<Empty icon="cal" title="لا توجد حجوزات بعد" text="احجز درسك التجريبي المجاني، وسيتواصل معك فريقنا لتحديد الموعد." cta="احجز الآن" href="/book"/>
 :<div className="grid g2">{rows.map((r:any)=><div className="card" key={r.id}>
 <div className="row between" style={{flexWrap:"nowrap",gap:10}}><h3 style={{margin:0}}>{PROGRAMS[r.program]||r.program}</h3><StatusBadge s={r.status}/></div>
 <p className="mut" style={{margin:"8px 0 0",lineHeight:1.9}}>{r.learner==="child"?`لطفلي${r.learner_age?` (${r.learner_age} سنة)`:""}`:"لي أنا"} · طلبت في {fmtDate(r.created_at)}</p>
 {r.scheduled_at?<p style={{margin:"8px 0 0",fontWeight:800}}>موعد الحصة: {fmtDate(r.scheduled_at)}</p>
 :<p className="mut" style={{margin:"8px 0 0"}}>سنتواصل معك لتحديد الموعد على: {r.preferred_times||"—"}</p>}
 </div>)}</div>}</>;
}

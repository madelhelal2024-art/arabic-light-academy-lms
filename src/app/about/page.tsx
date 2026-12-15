import Link from "next/link";

const BROWN = "#3b2416", ORANGE = "#e07b39", CREAM = "#faf3e7";

export default function About(){return <>
 <section className="hero" style={{padding:"52px 0 46px",textAlign:"center"}}><div className="wrap" style={{maxWidth:820}}>
  <span className="badge amber">من نحن · About Us</span>
  <h1 style={{fontSize:"clamp(28px,4.4vw,44px)",margin:"12px 0 8px"}}>أكاديمية النور العربية</h1>
  <p style={{margin:"0 auto"}}>Arabic Light Academy — منصة متخصصة في تعليم اللغة العربية والقرآن الكريم
   والتجويد والدراسات الإسلامية للكبار والأطفال، داخل الوطن العربي وخارجه.</p>
  <div className="row" style={{justifyContent:"center",marginTop:30,gap:38}}>
   {[["+12,000","متعلم حول العالم"],["+40","دولة"],["4.9 ⭐","متوسط التقييم"],["+300","حلقة مباشرة شهريًا"]].map(([n,l])=>
    <div key={l}><div className="stat" style={{color:"#f6c177"}}>{n}</div><div style={{opacity:.88}}>{l}</div></div>)}
  </div>
 </div></section>

 <div className="wrap" style={{padding:"44px 18px 10px",maxWidth:920}}>
  <p style={{lineHeight:2.05,fontSize:17.5,marginTop:0}}>
   رسالتنا أن يفهم كل مسلم ما يتلوه في صلاته، وأن يتذوق جمال العربية بنور ووضوح.
   لذلك بنينا مسارات متدرجة في <b style={{color:BROWN}}>العربية</b> و<b style={{color:BROWN}}>القرآن الكريم</b> و
   <b style={{color:BROWN}}>التجويد</b> و<b style={{color:BROWN}}>الدراسات الإسلامية</b>، تجمع بين الحصص المباشرة
   مع مدرسين متخصصين ومجازين، ودورات مسجلة منظمة، وكتب واختبارات وشهادات إتمام.
  </p>
  <p style={{lineHeight:2.05,fontSize:17.5}}>
   نبدأ مع كل طالب بدرس تجريبي مجاني نقيّم فيه مستواه، ثم نضع خطة مخصصة تناسب هدفه ووقته ومنطقته الزمنية —
   سواء كان طفلًا يتعلم الحروف بالقصص واللعب، أو بالغًا يريد إتقان التلاوة وحفظ القرآن وفهم آياته.
  </p>

  <div className="grid g3" style={{margin:"30px 0"}}>
   {[["🎯","رسالتنا","عربية قرآنية مفهومة لكل مسلم في العالم، بتعليم متقن ومتابعة شخصية."],
     ["👁️","رؤيتنا","أن نكون المنصة الأولى لتعليم العربية والقرآن والتجويد تفاعليًا حول العالم."],
     ["💎","قيمنا","الإتقان، والتيسير، والصدق في الأسعار والوعود، والمتابعة الشخصية لكل طالب."]].map(([e,t,d])=>
    <div className="card" key={t}>
     <div style={{width:54,height:54,borderRadius:16,background:"#f3e2c7",display:"grid",placeItems:"center",fontSize:27,marginBottom:10}}>{e}</div>
     <h3 style={{color:BROWN}}>{t}</h3><p className="mut" style={{lineHeight:1.9,margin:0}}>{d}</p></div>)}
  </div>

  <h2 style={{color:BROWN}}>لماذا أكاديمية النور العربية؟</h2>
  <div className="grid g2" style={{marginBottom:8}}>
   {[["🗺️","مناهج متدرجة واضحة","من الحروف والأصوات إلى قراءة الآيات وفهمها وإعرابها، بمستويات محددة للكبار والأطفال."],
     ["🧑‍🏫","مدرسون مجازون ومتخصصون","فريق متخصص في التجويد والقراءات وتعليم العربية لغير الناطقين بها."],
     ["🎥","حصص مباشرة مرنة","فردية أو مجموعات صغيرة، بمواعيد تناسب كل المناطق الزمنية وإعادة جدولة سهلة."],
     ["🏆","اختبارات وشهادات","قياس مستمر للتقدم، وشهادة إتمام برقم تحقق عند إكمال كل دورة أو مستوى."],
     ["⭐","برامج أطفال محببة","قصص وأغاني وألعاب تفاعلية، مع تقارير تقدم دورية لأولياء الأمور."],
     ["💳","دفع سهل وآمن","بطاقات بنكية وPayPal وتحويل بنكي، وفودافون كاش وفوري وأورانج كاش داخل مصر."]].map(([e,t,d])=>
    <div className="card" key={t} style={{display:"flex",gap:14}}>
     <span style={{fontSize:32}}>{e}</span>
     <span><h3 style={{color:BROWN,margin:"2px 0"}}>{t}</h3>
      <p className="mut" style={{lineHeight:1.9,margin:0}}>{d}</p></span></div>)}
  </div>
 </div>

 <section className="block" style={{background:CREAM}}><div className="wrap" style={{maxWidth:820,textAlign:"center"}}>
  <h2 style={{color:BROWN,fontSize:"clamp(24px,3.4vw,34px)"}}>جاهز تبدأ رحلتك مع العربية والقرآن؟</h2>
  <p className="mut" style={{lineHeight:1.95}}>احجز درسك التجريبي المجاني اليوم، وسنقيّم مستواك ونرشح لك المسار والخطة الأنسب.</p>
  <div className="row" style={{justifyContent:"center",marginTop:18}}>
   <Link href="/register" className="btn amber" style={{fontSize:16,padding:"12px 28px"}}>احجز درسًا تجريبيًا مجانًا</Link>
   <Link href="/courses" className="btn ghost" style={{fontSize:16,padding:"12px 28px"}}>تصفح الدورات</Link>
   <Link href="/contact" className="btn ghost" style={{fontSize:16,padding:"12px 28px"}}>تواصل معنا</Link>
  </div>
 </div></section>
</>;}

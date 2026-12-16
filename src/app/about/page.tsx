import Link from "next/link";
import { Icon, LogoMark } from "@/components/ui";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";
const HERO_IMG = "/images/quran.jpg";

const VALUES: [string, string, string][] = [
  ["heart", "الإخلاص", "نعلّم العربية والقرآن ابتغاء وجه الله، ونجعل نفع الطالب مقدَّمًا على أي اعتبار آخر."],
  ["award", "الجودة", "مناهج متدرجة مدروسة ومدرسون متخصصون ومجازون، ومراجعة مستمرة لمحتوى الدروس وطريقة تقديمها."],
  ["target", "الاحترافية", "تنظيم دقيق للمواعيد والحصص والتقارير، وتواصل واضح وسريع مع الطالب وولي الأمر."],
  ["refresh", "المتابعة", "متابعة فردية لكل طالب: واجبات وتصحيح تلاوة وتقارير تقدم دورية حتى يصل إلى هدفه."],
  ["clock", "المرونة", "مواعيد تناسب جميع المناطق الزمنية، وحصص فردية أو مجموعات صغيرة، وإعادة جدولة سهلة."],
  ["check", "الأمانة", "أسعار واضحة بلا مفاجآت، ووعود نلتزم بها في المواعيد والمحتوى والشهادات."],
];

const WHY: [string, string, string][] = [
  ["cap", "مدرسون مجازون ومتخصصون", "فريق متخصص في التجويد والقراءات وتعليم العربية لغير الناطقين بها وللأطفال."],
  ["book", "مناهج متدرجة واضحة", "مستويات العربية من منهج «العربية بين يديك»، وتجويد يبدأ من مخارج الحروف حتى الإتقان."],
  ["calendar", "حصص مباشرة مرنة", "حصص فردية أو مجموعات صغيرة بمواعيد تناسب وقتك ومنطقتك الزمنية أينما كنت."],
  ["users", "اهتمام شخصي بكل طالب", "خطة مخصصة تبدأ بدرس تجريبي مجاني وتقييم للمستوى، ومتابعة مستمرة للتقدم."],
  ["award", "اختبارات وشهادات إتمام", "قياس منتظم للتقدم، وشهادة إتمام برقم تحقق عند إنهاء كل دورة أو مستوى."],
  ["heart", "بيئة تعليمية محفزة", "أجواء ودية مشجعة للكبار والأطفال، مع متابعة شخصية لكل طالب حتى يحقق هدفه."],
];

export default function About() {
  return (
    <>
      {/* hero: text + photo */}
      <section style={{ background: `linear-gradient(135deg, ${BROWN} 0%, ${BROWN2} 100%)`, padding: "56px 0 52px", color: "#FDF6EC" }}>
        <div className="wrap" style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 420px", minWidth: 280 }}>
            <span className="badge amber">Arabic Light Academy</span>
            <h1 style={{ color: "#fff", fontSize: 40, margin: "12px 0 8px" }}>من نحن</h1>
            <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, marginBottom: 16 }} />
            <p style={{ lineHeight: 2.05, fontSize: 17, margin: 0, color: "#F3E2C7" }}>
              Arabic Light Academy منصة متخصصة في تعليم اللغة العربية والقرآن الكريم
              والتجويد والدراسات الإسلامية للكبار والأطفال، داخل الوطن العربي وخارجه،
              بحصص مباشرة عبر الإنترنت مع مدرسين ومدرسات متخصصين ومجازين.
            </p>
            <p style={{ lineHeight: 2.05, fontSize: 17, color: "#F3E2C7" }}>
              رسالتنا أن يفهم كل مسلم ما يتلوه في صلاته، وأن يتذوق جمال العربية بنور
              ووضوح. لذلك بنينا مسارات متدرجة تجمع بين الحصص المباشرة والدورات
              المسجلة والكتب والاختبارات وشهادات الإتمام، ونبدأ مع كل طالب بدرس
              تجريبي مجاني نقيّم فيه مستواه ونضع له خطة تناسب هدفه ووقته.
            </p>
            <div className="row" style={{ marginTop: 20 }}>
              <Link href="/register" className="btn amber" style={{ padding: "12px 28px", fontSize: 16 }}>احجز درسًا تجريبيًا مجانًا</Link>
              <Link href="/courses" className="btn ghost" style={{ padding: "12px 28px", fontSize: 16 }}>تصفح الدورات</Link>
            </div>
          </div>
          <div style={{ flex: "1 1 380px", minWidth: 280 }}>
            <img src={HERO_IMG} alt="طالب يقرأ القرآن الكريم" loading="lazy"
              style={{ width: "100%", height: 380, objectFit: "cover", borderRadius: 20, boxShadow: "0 18px 44px rgba(74,42,24,.20)", display: "block" }} />
          </div>
        </div>
      </section>

      {/* stats */}
      <div className="wrap" style={{ padding: "40px 20px 0" }}>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", textAlign: "center" }}>
          {[["500+", "طالب"], ["4+", "دول"], ["50+", "دورة"], ["30+", "مدرّسًا"]].map(([n, l]) => (
            <div className="card" key={l} style={{ padding: "26px 18px" }}>
              <div dir="ltr" style={{ fontSize: 36, fontWeight: 900, color: ORANGE, lineHeight: 1.2 }}>{n}</div>
              <div style={{ color: BROWN, fontWeight: 800, marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* logo card */}
      <div className="wrap" style={{ padding: "44px 20px 6px" }}>
        <div className="card" style={{ textAlign: "center", padding: "52px 24px 44px", borderRadius: 20 }}>
          <div style={{ display: "grid", placeItems: "center" }}><LogoMark size={170} /></div>
          <div style={{ color: BROWN, fontWeight: 900, fontSize: 24, marginTop: 16 }}>Arabic Light Academy</div>
          <p className="mut" style={{ maxWidth: 640, margin: "14px auto 0", lineHeight: 2 }}>
            نور العربية والقرآن يصل إليك أينما كنت: تعليم متقن، ومتابعة شخصية،
            وخطوات واضحة من أول حرف حتى الطلاقة والإتقان بإذن الله.
          </p>
        </div>
      </div>

      {/* values */}
      <section style={{ padding: "44px 0 8px" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <h2 style={{ color: BROWN, fontSize: 32, margin: "0 0 6px" }}>قيمنا</h2>
            <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto" }} />
          </div>
          <div className="grid g3">
            {VALUES.map(([icon, title, desc]) => (
              <div className="card" key={title} style={{ textAlign: "center", padding: "30px 24px", borderRadius: 18 }}>
                <div style={{ width: 66, height: 66, margin: "0 auto 14px", borderRadius: "50%", background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center" }}>
                  <Icon name={icon} size={30} />
                </div>
                <h3 style={{ color: BROWN, fontSize: 20, margin: "0 0 6px" }}>{title}</h3>
                <p className="mut" style={{ lineHeight: 1.95, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* steps */}
      <section style={{ padding: "44px 0 8px" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <h2 style={{ color: BROWN, fontSize: 32, margin: "0 0 6px" }}>ابدأ التعلّم</h2>
            <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto" }} />
          </div>
          <div className="grid g3">
            {[["01", "حدّد مستواك", "احجز اختبار تحديد مستوى مجاني لنتعرف على مستواك الحالي في العربية أو التلاوة."],
              ["02", "اختر برنامجك", "نرشح لك الدورة أو خطة الحصص المباشرة المناسبة لمستواك وهدفك ووقتك."],
              ["03", "ابدأ التعلّم", "ابدأ حصصك ودروسك مع مدرّس متخصص ومتابعة مستمرة حتى الإتقان."]].map(([n, t, d]) => (
              <div className="card" key={n} style={{ padding: "26px 24px", borderRadius: 18 }}>
                <div dir="ltr" style={{ textAlign: "right", fontSize: 34, fontWeight: 900, color: ORANGE, lineHeight: 1.1, marginBottom: 10 }}>{n}</div>
                <h3 style={{ color: BROWN, fontSize: 19, margin: "0 0 8px" }}>{t}</h3>
                <p className="mut" style={{ lineHeight: 1.9, margin: 0 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* why us */}
      <section style={{ background: CREAM, padding: "48px 0 56px", marginTop: 44, borderTop: "1px solid #F0E4D2" }}>
        <div className="wrap">
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <h2 style={{ color: BROWN, fontSize: 32, margin: "0 0 6px" }}>لماذا تختارنا؟</h2>
            <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto" }} />
          </div>
          <div className="grid g3">
            {WHY.map(([icon, title, desc]) => (
              <div className="card" key={title} style={{ display: "flex", gap: 16, padding: "24px 22px", borderRadius: 18, alignItems: "flex-start" }}>
                <span style={{ width: 54, height: 54, flexShrink: 0, borderRadius: 16, background: `linear-gradient(135deg, ${BROWN2}, ${BROWN})`, color: "#F2C894", display: "grid", placeItems: "center" }}>
                  <Icon name={icon} size={26} />
                </span>
                <span>
                  <h3 style={{ color: BROWN, fontSize: 18.5, margin: "2px 0 5px" }}>{title}</h3>
                  <p className="mut" style={{ lineHeight: 1.9, margin: 0 }}>{desc}</p>
                </span>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 40 }}>
            <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 8px" }}>جاهز تبدأ رحلتك مع العربية والقرآن؟</h2>
            <p className="mut" style={{ lineHeight: 1.95, margin: 0 }}>
              احجز درسك التجريبي المجاني اليوم، وسنقيّم مستواك ونرشح لك المسار والخطة الأنسب.
            </p>
            <div className="row" style={{ justifyContent: "center", marginTop: 18 }}>
              <Link href="/register" className="btn amber" style={{ padding: "12px 30px", fontSize: 16 }}>ابدأ الآن مجانًا</Link>
              <Link href="/contact" className="btn ghost" style={{ padding: "12px 30px", fontSize: 16 }}>تواصل معنا</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

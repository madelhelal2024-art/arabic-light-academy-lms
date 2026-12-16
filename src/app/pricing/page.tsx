import Link from "next/link";

const BROWN_D = "#4A2A18", ORANGE = "#E67E22", CREAM = "#FDF6EC";

// RTL order: first card sits on the right. Individual is the featured middle card.
const PLANS = [
  {
    name: "المجموعة الصغيرة", nameEn: "Small Group",
    price: 8,
    featured: false,
    features: [
      "مجموعة صغيرة حتى 4 طلاب",
      "حصص مباشرة تفاعلية",
      "اهتمام شخصي وتصحيح تلاوة",
      "واجبات ومتابعة فردية",
      "تقارير تقدم دورية",
    ],
  },
  {
    name: "الباقة الفردية", nameEn: "Individual",
    price: 12,
    featured: true,
    features: [
      "طالب واحد فقط",
      "خطة مخصصة بالكامل",
      "مواعيد مرنة تناسبك",
      "متابعة فردية مستمرة",
      "تقارير تقدم دورية",
    ],
  },
  {
    name: "الباقة الاقتصادية", nameEn: "Economy",
    price: 6,
    featured: false,
    features: [
      "مجموعة حتى 6 طلاب",
      "حصص مباشرة تفاعلية",
      "متابعة وتقارير تقدم",
      "مواعيد مرنة",
    ],
  },
];

export default function Pricing() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>الأسعار</h1>
          <div className="hero-rule" />
          <p>خطط مرنة تناسب احتياجاتك التعليمية</p>
        </div>
      </section>
      <section style={{ background: CREAM, padding: "56px 0 72px" }}>
      <div className="wrap">

        <div className="grid g3" style={{ alignItems: "stretch" }}>
          {PLANS.map((p) => (
            <article key={p.name} className="card" style={{
              position: "relative", textAlign: "center",
              padding: "34px 28px 28px",
              display: "flex", flexDirection: "column",
              background: p.featured ? CREAM : "#fff",
              border: p.featured ? `2px solid ${ORANGE}` : "1px solid #EFE3D0",
              boxShadow: p.featured ? "0 18px 40px rgba(230,126,34,.18)" : undefined,
            }}>
              {p.featured && (
                <span style={{
                  position: "absolute", top: -15, left: "50%",
                  transform: "translateX(-50%)", whiteSpace: "nowrap",
                  background: ORANGE, color: "#fff", borderRadius: 999,
                  padding: "5px 18px", fontSize: 13, fontWeight: 800,
                }}>
                  الأكثر شعبية
                </span>
              )}
              <h2 style={{ fontSize: 23, color: BROWN_D, margin: "0 0 4px" }}>{p.name}</h2>
              <p dir="ltr" className="mut" style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14 }}>{p.nameEn}</p>
              <p className="row" style={{
                justifyContent: "center", alignItems: "baseline", gap: 7, margin: "0 0 6px",
              }}>
                <span dir="ltr" style={{ fontSize: 42, fontWeight: 900, color: BROWN_D, lineHeight: 1.1 }}>
                  ${p.price}
                </span>
                <span className="mut" style={{ fontSize: 15, fontWeight: 700 }}>/ ساعة</span>
              </p>
              <ul style={{
                listStyle: "none", margin: "18px 0 26px", padding: 0, textAlign: "right",
              }}>
                {p.features.map((f) => (
                  <li key={f} style={{ padding: "7px 0", lineHeight: 1.85, fontSize: 15 }}>
                    <span style={{ color: ORANGE, fontWeight: 900, marginInlineEnd: 9 }}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="btn amber" style={{
                marginTop: "auto", width: "100%", justifyContent: "center",
                background: ORANGE, borderColor: ORANGE,
                fontSize: 16, padding: "13px 24px",
              }}>
                اشترك الآن
              </Link>
            </article>
          ))}
        </div>

        <div className="card" style={{ marginTop: 48, padding: "30px 32px" }}>
          <h2 style={{ color: BROWN_D, fontSize: 27, margin: "0 0 16px" }}>أسئلة عن الدفع</h2>
          {[
            ["ما طرق الدفع المتاحة؟", "نقبل البطاقات البنكية (Visa / Mastercard) وPayPal والتحويل البنكي، وداخل مصر: فودافون كاش وفوري وأورانج كاش."],
            ["هل الدفع آمن؟", "نعم، تتم المدفوعات عبر بوابات دفع آمنة ومشفرة، ولا نحتفظ ببيانات بطاقتك البنكية على خوادمنا."],
            ["هل يمكنني الدفع بعملة بلدي؟", "تُعرض الأسعار بالدولار الأمريكي وتُحوَّل تلقائيًا إلى عملة بطاقتك عند الدفع، وداخل مصر يمكن الدفع بالجنيه عبر المحافظ الإلكترونية وفوري."],
            ["هل يوجد اختبار تحديد مستوى مجاني؟", "نعم، احجز اختبار تحديد مستوى مجانيًا قبل الاشتراك لنرشح لك الخطة والبرنامج المناسبين دون أي التزام."],
          ].map(([q, a]) => (
            <details key={q} style={{ borderTop: "1px solid #EFE3D0", padding: "14px 2px" }}>
              <summary style={{ cursor: "pointer", fontWeight: 800, color: BROWN_D }}>{q}</summary>
              <p className="mut" style={{ lineHeight: 2, margin: "10px 0 2px" }}>{a}</p>
            </details>
          ))}
        </div>

        <div style={{
          marginTop: 34, textAlign: "center", borderRadius: 20, padding: "40px 28px",
          background: `linear-gradient(135deg, ${BROWN_D}, #6B3A1F)`, color: "#FDF6EC",
        }}>
          <h2 style={{ color: "#fff", fontSize: 29, margin: "0 0 10px" }}>ابدأ رحلتك مع العربية والقرآن اليوم</h2>
          <p style={{ color: "#F3E2C7", lineHeight: 1.95, margin: "0 auto 22px", maxWidth: 560 }}>
            احجز اختبار تحديد مستوى مجانيًا، وسنرشح لك الخطة المناسبة لمستواك وهدفك ووقتك.
          </p>
          <Link href="/register" className="btn amber" style={{ background: ORANGE, borderColor: ORANGE, fontSize: 16, padding: "13px 34px" }}>
            احجز اختبار تحديد مستوى مجانًا
          </Link>
        </div>
      </div>
      </section>
    </>
  );
}

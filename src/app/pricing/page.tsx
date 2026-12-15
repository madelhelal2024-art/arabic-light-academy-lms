import Link from "next/link";

const BROWN_D = "#4A2A18", ORANGE = "#E67E22", CREAM = "#FDF6EC";

// RTL order: first card sits on the right. Individual is the featured middle card.
const PLANS = [
  {
    name: "Small Group",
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
    name: "Individual",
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
    name: "Economy",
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
    <section style={{ background: CREAM, padding: "56px 0 72px" }}>
      <div className="wrap">
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          <h1 style={{ fontSize: "clamp(28px,3.6vw,34px)", color: BROWN_D, margin: "0 0 8px" }}>
            الأسعار
          </h1>
          <p className="mut" style={{ fontSize: 17, lineHeight: 1.9, margin: 0 }}>
            خطط مرنة تناسب احتياجاتك التعليمية
          </p>
        </div>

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
              <h2 dir="ltr" style={{ fontSize: 22, color: BROWN_D, margin: "0 0 14px" }}>
                {p.name}
              </h2>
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
      </div>
    </section>
  );
}

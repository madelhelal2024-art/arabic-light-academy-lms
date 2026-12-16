import Link from "next/link";
import { testimonials } from "@/lib/seed";
import { Icon } from "@/components/ui";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";

export default function Testimonials() {
  return (
    <>
      <section style={{ background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, padding: "54px 0 50px", textAlign: "center" }}>
        <div className="wrap" style={{ maxWidth: 760 }}>
          <h1 style={{ color: "#fff", fontSize: 36, margin: "0 0 8px" }}>آراء العملاء</h1>
          <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 14px" }} />
          <p style={{ margin: 0, lineHeight: 2, fontSize: 17, color: "#F2DFC8" }}>
            ماذا يقول طلابنا وأولياء الأمور عن تجربتهم مع Arabic Light Academy
            في العربية والتجويد وحفظ القرآن الكريم؟
          </p>
        </div>
      </section>

      <div className="wrap" style={{ padding: "40px 20px 60px" }}>
        <div className="grid g3">
          {testimonials.map((t) => (
            <figure key={t.name} className="card" style={{ margin: 0, padding: "28px 26px", borderRadius: 18, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", gap: 3, color: ORANGE }} aria-label={`التقييم ${t.stars} من 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} style={{ opacity: i < t.stars ? 1 : 0.25, display: "grid", placeItems: "center" }}>
                    <Icon name="star" size={19} />
                  </span>
                ))}
              </div>
              <blockquote style={{ margin: "16px 0 20px", lineHeight: 2.05, fontSize: 16.5, flex: 1 }}>
                «{t.text}»
              </blockquote>
              <figcaption style={{ display: "flex", alignItems: "center", gap: 13, borderTop: "1px dashed #EAD9BE", paddingTop: 16 }}>
                <span style={{ width: 50, height: 50, flexShrink: 0, borderRadius: "50%",
                  background: `linear-gradient(135deg, ${ORANGE}, ${BROWN2})`, color: "#fff",
                  display: "grid", placeItems: "center", fontWeight: 900, fontSize: 20 }}>
                  {t.name.trim().charAt(0)}
                </span>
                <span>
                  <b style={{ color: BROWN, display: "block", lineHeight: 1.5 }}>{t.name}</b>
                  <span className="mut" style={{ fontSize: 13.5, fontWeight: 700 }}>{t.course}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 44, background: CREAM, border: "1px solid #F0E4D2", borderRadius: 18, padding: "38px 28px" }}>
          <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 8px" }}>كن قصّة النجاح التالية</h2>
          <p className="mut" style={{ lineHeight: 2, margin: 0 }}>
            ابدأ بدرس تجريبي مجاني، وقيّم مستواك مع مدرّس متخصص قبل أي التزام.
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: 18 }}>
            <Link href="/register" className="btn amber" style={{ padding: "12px 30px", fontSize: 16 }}>احجز درسًا تجريبيًا مجانًا</Link>
            <Link href="/courses" className="btn ghost" style={{ padding: "12px 30px", fontSize: 16 }}>تصفح الدورات</Link>
          </div>
        </div>
      </div>
    </>
  );
}

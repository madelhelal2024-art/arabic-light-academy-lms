import Link from "next/link";
import { faqs } from "@/lib/seed";

const BROWN = "#4A2A18", ORANGE = "#E67E22", CREAM = "#FDF6EC";

export default function Faq() {
  return (
    <>
      <section style={{ background: CREAM, padding: "52px 0 46px", borderBottom: "1px solid #F0E4D2", textAlign: "center" }}>
        <div className="wrap" style={{ maxWidth: 760 }}>
          <h1 style={{ color: BROWN, fontSize: 36, margin: "0 0 8px" }}>الأسئلة الشائعة</h1>
          <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 14px" }} />
          <p className="mut" style={{ margin: 0, lineHeight: 2, fontSize: 17 }}>
            إجابات عن أكثر الأسئلة تكرارًا حول الدرس التجريبي والأسعار وطرق الدفع
            والمواعيد والشهادات. لم تجد سؤالك؟ راسلنا وسنجيبك بإذن الله.
          </p>
        </div>
      </section>

      <div className="wrap" style={{ padding: "36px 20px 60px", maxWidth: 920 }}>
        {faqs.map((f, i) => (
          <details key={f.q} className="card" style={{ borderRadius: 16, padding: "20px 24px", margin: "0 0 14px" }}>
            <summary style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ width: 38, height: 38, flexShrink: 0, borderRadius: "50%", background: "#FDEBD7", color: ORANGE,
                display: "grid", placeItems: "center", fontWeight: 900, fontSize: 16 }}>
                {(i + 1).toLocaleString("ar-EG")}
              </span>
              <span style={{ color: BROWN, fontSize: 17.5 }}>{f.q}</span>
            </summary>
            <p className="mut" style={{ lineHeight: 2.05, margin: "14px 0 2px", paddingInlineStart: 52 }}>{f.a}</p>
          </details>
        ))}

        <div className="card" style={{ textAlign: "center", padding: "36px 28px", borderRadius: 18, background: CREAM, marginTop: 28 }}>
          <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 8px" }}>ما زال لديك سؤال؟</h2>
          <p className="mut" style={{ lineHeight: 2, margin: 0 }}>
            فريقنا يرد يوميًا من 9 صباحًا إلى 9 مساءً بتوقيت القاهرة،
            أو احجز درسك التجريبي المجاني وجرّب بنفسك.
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: 18 }}>
            <Link href="/contact" className="btn amber" style={{ padding: "12px 30px", fontSize: 16 }}>تواصل معنا</Link>
            <Link href="/register" className="btn ghost" style={{ padding: "12px 30px", fontSize: 16 }}>احجز درسًا تجريبيًا مجانًا</Link>
          </div>
        </div>
      </div>
    </>
  );
}

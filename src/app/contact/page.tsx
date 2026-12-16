"use client";
import { useState } from "react";
import { notifyAdmin, ADMIN_EMAIL } from "@/lib/email";
import { Icon } from "@/components/ui";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";

const field: React.CSSProperties = {
  width: "100%", padding: "13px 16px", borderRadius: 12,
  border: "1.5px solid #E3DCD2", background: "#FBFAF7", fontSize: 15.5,
};
const label: React.CSSProperties = { display: "block", fontWeight: 800, color: BROWN, margin: "16px 0 7px", fontSize: 14.5 };

export default function Contact() {
  const [sent, setSent] = useState(false);

  const cards: [string, string, React.ReactNode][] = [
    ["mail", "البريد الإلكتروني",
      <a href="mailto:info@arabiclightacademy.com" dir="ltr" className="email-nowrap" style={{ color: ORANGE, fontWeight: 800 }}>info@arabiclightacademy.com</a>],
    ["phone", "الهاتف", <a href="tel:+20212345678" dir="ltr" style={{ color: ORANGE, fontWeight: 800 }}>+20 2 1234 5678</a>],
    ["phone", "واتساب", <a href="https://wa.me/201098171277" target="_blank" rel="noreferrer" dir="ltr" style={{ color: ORANGE, fontWeight: 800 }}>+201098171277</a>],
    ["clock", "ساعات العمل", "يوميًا من 9 صباحًا إلى 9 مساءً بتوقيت القاهرة."],
    ["globe", "التعليم عن بُعد", "حصص مباشرة عبر الإنترنت لجميع دول العالم وكل المناطق الزمنية."],
  ];

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>تواصل معنا</h1>
          <div className="hero-rule" />
          <p>
            استفسار عن دورة أو حصة تجريبية؟ راسلنا وسنرد عليك
            خلال يوم عمل واحد بإذن الله.
          </p>
        </div>
      </section>

      <div className="wrap" style={{ padding: "36px 20px 60px" }}>
        <div className="grid g4" style={{ marginBottom: 26 }}>
          {cards.map(([icon, title, desc]) => (
            <div className="card" key={title} style={{ textAlign: "center", padding: "28px 20px", borderRadius: 18 }}>
              <div style={{ width: 62, height: 62, margin: "0 auto 12px", borderRadius: "50%", background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center" }}>
                <Icon name={icon} size={28} />
              </div>
              <h3 style={{ color: BROWN, fontSize: 18, margin: "0 0 6px" }}>{title}</h3>
              <p className="mut" style={{ margin: 0, lineHeight: 1.9 }}>{desc}</p>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ flex: "2 1 500px", minWidth: 280 }}>
            {sent ? (
              <div className="card" style={{ textAlign: "center", padding: "52px 32px", borderRadius: 18 }}>
                <div style={{ width: 72, height: 72, margin: "0 auto 16px", borderRadius: "50%", background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center" }}>
                  <Icon name="check" size={34} />
                </div>
                <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 8px" }}>وصلتنا رسالتك</h2>
                <p className="mut" style={{ lineHeight: 2, margin: 0 }}>
                  شكرًا لتواصلك مع Arabic Light Academy، سنرد عليك قريبًا بإذن الله
                  على بريدك الإلكتروني.
                </p>
                <button className="btn ghost" style={{ marginTop: 20, padding: "11px 26px" }} onClick={() => setSent(false)}>
                  إرسال رسالة أخرى
                </button>
              </div>
            ) : (
              <form className="card" style={{ padding: "30px 32px 34px", borderRadius: 18 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.target as HTMLFormElement);
                  notifyAdmin("support", `رسالة تواصل جديدة: ${fd.get("subject") || ""}`,
                    `الاسم: ${fd.get("name")}\nالبريد: ${fd.get("email")}\nالهاتف: ${fd.get("phone")}\nالموضوع: ${fd.get("subject")}\nالرسالة:\n${fd.get("message")}`,
                    ADMIN_EMAIL);
                  setSent(true);
                }}>
                <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 4px" }}>أرسل لنا رسالة</h2>
                <div style={{ width: 52, height: 4, borderRadius: 99, background: ORANGE }} />

                <label style={label} htmlFor="ct-name">الاسم الكامل</label>
                <input id="ct-name" name="name" required style={field} placeholder="اسمك الكريم" />

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ flex: "1 1 240px" }}>
                    <label style={label} htmlFor="ct-email">البريد الإلكتروني</label>
                    <input id="ct-email" name="email" required type="email" dir="ltr" style={field} placeholder="you@email.com" />
                  </div>
                  <div style={{ flex: "1 1 240px" }}>
                    <label style={label} htmlFor="ct-phone">رقم الهاتف / واتساب</label>
                    <input id="ct-phone" name="phone" required type="tel" dir="ltr" style={field} placeholder="+20 1xx xxx xxxx" />
                  </div>
                </div>

                <label style={label} htmlFor="ct-subject">الموضوع</label>
                <select id="ct-subject" name="subject" style={field}>
                  <option>حجز درس تجريبي مجاني</option>
                  <option>استفسار عن دورة</option>
                  <option>الاشتراكات وطرق الدفع</option>
                  <option>حصص الأطفال</option>
                  <option>مشكلة تقنية</option>
                  <option>التدريس معنا</option>
                  <option>أخرى</option>
                </select>

                <label style={label} htmlFor="ct-message">الرسالة</label>
                <textarea id="ct-message" name="message" required rows={6} style={{ ...field, resize: "vertical" }}
                  placeholder="اكتب رسالتك هنا…" />

                <button type="submit"
                  style={{ marginTop: 22, padding: "13px 34px", border: 0, borderRadius: 12, cursor: "pointer",
                    background: `linear-gradient(135deg, ${ORANGE}, #D35400)`, color: "#fff",
                    fontFamily: "inherit", fontWeight: 900, fontSize: 16.5, boxShadow: "0 10px 24px rgba(230,126,34,.35)" }}>
                  إرسال الرسالة
                </button>
              </form>
            )}
          </div>

          <aside className="card" style={{ flex: "1 1 300px", maxWidth: 380, minWidth: 270, background: CREAM, padding: "28px 26px", borderRadius: 18 }}>
            <h3 style={{ color: BROWN, fontSize: 20, margin: "0 0 8px" }}>قبل أن تراسلنا</h3>
            <ul style={{ lineHeight: 2.15, paddingInlineStart: 20, margin: 0 }}>
              <li>الدرس التجريبي الأول مجاني تمامًا</li>
              <li>الحصص المباشرة تبدأ من 6 دولارات للساعة</li>
              <li>الدورات الكاملة 240 دولارًا مع شهادة إتمام</li>
              <li>مواعيد مرنة لكل المناطق الزمنية</li>
            </ul>
            <div style={{ borderTop: "1px solid #F0E4D2", marginTop: 18, paddingTop: 16 }}>
              <p className="mut" style={{ margin: 0, lineHeight: 1.95 }}>
                البريد الإلكتروني:{" "}
                <a href="mailto:info@arabiclightacademy.com" dir="ltr" className="email-nowrap" style={{ color: ORANGE, fontWeight: 800 }}>info@arabiclightacademy.com</a>
                <br />الهاتف: <a href="tel:+20212345678" dir="ltr" style={{ color: ORANGE, fontWeight: 800 }}>+20 2 1234 5678</a>
                <br />واتساب: <a href="https://wa.me/201098171277" target="_blank" rel="noreferrer" dir="ltr" style={{ color: ORANGE, fontWeight: 800 }}>+201098171277</a>
              </p>
              <p className="mut" style={{ margin: "6px 0 0", lineHeight: 1.95 }}>
                ساعات العمل: يوميًا من 9 صباحًا إلى 9 مساءً بتوقيت القاهرة.
              </p>
            </div>
            <div style={{ marginTop: 18, background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, borderRadius: 14, padding: "18px 20px", color: "#F7E8D4", lineHeight: 1.95 }}>
              <b style={{ color: "#fff" }}>أسرع طريقة للرد؟</b>
              <br />
              راسلنا عبر واتساب أو البريد الإلكتروني لحجز الدرس التجريبي
              المجاني أو الاستفسار عن المواعيد والأسعار.
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

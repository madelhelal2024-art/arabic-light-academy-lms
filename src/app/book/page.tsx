"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/ui";
import { PROGRAMS, LEVELS } from "@/lib/trial";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";

const field: React.CSSProperties = {
  width: "100%", padding: "13px 16px", borderRadius: 12,
  border: "1.5px solid #E3DCD2", background: "#FBFAF7", fontSize: 15.5,
};
const label: React.CSSProperties = { display: "block", fontWeight: 800, color: BROWN, margin: "16px 0 7px", fontSize: 14.5 };
const half: React.CSSProperties = { flex: "1 1 240px" };

const empty = {
  full_name: "", email: "", phone: "", country: "", timezone: "",
  program: "arabic", learner: "self", learner_age: "", level: "unknown",
  preferred_times: "", notes: "",
};

export default function BookTrial() {
  const { state, ready, bookTrial } = useStore();
  const [f, setF] = useState<any>(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((x: any) => ({ ...x, [k]: e.target.value }));

  // Time zone from the browser; program from ?program=; contact details from the signed-in account.
  useEffect(() => {
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } })();
    const q = new URLSearchParams(window.location.search).get("program") || "";
    setF((x: any) => ({ ...x, timezone: x.timezone || tz, program: PROGRAMS[q] ? q : x.program }));
  }, []);
  useEffect(() => {
    if (!ready || !state.user) return;
    setF((x: any) => ({
      ...x,
      full_name: x.full_name || state.user.name || "",
      email: x.email || state.user.email || "",
      phone: x.phone || state.user.phone || "",
    }));
  }, [ready, state.user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    const params = new URLSearchParams(window.location.search);
    const utm = ["utm_source", "utm_medium", "utm_campaign"].map((k) => params.get(k)).filter(Boolean).join(" / ");
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : "";
    const r = await bookTrial({
      ...f,
      full_name: f.full_name.trim(), email: f.email.trim(), phone: f.phone.trim(), country: f.country.trim(),
      learner_age: f.learner === "child" && f.learner_age ? Number(f.learner_age) : null,
      source: (utm || ref || "").slice(0, 300) || null,
    });
    setBusy(false);
    if (r === "TOO_MANY") { setErr("وصلنا أكثر من طلب من هذا البريد اليوم، وسنتواصل معك قريبًا بإذن الله. لو في شيء عاجل راسلنا على واتساب."); return; }
    if (r) { setErr("تعذر إرسال الحجز الآن، تأكد من البيانات وحاول مرة أخرى، أو راسلنا على واتساب."); return; }
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>احجز درسك التجريبي المجاني</h1>
          <div className="hero-rule" />
          <p>
            املأ البيانات التالية، وسيتواصل معك فريق الأكاديمية لتحديد موعد مناسب
            لك مع المعلّم وتحديد مستواك.
          </p>
        </div>
      </section>

      <div className="wrap" style={{ padding: "36px 20px 60px" }}>
        <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ flex: "2 1 500px", minWidth: 280 }}>
            {done ? (
              <div className="card" role="status" style={{ textAlign: "center", padding: "52px 32px", borderRadius: 18 }}>
                <div style={{ width: 72, height: 72, margin: "0 auto 16px", borderRadius: "50%", background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center" }}>
                  <Icon name="check" size={34} />
                </div>
                <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 8px" }}>تم استلام طلب الحجز</h2>
                <p className="mut" style={{ lineHeight: 2, margin: 0 }}>
                  شكرًا لك! سيتواصل معك فريقنا خلال يوم عمل واحد بإذن الله على
                  الواتساب أو البريد الإلكتروني لتأكيد موعد الدرس التجريبي.
                </p>
                <div className="row" style={{ justifyContent: "center", gap: 12, marginTop: 22, flexWrap: "wrap" }}>
                  {state.user ? (
                    <Link href={`/dashboard/${state.user.role === "admin" ? "admin" : "student"}`} className="btn" style={{ padding: "11px 26px" }}>
                      متابعة حجوزاتي
                    </Link>
                  ) : (
                    <Link href="/register" className="btn" style={{ padding: "11px 26px" }}>
                      أنشئ حسابًا لمتابعة حجزك
                    </Link>
                  )}
                  <Link href="/courses" className="btn ghost" style={{ padding: "11px 26px" }}>تصفح الدورات</Link>
                </div>
              </div>
            ) : (
              <form className="card" style={{ padding: "30px 32px 34px", borderRadius: 18 }} onSubmit={submit}>
                <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 4px" }}>بيانات الحجز</h2>
                <div style={{ width: 52, height: 4, borderRadius: 99, background: ORANGE }} />

                {ready && !state.user && (
                  <p className="mut" style={{ background: CREAM, border: "1px solid #F0E4D2", borderRadius: 12, padding: "10px 14px", margin: "16px 0 0", lineHeight: 1.9 }}>
                    لديك حساب؟{" "}
                    <Link href="/login?next=/book" style={{ color: ORANGE, fontWeight: 800 }}>سجّل الدخول</Link>
                    {" "}ليظهر الحجز في لوحة حسابك. ويمكنك الحجز بدون حساب أيضًا.
                  </p>
                )}

                <label style={label} htmlFor="bk-name">الاسم الكامل</label>
                <input id="bk-name" required minLength={2} maxLength={120} style={field} value={f.full_name} onChange={set("full_name")} placeholder="اسمك الكريم" />

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <div style={half}>
                    <label style={label} htmlFor="bk-email">البريد الإلكتروني</label>
                    <input id="bk-email" required type="email" maxLength={254} dir="ltr" style={field} value={f.email} onChange={set("email")} placeholder="you@email.com" />
                  </div>
                  <div style={half}>
                    <label style={label} htmlFor="bk-phone">رقم الهاتف / واتساب</label>
                    <input id="bk-phone" required type="tel" minLength={5} maxLength={40} dir="ltr" style={field} value={f.phone} onChange={set("phone")} placeholder="+20 1xx xxx xxxx" />
                  </div>
                </div>

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <div style={half}>
                    <label style={label} htmlFor="bk-country">الدولة</label>
                    <input id="bk-country" maxLength={80} style={field} value={f.country} onChange={set("country")} placeholder="مثال: مصر، المملكة المتحدة" />
                  </div>
                  <div style={half}>
                    <label style={label} htmlFor="bk-tz">المنطقة الزمنية</label>
                    <input id="bk-tz" maxLength={64} dir="ltr" style={field} value={f.timezone} onChange={set("timezone")} placeholder="Africa/Cairo" />
                  </div>
                </div>

                <label style={label} htmlFor="bk-program">البرنامج</label>
                <select id="bk-program" style={field} value={f.program} onChange={set("program")}>
                  {Object.entries(PROGRAMS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <div style={half}>
                    <label style={label} htmlFor="bk-learner">الدرس لـ</label>
                    <select id="bk-learner" style={field} value={f.learner} onChange={set("learner")}>
                      <option value="self">لي أنا</option>
                      <option value="child">لطفلي</option>
                    </select>
                  </div>
                  {f.learner === "child" ? (
                    <div style={half}>
                      <label style={label} htmlFor="bk-age">عمر الطفل</label>
                      <input id="bk-age" required type="number" min={3} max={17} style={field} value={f.learner_age} onChange={set("learner_age")} placeholder="مثال: 7" />
                    </div>
                  ) : (
                    <div style={half}>
                      <label style={label} htmlFor="bk-level">مستواك الحالي</label>
                      <select id="bk-level" style={field} value={f.level} onChange={set("level")}>
                        {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </div>
                  )}
                </div>

                <label style={label} htmlFor="bk-times">الأيام والأوقات المناسبة لك</label>
                <input id="bk-times" required maxLength={500} style={field} value={f.preferred_times} onChange={set("preferred_times")} placeholder="مثال: السبت أو الأحد بعد 6 مساءً بتوقيتي" />

                <label style={label} htmlFor="bk-notes">ملاحظات (اختياري)</label>
                <textarea id="bk-notes" rows={4} maxLength={1000} style={{ ...field, resize: "vertical" }} value={f.notes} onChange={set("notes")}
                  placeholder="أهدافك من التعلم، أو أي شيء تحب أن يعرفه المعلّم…" />

                {err && (
                  <p role="alert" style={{ background: "#FDECEC", color: "#B42318", border: "1px solid #F5C6C0", borderRadius: 12, padding: "10px 14px", margin: "16px 0 0", lineHeight: 1.8 }}>{err}</p>
                )}

                <button type="submit" disabled={busy}
                  style={{ marginTop: 22, padding: "13px 34px", border: 0, borderRadius: 12, cursor: busy ? "wait" : "pointer",
                    background: `linear-gradient(135deg, ${ORANGE}, #D35400)`, color: "#fff", opacity: busy ? .8 : 1,
                    fontFamily: "inherit", fontWeight: 900, fontSize: 16.5, boxShadow: "0 10px 24px rgba(230,126,34,.35)" }}>
                  {busy ? "جارٍ إرسال الحجز…" : "احجز الدرس التجريبي"}
                </button>
              </form>
            )}
          </div>

          <aside className="card" style={{ flex: "1 1 300px", maxWidth: 380, minWidth: 270, background: CREAM, padding: "28px 26px", borderRadius: 18 }}>
            <h3 style={{ color: BROWN, fontSize: 20, margin: "0 0 8px" }}>ماذا يحدث بعد الحجز؟</h3>
            <ol style={{ lineHeight: 2.15, paddingInlineStart: 20, margin: 0 }}>
              <li>نراجع طلبك ونتواصل معك خلال يوم عمل</li>
              <li>نتفق على موعد يناسب منطقتك الزمنية</li>
              <li>درس تجريبي مجاني مع معلّم متخصص</li>
              <li>نقترح عليك المستوى والخطة المناسبة</li>
            </ol>
            <div style={{ marginTop: 18, background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, borderRadius: 14, padding: "18px 20px", color: "#F7E8D4", lineHeight: 1.95 }}>
              <b style={{ color: "#fff" }}>تفضّل الواتساب؟</b>
              <br />
              راسلنا على{" "}
              <a href="https://wa.me/201098171277" target="_blank" rel="noreferrer" dir="ltr" style={{ color: "#fff", fontWeight: 800 }}>+201098171277</a>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

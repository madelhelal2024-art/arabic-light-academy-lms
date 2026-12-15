"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Icon, LogoMark } from "@/components/ui";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (supabase) await supabase.auth.resetPasswordForEmail(email.trim());
    setBusy(false);
    setDone(true);
  };

  return (
    <section style={{ background: CREAM, minHeight: "100vh", display: "grid", placeItems: "center", padding: "40px 18px 56px" }}>
      <div style={{ width: "100%", maxWidth: 540, background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 18px 48px rgba(74,42,24,.16)", border: "1px solid #F0E4D2" }}>
        <div style={{ background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, padding: "30px 24px 24px", textAlign: "center" }}>
          <div style={{ display: "grid", placeItems: "center" }}><LogoMark size={76} /></div>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 20, marginTop: 8 }}>Arabic Light Academy</div>
          <div style={{ color: "#F2C894", fontWeight: 700, fontSize: 13.5 }}>أكاديمية أرابيك لايت</div>
        </div>

        <div style={{ padding: "28px 34px 34px" }}>
          <h1 style={{ color: BROWN, fontSize: 30, textAlign: "center", margin: "0 0 6px" }}>نسيت كلمة المرور؟</h1>
          <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 10px" }} />

          {done ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 68, height: 68, margin: "10px auto 14px", borderRadius: "50%", background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center" }}>
                <Icon name="mail" size={30} />
              </div>
              <p style={{ lineHeight: 2, margin: 0 }}>
                إذا كان البريد <b dir="ltr">{email}</b> مسجلًا لدينا، فستصلك رسالة
                تحتوي على رابط لإعادة تعيين كلمة المرور. تحقق أيضًا من مجلد
                الرسائل غير المرغوبة.
              </p>
              <Link href="/login" className="btn amber" style={{ marginTop: 20, padding: "12px 30px", fontSize: 16 }}>
                عودة لتسجيل الدخول
              </Link>
            </div>
          ) : (
            <>
              <p className="mut" style={{ textAlign: "center", margin: 0, lineHeight: 1.9 }}>
                أدخل بريدك الإلكتروني المسجل وسنرسل لك رابطًا لإعادة تعيين كلمة المرور.
              </p>
              <form onSubmit={submit}>
                <label htmlFor="forgot-email" style={{ display: "block", fontWeight: 800, color: BROWN, margin: "20px 0 7px", fontSize: 14.5 }}>
                  البريد الإلكتروني
                </label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", insetInlineStart: 14, top: "50%", transform: "translateY(-50%)", color: "#A08B78", display: "grid", placeItems: "center", pointerEvents: "none" }}>
                    <Icon name="mail" size={19} />
                  </span>
                  <input id="forgot-email" type="email" required dir="ltr" value={email}
                    onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com"
                    style={{ width: "100%", padding: "13px 16px", paddingInlineStart: 46, borderRadius: 12, border: "1.5px solid #E3DCD2", background: "#FBFAF7", fontSize: 15.5 }} />
                </div>
                <button type="submit" disabled={busy}
                  style={{ width: "100%", marginTop: 20, padding: "14px 18px", border: 0, borderRadius: 12, cursor: "pointer",
                    background: `linear-gradient(135deg, ${ORANGE}, #D35400)`, color: "#fff",
                    fontFamily: "inherit", fontWeight: 900, fontSize: 17, boxShadow: "0 10px 24px rgba(230,126,34,.35)" }}>
                  {busy ? "جارٍ الإرسال…" : "إرسال رابط الاستعادة"}
                </button>
              </form>
              <p className="mut" style={{ textAlign: "center", margin: "20px 0 0" }}>
                تذكّرت كلمة المرور؟{" "}
                <Link href="/login" style={{ color: ORANGE, fontWeight: 900 }}>تسجيل الدخول</Link>
                {" · "}ليس لديك حساب؟{" "}
                <Link href="/register" style={{ color: ORANGE, fontWeight: 900 }}>إنشاء حساب جديد</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { AuthPanel, GoogleButton, Icon, LogoMark } from "@/components/ui";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";

const fieldWrap: React.CSSProperties = { position: "relative" };
const fieldIcon: React.CSSProperties = {
  position: "absolute", insetInlineStart: 14, top: "50%", transform: "translateY(-50%)",
  color: "#A08B78", display: "grid", placeItems: "center", pointerEvents: "none",
};
const field: React.CSSProperties = {
  width: "100%", padding: "13px 16px", paddingInlineStart: 46, borderRadius: 12,
  border: "1.5px solid #E3DCD2", background: "#FBFAF7", fontSize: 15.5,
};
const label: React.CSSProperties = { display: "block", fontWeight: 800, color: BROWN, margin: "16px 0 7px", fontSize: 14.5 };

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor"
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <path d="M12 14.5v2.5" />
    </svg>
  );
}

export default function Login() {
  const { state, loginEmail } = useStore();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  // Route to the dashboard matching the signed-in user's role.
  useEffect(() => {
    if (!submitted || !state.user) return;
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : `/dashboard/${state.user.role}`);
  }, [submitted, state.user, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    const r = await loginEmail(email.trim(), pw);
    setBusy(false);
    if (r === "EMAIL_NOT_CONFIRMED") { setErr("لم يتم تأكيد بريدك بعد. افتح رسالة التأكيد التي أرسلناها لك ثم حاول مرة أخرى."); return; }
    if (r) { setErr("تعذر تسجيل الدخول، تحقق من البريد الإلكتروني وكلمة المرور وحاول مرة أخرى."); return; }
    setSubmitted(true);
  };

  return (
    <div className="auth-split"><div className="auth-form-side">
      <div style={{ width: "100%", maxWidth: 540, background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 18px 48px rgba(74,42,24,.16)", border: "1px solid #F0E4D2" }}>
        <div style={{ background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, padding: "30px 24px 24px", textAlign: "center" }}>
          <div style={{ display: "grid", placeItems: "center" }}><LogoMark size={76} /></div>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 20, marginTop: 8 }}>Arabic Light Academy</div>
        </div>

        <div style={{ padding: "28px 34px 34px" }}>
          <h1 style={{ color: BROWN, fontSize: 30, textAlign: "center", margin: "0 0 6px" }}>مرحبًا بعودتك!</h1>
          <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 10px" }} />
          <p className="mut" style={{ textAlign: "center", margin: 0, lineHeight: 1.9 }}>
            سجّل دخولك لمتابعة دروسك وحصصك المباشرة من حيث توقفت.
          </p>

          <form onSubmit={submit}>
            <label style={label} htmlFor="login-email">البريد الإلكتروني</label>
            <div style={fieldWrap}>
              <span style={fieldIcon}><Icon name="mail" size={19} /></span>
              <input id="login-email" style={field} type="email" required dir="ltr"
                value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
            </div>

            <label style={label} htmlFor="login-pw">كلمة المرور</label>
            <div style={fieldWrap}>
              <span style={fieldIcon}><LockIcon /></span>
              <input id="login-pw" style={field} type="password" required
                value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" />
            </div>

            {err && (
              <p role="alert" style={{ background: "#FDECEC", color: "#B42318", border: "1px solid #F5C6C0", borderRadius: 12, padding: "10px 14px", margin: "16px 0 0", lineHeight: 1.8 }}>{err}</p>
            )}

            <div className="row between" style={{ margin: "16px 0 4px" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700, color: BROWN, cursor: "pointer" }}>
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                  style={{ width: 17, height: 17, accentColor: ORANGE }} />
                تذكرني
              </label>
              <Link href="/forgot" style={{ color: ORANGE, fontWeight: 800 }}>نسيت كلمة المرور؟</Link>
            </div>

            <button type="submit" disabled={busy}
              style={{ width: "100%", marginTop: 16, padding: "14px 18px", border: 0, borderRadius: 12, cursor: "pointer",
                background: `linear-gradient(135deg, ${ORANGE}, #D35400)`, color: "#fff",
                fontFamily: "inherit", fontWeight: 900, fontSize: 17, boxShadow: "0 10px 24px rgba(230,126,34,.35)" }}>
              {busy ? "جارٍ تسجيل الدخول…" : "تسجيل الدخول"}
            </button>
          </form>

          <div className="row" style={{ gap: 12, margin: "22px 0 16px" }}>
            <span style={{ flex: 1, height: 1, background: "#EFE3D0" }} />
            <span className="mut" style={{ fontSize: 13.5, fontWeight: 700 }}>أو تابع باستخدام</span>
            <span style={{ flex: 1, height: 1, background: "#EFE3D0" }} />
          </div>
          <GoogleButton />
          <div className="row" style={{ justifyContent: "center", gap: 8, marginTop: 18 }}>
            <span className="badge">دخول آمن</span>
            <span className="badge">شهادات معتمدة</span>
            <span className="badge amber">+12,000 طالب</span>
          </div>

          <p className="mut" style={{ textAlign: "center", margin: "20px 0 0" }}>
            ليس لديك حساب؟{" "}
            <Link href="/register" style={{ color: ORANGE, fontWeight: 900 }}>إنشاء حساب جديد</Link>
          </p>
        </div>
      </div>
      </div>
      <AuthPanel />
    </div>
  );
}

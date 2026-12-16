"use client";
import Link from "next/link";
import { useState } from "react";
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

export default function Register() {
  const { register } = useStore();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", phone: "", pw: "", pw2: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.pw !== f.pw2) { setErr("كلمتا المرور غير متطابقتين، تحقق منهما وحاول مرة أخرى."); return; }
    setErr(""); setBusy(true);
    const r = await register(f.name.trim(), f.email.trim(), f.pw, "student", f.phone.trim());
    setBusy(false);
    if (r === "CONFIRM_EMAIL") { setSent(true); return; }
    if (r === "ALREADY_REGISTERED" || (r && /registered|exists/i.test(r))) { setErr("هذا البريد مسجّل لدينا بالفعل. سجّل الدخول أو استخدم «نسيت كلمة المرور»."); return; }
    if (r && /password/i.test(r)) { setErr("كلمة المرور ضعيفة، اختر كلمة مرور أطول تجمع بين الحروف والأرقام."); return; }
    if (r) { setErr("تعذر إنشاء الحساب الآن، حاول مرة أخرى بعد قليل."); return; }
    router.push("/dashboard/student");
  };

  return (
    <div className="auth-split"><div className="auth-form-side">
      <div style={{ width: "100%", maxWidth: 540, background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 18px 48px rgba(74,42,24,.16)", border: "1px solid #F0E4D2" }}>
        <div style={{ background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, padding: "30px 24px 24px", textAlign: "center" }}>
          <div style={{ display: "grid", placeItems: "center" }}><LogoMark size={76} /></div>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 20, marginTop: 8 }}>Arabic Light Academy</div>
        </div>

        <div style={{ padding: "28px 34px 34px" }}>
          <h1 style={{ color: BROWN, fontSize: 30, textAlign: "center", margin: "0 0 6px" }}>أنشئ حسابك</h1>
          <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 10px" }} />
          <p className="mut" style={{ textAlign: "center", margin: 0, lineHeight: 1.9 }}>
            ابدأ رحلتك مع العربية والقرآن والتجويد، واحجز درسك التجريبي المجاني.
          </p>

          {sent ? (
            <div role="status" style={{ background: CREAM, border: "1px solid #F0E4D2", borderRadius: 14, padding: "18px 18px", margin: "20px 0 0", lineHeight: 2, color: BROWN, textAlign: "center" }}>
              <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 6 }}>تم إنشاء حسابك ✅</div>
              أرسلنا رسالة تأكيد إلى <b dir="ltr">{f.email}</b>. افتح الرسالة واضغط رابط التأكيد، ثم سجّل الدخول.
              <div style={{ marginTop: 14 }}>
                <Link href="/login" style={{ color: ORANGE, fontWeight: 900 }}>الذهاب إلى تسجيل الدخول</Link>
              </div>
            </div>
          ) : (
          <form onSubmit={submit}>
            <label style={label} htmlFor="reg-name">الاسم الكامل</label>
            <div style={fieldWrap}>
              <span style={fieldIcon}><Icon name="users" size={19} /></span>
              <input id="reg-name" style={field} required value={f.name} onChange={set("name")} placeholder="اسمك الكريم" />
            </div>

            <label style={label} htmlFor="reg-email">البريد الإلكتروني</label>
            <div style={fieldWrap}>
              <span style={fieldIcon}><Icon name="mail" size={19} /></span>
              <input id="reg-email" style={field} type="email" required dir="ltr" value={f.email} onChange={set("email")} placeholder="you@email.com" />
            </div>

            <label style={label} htmlFor="reg-phone">رقم الهاتف / واتساب</label>
            <div style={fieldWrap}>
              <span style={fieldIcon}><Icon name="phone" size={19} /></span>
              <input id="reg-phone" style={field} type="tel" required dir="ltr" value={f.phone} onChange={set("phone")} placeholder="+20 1xx xxx xxxx" />
            </div>

            <label style={label} htmlFor="reg-pw">كلمة المرور</label>
            <div style={fieldWrap}>
              <span style={fieldIcon}><LockIcon /></span>
              <input id="reg-pw" style={field} type="password" required minLength={6} value={f.pw} onChange={set("pw")} placeholder="6 أحرف على الأقل" />
            </div>

            <label style={label} htmlFor="reg-pw2">تأكيد كلمة المرور</label>
            <div style={fieldWrap}>
              <span style={fieldIcon}><Icon name="check" size={19} /></span>
              <input id="reg-pw2" style={field} type="password" required minLength={6} value={f.pw2} onChange={set("pw2")} placeholder="أعد كتابة كلمة المرور" />
            </div>

            {err && (
              <p role="alert" style={{ background: "#FDECEC", color: "#B42318", border: "1px solid #F5C6C0", borderRadius: 12, padding: "10px 14px", margin: "16px 0 0", lineHeight: 1.8 }}>{err}</p>
            )}

            <button type="submit" disabled={busy}
              style={{ width: "100%", marginTop: 22, padding: "14px 18px", border: 0, borderRadius: 12, cursor: "pointer",
                background: `linear-gradient(135deg, ${ORANGE}, #D35400)`, color: "#fff",
                fontFamily: "inherit", fontWeight: 900, fontSize: 17, boxShadow: "0 10px 24px rgba(230,126,34,.35)" }}>
              {busy ? "جارٍ إنشاء الحساب…" : "إنشاء حساب"}
            </button>

            <p className="mut" style={{ textAlign: "center", fontSize: 13.5, lineHeight: 1.9, margin: "14px 0 0" }}>
              بإنشاء الحساب أنت توافق على{" "}
              <Link href="/terms" style={{ color: ORANGE, fontWeight: 800 }}>الشروط والأحكام</Link>
              {" "}و<Link href="/privacy" style={{ color: ORANGE, fontWeight: 800 }}>سياسة الخصوصية</Link>.
            </p>
          </form>
          )}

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

          <p className="mut" style={{ textAlign: "center", margin: "18px 0 0" }}>
            لديك حساب بالفعل؟{" "}
            <Link href="/login" style={{ color: ORANGE, fontWeight: 900 }}>تسجيل الدخول</Link>
          </p>
        </div>
      </div>
      </div>
      <AuthPanel />
    </div>
  );
}

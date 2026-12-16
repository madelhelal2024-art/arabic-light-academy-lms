"use client";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { LogoMark } from "@/components/ui";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";

// Discreet internal entry point for previewing the three dashboards.
// Not linked from anywhere on the public site.
export default function Demo() {
  const { loginDemo,supabaseEnabled } = useStore();
  const router = useRouter();
  if(supabaseEnabled)return <a href="/login">تسجيل الدخول</a>;
  const go = (role: string) => { loginDemo(role); router.push(`/dashboard/${role}`); };

  const btn = (bg: string, color: string, border: string): React.CSSProperties => ({
    width: "100%", padding: "14px 18px", borderRadius: 12, cursor: "pointer",
    background: bg, color, border: `1.5px solid ${border}`,
    fontFamily: "inherit", fontWeight: 900, fontSize: 16.5,
  });

  return (
    <section style={{ background: CREAM, minHeight: "100vh", display: "grid", placeItems: "center", padding: "40px 18px 56px" }}>
      <div style={{ width: "100%", maxWidth: 460, background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 18px 48px rgba(74,42,24,.16)", border: "1px solid #F0E4D2" }}>
        <div style={{ background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, padding: "28px 24px 22px", textAlign: "center" }}>
          <div style={{ display: "grid", placeItems: "center" }}><LogoMark size={68} /></div>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 19, marginTop: 8 }}>Arabic Light Academy</div>
        </div>
        <div style={{ padding: "26px 32px 32px", textAlign: "center" }}>
          <h1 style={{ color: BROWN, fontSize: 28, margin: "0 0 6px" }}>معاينة لوحات التحكم</h1>
          <div style={{ width: 56, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 12px" }} />
          <p className="mut" style={{ margin: 0, lineHeight: 1.9 }}>اختر الدور الذي تريد معاينة لوحته.</p>
          <div style={{ display: "grid", gap: 12, marginTop: 22 }}>
            <button style={btn(BROWN, "#fff", BROWN)} onClick={() => go("admin")}>دخول كمدير</button>
            <button style={btn(`linear-gradient(135deg, ${ORANGE}, #D35400)`, "#fff", ORANGE)} onClick={() => go("instructor")}>دخول كمحاضر</button>
            <button style={btn("#fff", BROWN, "#E3DCD2")} onClick={() => go("student")}>دخول كطالب</button>
          </div>
        </div>
      </div>
    </section>
  );
}

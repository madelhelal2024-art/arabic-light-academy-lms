"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { CourseCard, Icon } from "@/components/ui";
import { notifyAdmin, ADMIN_EMAIL } from "@/lib/email";

const BROWN_D = "#4A2A18", BROWN = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";
const img = (name: string) => `/images/${name}.jpg`;

const PROGRAMS = [
  {
    icon: "book", title: "اللغة العربية", cat: "العربية",
    desc: "من الحروف والأصوات إلى المحادثة والقراءة بطلاقة، بمنهج «العربية بين يديك» ومستويات متدرجة.",
  },
  {
    icon: "play", title: "القرآن والتجويد", cat: "التجويد",
    desc: "حفظ وتلاوة بأحكام التجويد كاملة: مخارج الحروف وصفاتها، مع تصحيح مباشر لقراءتك خطوة بخطوة.",
  },
  {
    icon: "globe", title: "الدراسات الإسلامية", cat: "الدراسات الإسلامية",
    desc: "العقيدة والفقه والسيرة والأخلاق بأسلوب واضح متدرج، للكبار والأطفال والمسلمين الجدد.",
  },
  {
    icon: "users", title: "برامج الأطفال", cat: "الأطفال",
    desc: "عربية وقرآن للأطفال بالقصص والأنشطة التفاعلية، في حصص فردية أو مجموعات صغيرة ممتعة.",
  },
];

const FEATURES = [
  ["users", "مدرسون متخصصون ومجازون",
    "فريق من المدرسين والمدرسات المجازين في التجويد والقراءات، ومتخصصين في تعليم العربية لغير الناطقين بها."],
  ["play", "حصص مباشرة تفاعلية",
    "دروس حية فردية أو في مجموعات صغيرة، مع تصحيح فوري للتلاوة والنطق ومتابعة شخصية لكل طالب."],
  ["target", "خطة مخصصة لمستواك",
    "نقيّم مستواك أولًا، ثم نبني خطة تعلم تناسب هدفك ووقتك والمنهج المناسب لك."],
  ["book", "مناهج معروفة ومتدرجة",
    "مستويات العربية من منهج «العربية بين يديك»، وتجويد يبدأ من مخارج الحروف حتى الإتقان."],
  ["heart", "اهتمام شخصي بكل طالب",
    "متابعة فردية وواجبات وتصحيح تلاوة مستمر، حتى تصل إلى هدفك بثقة ووضوح."],
  ["globe", "مواعيد مرنة حول العالم",
    "جدول حصص يناسب مختلف المناطق الزمنية، لتتعلم من أي مكان وفي الوقت المناسب لك."],
];

const STEPS = [
  ["01", "حدّد مستواك",
    "احجز اختبار تحديد مستوى لنتعرف على مستواك الحالي في العربية أو التلاوة."],
  ["02", "اختر برنامجك",
    "نرشح لك الدورة أو خطة الحصص المناسبة لمستواك وهدفك ووقتك."],
  ["03", "ابدأ التعلّم",
    "ابدأ حصصك المباشرة ودروسك المسجلة مع متابعة مستمرة حتى الإتقان."],
];

function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 30 }}>
      <h2 style={{ fontSize: "clamp(26px,3.4vw,32px)", color: BROWN_D, margin: "0 0 6px" }}>{title}</h2>
      {sub && <p className="mut" style={{ fontSize: 16, lineHeight: 1.9, margin: 0 }}>{sub}</p>}
    </div>
  );
}

export default function Home() {
  const { state } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const featured = state.courses
    .filter((c: any) => c.status === "published" && c.featured)
    .slice(0, 4);

  return (
    <>
      {/* ===== 1) Hero ===== */}
      <section style={{
        background: `linear-gradient(135deg, ${BROWN_D} 0%, ${BROWN} 100%)`,
        color: "#fff", padding: "56px 0",
      }}>
        <div className="wrap" style={{ display: "flex", gap: 44, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 420px", minWidth: 280 }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              border: "1px solid rgba(255,255,255,.4)", background: "rgba(255,255,255,.08)",
              borderRadius: 999, padding: "6px 16px", fontSize: 13.5, fontWeight: 700,
            }}>
              أكاديمية أونلاين لتعليم العربية والقرآن والإسلاميات
            </span>
            <h1 dir="ltr" style={{
              fontSize: "clamp(38px,5vw,54px)", color: "#fff", textAlign: "right",
              margin: "18px 0 10px", letterSpacing: ".2px",
            }}>
              Arabic Light Academy
            </h1>
            <p style={{ fontSize: 18, lineHeight: 1.9, color: "#F3E2C7", margin: 0, maxWidth: 520 }}>
              ابدأ رحلتك مع العربية والقرآن من المستوى الصحيح
            </p>
            <div style={{
              display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 12,
              marginTop: 26,
            }}>
              <Link href="/courses" className="btn amber"
                style={{ background: ORANGE, borderColor: ORANGE, fontSize: 16, padding: "13px 24px" }}>
                استكشف الدورات
              </Link>
              <Link href="/contact" className="btn ghost"
                style={{
                  background: "transparent", color: "#fff",
                  borderColor: "rgba(255,255,255,.65)", fontSize: 16, padding: "13px 24px",
                }}>
                احجز اختبار تحديد مستوى
              </Link>
            </div>
          </div>
          <div style={{ flex: "1 1 360px", minWidth: 280, display: "grid", placeItems: "center" }}>
            <div style={{
              width: "min(560px,100%)", aspectRatio: "16/10", overflow: "hidden",
              borderRadius: 24,
              border: "6px solid rgba(255,255,255,.16)",
              boxShadow: "0 24px 50px rgba(0,0,0,.35)", background: BROWN,
            }}>
              <img
                src={img("teacher")}
                alt="حصة مباشرة عبر الإنترنت لتعليم العربية والقرآن"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===== 2) من نحن ===== */}
      <section className="block" style={{ background: "#fff" }}>
        <div className="wrap" style={{ display: "flex", gap: 44, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 420px", minWidth: 280 }}>
            <h2 style={{ fontSize: "clamp(26px,3.4vw,32px)", color: BROWN_D, margin: "0 0 12px" }}>من نحن</h2>
            <p className="mut" style={{ fontSize: 16.5, lineHeight: 2, margin: "0 0 12px" }}>
              أكاديمية أونلاين متخصصة في تعليم اللغة العربية والقرآن الكريم والتجويد
              والدراسات الإسلامية للكبار والأطفال حول العالم، بحصص مباشرة ودورات
              مسجلة ومدرسين متخصصين ومجازين.
            </p>
            <p className="mut" style={{ fontSize: 16.5, lineHeight: 2, margin: "0 0 20px" }}>
              نعتمد مناهج معروفة مثل «العربية بين يديك»، ونرافق كل طالب بخطة
              تناسب مستواه وهدفه، من أول حرف حتى الطلاقة والإتقان.
            </p>
            <Link href="/about" style={{ color: ORANGE, fontWeight: 800, fontSize: 16 }}>
              تعرّف علينا أكثر ←
            </Link>
          </div>
          <div style={{ flex: "1 1 380px", minWidth: 280 }}>
            <img
              src={img("student")}
              alt="طلاب يتعلمون العربية عبر الإنترنت"
              style={{
                width: "100%", height: 340, objectFit: "cover", display: "block",
                borderRadius: 24, boxShadow: "0 14px 34px rgba(74,42,24,.16)",
              }}
            />
          </div>
        </div>
      </section>

      {/* ===== 3) برامجنا التعليمية ===== */}
      <section className="block" id="programs" style={{ background: `linear-gradient(135deg, ${BROWN_D} 0%, ${BROWN} 100%)` }}>
        <div className="wrap">
          <div style={{ textAlign: "center", marginBottom: 34 }}>
            <h2 style={{ fontSize: "clamp(28px,3.6vw,36px)", color: "#fff", margin: "0 0 8px" }}>برامجنا التعليمية</h2>
            <p style={{ color: "#F3E2C7", fontSize: 16.5, lineHeight: 1.9, margin: 0 }}>
              برامج متدرجة في اللغة العربية والقرآن والتجويد والدراسات الإسلامية وبرامج الأطفال
            </p>
          </div>
          <div className="grid g4">
            {PROGRAMS.map((p) => (
              <article key={p.title} style={{
                background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.18)",
                borderRadius: 18, padding: "28px 24px", textAlign: "center",
              }}>
                <span style={{
                  width: 62, height: 62, margin: "0 auto 16px", borderRadius: "50%",
                  background: "rgba(230,126,34,.18)", color: "#F39C4A",
                  display: "grid", placeItems: "center",
                }}>
                  <Icon name={p.icon} size={29} />
                </span>
                <h3 style={{ color: "#fff", margin: "0 0 10px", fontSize: 20 }}>{p.title}</h3>
                <p style={{ color: "#EAD9C2", lineHeight: 1.95, margin: "0 0 14px", fontSize: 14.5 }}>{p.desc}</p>
                <Link href={`/courses?cat=${encodeURIComponent(p.cat)}`}
                  style={{ color: "#F39C4A", fontWeight: 800, fontSize: 14.5 }}>
                  استكشف الدورات ←
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 4) لماذا تختارنا؟ ===== */}
      <section className="block" style={{ background: "#fff" }}>
        <div className="wrap">
          <SectionHead title="لماذا تختارنا؟" />
          <div className="grid g3">
            {FEATURES.map(([icon, title, desc]) => (
              <div className="card" key={title} style={{ textAlign: "center", padding: "28px 22px" }}>
                <span style={{
                  width: 58, height: 58, margin: "0 auto 14px", borderRadius: "50%",
                  background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center",
                }}>
                  <Icon name={icon} size={27} />
                </span>
                <h3 style={{ color: BROWN_D, margin: "0 0 8px", fontSize: 18.5 }}>{title}</h3>
                <p className="mut" style={{ lineHeight: 1.9, margin: 0, fontSize: 14.5 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 5) الدورات المميزة ===== */}
      <section className="block" style={{ background: CREAM }}>
        <div className="wrap">
          <div className="row between" style={{ alignItems: "flex-end", marginBottom: 26 }}>
            <h2 style={{ fontSize: "clamp(26px,3.4vw,32px)", color: BROWN_D, margin: 0 }}>الدورات المميزة</h2>
            <Link href="/courses" style={{ color: ORANGE, fontWeight: 800 }}>كل الدورات ←</Link>
          </div>
          {featured.length ? (
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(262px,1fr))" }}>
              {featured.map((c: any) => <CourseCard key={c.id} c={c} />)}
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: 44 }}>
              <p className="mut" style={{ margin: 0 }}>لا توجد دورات متاحة حاليًا</p>
            </div>
          )}
        </div>
      </section>

      {/* ===== 6) ابدأ التعلّم ===== */}
      <section className="block" style={{ background: "#fff" }}>
        <div className="wrap">
          <SectionHead title="ابدأ التعلّم" sub="ثلاث خطوات بسيطة تفصلك عن أول حصة" />
          <div className="grid g3">
            {STEPS.map(([n, title, desc]) => (
              <div className="card" key={n} style={{ padding: "26px 24px" }}>
                <div dir="ltr" style={{
                  textAlign: "right", fontSize: 34, fontWeight: 900,
                  color: ORANGE, lineHeight: 1.1, marginBottom: 10,
                }}>{n}</div>
                <h3 style={{ color: BROWN_D, margin: "0 0 8px", fontSize: 19 }}>{title}</h3>
                <p className="mut" style={{ lineHeight: 1.9, margin: 0, fontSize: 15 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 7) النشرة البريدية ===== */}
      <section className="block" style={{ background: CREAM }}>
        <div className="wrap">
          <div className="card" style={{
            maxWidth: 720, margin: "0 auto", textAlign: "center", padding: "38px 30px",
          }}>
            <span style={{
              width: 58, height: 58, margin: "0 auto 14px", borderRadius: "50%",
              background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center",
            }}>
              <Icon name="mail" size={27} />
            </span>
            <h2 style={{ fontSize: "clamp(24px,3.2vw,30px)", color: BROWN_D, margin: "0 0 8px" }}>
              احصل على تحديثات تعليمية حصرية
            </h2>
            <p className="mut" style={{ lineHeight: 1.9, margin: "0 0 22px" }}>
              اشترك في نشرتنا ليصلك جديد الدورات والبرامج التعليمية.
            </p>
            {subscribed ? (
              <p className="row" style={{ justifyContent: "center", color: BROWN, fontWeight: 800, margin: 0 }}>
                <span style={{ color: ORANGE, display: "inline-flex" }}><Icon name="check" size={22} /></span>
                تم اشتراكك بنجاح، شكرًا لك
              </p>
            ) : (
              <form className="row" style={{ justifyContent: "center" }}
                onSubmit={(e) => {
                  e.preventDefault();
                  notifyAdmin("newsletter", "اشتراك جديد في النشرة البريدية", email, ADMIN_EMAIL);
                  setSubscribed(true);
                }}>
                <input type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="بريدك الإلكتروني"
                  style={{ flex: "1 1 260px", maxWidth: 380 }} />
                <button className="btn amber"
                  style={{ background: ORANGE, borderColor: ORANGE, fontSize: 16, padding: "12px 28px" }}>
                  اشترك الآن
                </button>
              </form>
            )}
            <p className="mut" style={{ fontSize: 13.5, margin: "16px 0 0" }}>
              نحترم خصوصيتك، ولن نشارك بريدك الإلكتروني مع أي طرف ثالث. يمكنك إلغاء الاشتراك في أي وقت.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

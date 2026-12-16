"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { CourseCard, Icon } from "@/components/ui";

const BROWN_D = "#4A2A18", BROWN = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";
const FALLBACK_IMG = "/images/teacher.jpg";

const toSeconds = (d: any) => {
  const parts = String(d || "").split(":").map((n) => parseInt(n, 10) || 0);
  return parts.reduce((acc, n) => acc * 60 + n, 0);
};
const fmtDuration = (secs: number) => {
  if (!secs) return "";
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return (h ? `${h}:${mm}` : mm) + ":" + String(s).padStart(2, "0");
};

export default function CourseDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { state, enroll } = useStore();
  const c = state.courses.find((x: any) => x.id === id);

  if (!c) {
    return (
      <div className="wrap" style={{ paddingTop: 60, paddingBottom: 60 }}>
        <div className="card" style={{ textAlign: "center", padding: "52px 24px" }}>
          <span style={{ color: ORANGE, display: "inline-flex", marginBottom: 10 }}>
            <Icon name="book" size={42} />
          </span>
          <h1 style={{ fontSize: 28, color: BROWN_D, margin: "0 0 8px" }}>الدورة غير موجودة</h1>
          <p className="mut" style={{ margin: "0 0 20px" }}>ربما تغيّر الرابط أو لم تعد الدورة متاحة.</p>
          <Link href="/courses" className="btn amber"
            style={{ background: ORANGE, borderColor: ORANGE, padding: "11px 26px" }}>
            عودة إلى الدورات
          </Link>
        </div>
      </div>
    );
  }

  const units: any[] = Array.isArray(c.units) ? c.units : [];
  const totalLessons = units.reduce((n, u) => n + (u.lessons?.length || 0), 0);
  const descEn = c.descEn || "";
  const price = Number(c.price ?? 240).toFixed(2);
  const related = state.courses
    .filter((x: any) => x.status === "published" && x.id !== c.id)
    .slice(0, 3);

  const doEnroll = () => {
    enroll(c.id);
    router.push("/checkout");
  };

  return (
    <>
      {/* ===== Hero ===== */}
      <section style={{
        background: `linear-gradient(135deg, ${BROWN_D} 0%, ${BROWN} 100%)`,
        color: "#fff", padding: "48px 0",
      }}>
        <div className="wrap">
          <nav aria-label="مسار التنقل" style={{ fontSize: 14, fontWeight: 700, color: "#F3E2C7", marginBottom: 20 }}>
            <Link href="/" style={{ color: "#F3E2C7" }}>الرئيسية</Link>
            {" ← "}
            <Link href="/courses" style={{ color: "#F3E2C7" }}>الدورات</Link>
            {" ← "}
            <span dir="ltr" style={{ color: "#fff" }}>{c.titleEn || c.title}</span>
          </nav>
        </div>
        <div className="wrap" style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "0 1 360px", minWidth: 260 }}>
            <img
              src={c.img || FALLBACK_IMG}
              alt={c.titleEn || c.title}
              style={{
                width: "100%", height: 230, objectFit: "cover", display: "block",
                borderRadius: 20, border: "5px solid rgba(255,255,255,.16)",
                boxShadow: "0 20px 44px rgba(0,0,0,.32)",
              }}
            />
          </div>
          <div style={{ flex: "1 1 420px", minWidth: 280 }}>
            <div className="row" style={{ gap: 8, marginBottom: 14 }}>
              {c.cat && (
                <span className="badge" style={{ background: ORANGE, color: "#fff" }}>{c.cat}</span>
              )}
              {c.level && (
                <span className="badge" style={{
                  background: "rgba(255,255,255,.12)", color: "#fff",
                  border: "1px solid rgba(255,255,255,.35)",
                }}>{c.level}</span>
              )}
              <span className="badge" style={{
                background: "rgba(255,255,255,.12)", color: "#fff",
                border: "1px solid rgba(255,255,255,.35)",
              }}>مسجل</span>
            </div>
            <h1 dir="ltr" style={{
              fontSize: "clamp(26px,3.6vw,34px)", color: "#fff", textAlign: "right",
              margin: "0 0 12px", lineHeight: 1.45,
            }}>
              {c.titleEn || c.title}
            </h1>
            {descEn && (
              <p dir="ltr" style={{
                textAlign: "right", fontSize: 16.5, lineHeight: 1.9,
                color: "#F3E2C7", margin: "0 0 14px",
              }}>
                {descEn}
              </p>
            )}
            <div className="row" style={{ gap: "10px 22px", margin: "0 0 22px", color: "#F3E2C7", fontSize: 14.5, fontWeight: 700 }}>
              {c.durationLabel && (
                <span className="row" style={{ gap: 7 }}>
                  <span style={{ display: "inline-flex", color: ORANGE }}><Icon name="clock" size={17} /></span>
                  <span dir="ltr">{c.durationLabel}</span>
                </span>
              )}
              <span className="row" style={{ gap: 7 }}>
                <span style={{ display: "inline-flex", color: ORANGE }}><Icon name="play" size={17} /></span>
                {c.lessonsCount || totalLessons} درسًا
              </span>
              <span className="row" style={{ gap: 7 }}>
                <span style={{ display: "inline-flex", color: ORANGE }}><Icon name="cap" size={17} /></span>
                <span dir="ltr">Arabic Light Academy</span>
              </span>
              {c.level && (
                <span className="row" style={{ gap: 7 }}>
                  <span style={{ display: "inline-flex", color: ORANGE }}><Icon name="chart" size={17} /></span>
                  {c.level}
                </span>
              )}
              <span className="row" style={{ gap: 7 }}>
                <span style={{ display: "inline-flex", color: ORANGE }}><Icon name="globe" size={17} /></span>
                العربية / English
              </span>
              {c.rating && (
                <span className="row" style={{ gap: 7 }}>
                  <span style={{ display: "inline-flex", color: ORANGE }}><Icon name="star" size={17} /></span>
                  <span dir="ltr">{Number(c.rating).toFixed(1)}</span>
                </span>
              )}
            </div>
            <div className="row" style={{ gap: 22 }}>
              <span dir="ltr" style={{ fontSize: 32, fontWeight: 900, color: "#fff" }}>
                {price} <span style={{ fontSize: 17, fontWeight: 800, color: "#F3E2C7" }}>USD</span>
              </span>
              <button onClick={doEnroll} className="btn amber"
                style={{ background: ORANGE, borderColor: ORANGE, fontSize: 16, padding: "13px 38px" }}>
                سجل الآن
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap" style={{ paddingTop: 34, paddingBottom: 10 }}>
        {/* ===== عن الدورة ===== */}
        <div className="card" style={{ padding: "26px 28px", marginBottom: 20 }}>
          <h2 style={{ fontSize: 26, color: BROWN_D, margin: "0 0 14px" }}>عن الدورة</h2>
          {descEn && (
            <p dir="ltr" style={{ textAlign: "left", lineHeight: 1.95, margin: "0 0 12px" }}>{descEn}</p>
          )}

        </div>

        {/* ===== ماذا ستتعلم؟ ===== */}
        {Array.isArray(c.learn) && c.learn.length > 0 && (
          <div className="card" style={{ padding: "26px 28px", marginBottom: 20 }}>
            <h2 style={{ fontSize: 26, color: BROWN_D, margin: "0 0 16px" }}>ماذا ستتعلم؟</h2>
            <div className="grid g2" style={{ gap: "12px 28px" }}>
              {c.learn.map((l: string) => (
                <p key={l} className="row" style={{ gap: 10, margin: 0, alignItems: "flex-start", lineHeight: 1.85 }}>
                  <span style={{ color: ORANGE, display: "inline-flex", flexShrink: 0, marginTop: 3 }}>
                    <Icon name="check" size={20} />
                  </span>
                  <span>{l}</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {/* ===== منهج الدورة ===== */}
        {units.length > 0 && (
          <div className="card" style={{ padding: "26px 28px", marginBottom: 20 }}>
            <div className="row between" style={{ marginBottom: 8 }}>
              <h2 style={{ fontSize: 26, color: BROWN_D, margin: 0 }}>منهج الدورة</h2>
              <span className="mut" style={{ fontSize: 14.5 }}>
                {units.length} أقسام · {totalLessons} درسًا
              </span>
            </div>
            {units.map((u: any, ui: number) => {
              const lessons: any[] = Array.isArray(u.lessons) ? u.lessons : [];
              const unitSecs = lessons.reduce((n, l) => n + toSeconds(l.duration), 0);
              return (
                <details key={u.id || ui} open={ui === 0} style={{
                  border: "1px solid #EFE3D0", borderRadius: 14,
                  padding: "14px 18px", margin: "12px 0", background: CREAM,
                }}>
                  <summary style={{ cursor: "pointer", fontWeight: 800, color: BROWN_D }}>
                    {u.title}{" "}
                    <span className="mut" style={{ fontWeight: 600, fontSize: 13.5 }}>
                      ({lessons.length} دروس{unitSecs ? ` · ${fmtDuration(unitSecs)}` : ""})
                    </span>
                  </summary>
                  <div style={{ marginTop: 8 }}>
                    {lessons.map((l: any) => (
                      <div key={l.id} className="row between" style={{
                        padding: "9px 2px", borderTop: "1px dashed #EADFC8",
                      }}>
                        <span className="row" style={{ gap: 9 }}>
                          <span style={{ color: ORANGE, display: "inline-flex" }}>
                            <Icon name="play" size={17} />
                          </span>
                          <span>{l.title}</span>
                          {l.preview && <span className="badge">معاينة</span>}
                        </span>
                        {l.duration && (
                          <span className="mut" dir="ltr" style={{ fontSize: 13.5 }}>{l.duration}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </div>

      {/* ===== دورات ذات صلة ===== */}
      {related.length > 0 && (
        <section className="block" style={{ paddingTop: 26 }}>
          <div className="wrap">
            <h2 style={{ fontSize: "clamp(24px,3.2vw,30px)", color: BROWN_D, margin: "0 0 24px" }}>
              دورات ذات صلة
            </h2>
            <div className="grid g3">
              {related.map((r: any) => <CourseCard key={r.id} c={r} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

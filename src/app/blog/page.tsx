"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { blogPosts } from "@/lib/seed";
import { Icon } from "@/components/ui";

const BROWN = "#4A2A18", BROWN2 = "#6B3A1F", ORANGE = "#E67E22", CREAM = "#FDF6EC";
const PER_PAGE = 9;

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });

export default function Blog() {
  const cats = useMemo(() => ["الكل", ...Array.from(new Set(blogPosts.map((p) => p.cat)))], []);
  const [cat, setCat] = useState("الكل");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = blogPosts.filter((p) =>
    (cat === "الكل" || p.cat === cat) &&
    (q.trim() === "" || (p.title + " " + p.excerpt).includes(q.trim())));
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, pages);
  const shown = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const pickCat = (c: string) => { setCat(c); setPage(1); };
  const search = (v: string) => { setQ(v); setPage(1); };

  return (
    <>
      <section style={{ background: `linear-gradient(135deg, ${BROWN}, ${BROWN2})`, padding: "54px 0 50px", textAlign: "center" }}>
        <div className="wrap" style={{ maxWidth: 760 }}>
          <h1 style={{ color: "#fff", fontSize: 36, margin: "0 0 8px" }}>المدونة</h1>
          <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 14px" }} />
          <p style={{ margin: 0, lineHeight: 2, fontSize: 17, color: "#F2DFC8" }}>
            مقالات ونصائح عملية في تعلّم العربية والتجويد وحفظ القرآن الكريم،
            للكبار والأطفال.
          </p>
        </div>
      </section>

      <div className="wrap" style={{ padding: "34px 20px 60px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto 20px", position: "relative" }}>
          <span style={{ position: "absolute", insetInlineStart: 18, top: "50%", transform: "translateY(-50%)", color: "#A08B78", display: "grid", placeItems: "center", pointerEvents: "none" }}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.6-4.6" />
            </svg>
          </span>
          <input value={q} onChange={(e) => search(e.target.value)} placeholder="ابحث في المقالات…"
            aria-label="ابحث في المقالات"
            style={{ width: "100%", padding: "13px 20px", paddingInlineStart: 50, borderRadius: 999,
              border: "1.5px solid #E3DCD2", background: "#fff", fontSize: 15.5 }} />
        </div>

        <div className="row" style={{ justifyContent: "center", gap: 9, marginBottom: 30 }}>
          {cats.map((c) => (
            <button key={c} onClick={() => pickCat(c)} aria-pressed={cat === c}
              style={{ padding: "8px 22px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit",
                fontWeight: 800, fontSize: 14.5,
                border: `1.5px solid ${cat === c ? ORANGE : "#E3DCD2"}`,
                background: cat === c ? ORANGE : "#fff",
                color: cat === c ? "#fff" : BROWN }}>
              {c}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "48px 28px", borderRadius: 18, maxWidth: 640, margin: "0 auto" }}>
            <div style={{ width: 68, height: 68, margin: "0 auto 14px", borderRadius: "50%", background: "#FDEBD7", color: ORANGE, display: "grid", placeItems: "center" }}>
              <Icon name="doc" size={30} />
            </div>
            <h2 style={{ color: BROWN, fontSize: 24, margin: "0 0 6px" }}>لا توجد مقالات مطابقة</h2>
            <p className="mut" style={{ lineHeight: 1.95, margin: 0 }}>جرّب كلمة بحث أخرى أو تصفح جميع التصنيفات.</p>
            <button className="btn amber" style={{ marginTop: 18, padding: "11px 26px" }}
              onClick={() => { setQ(""); pickCat("الكل"); }}>
              عرض كل المقالات
            </button>
          </div>
        ) : (
          <div className="grid g3">
            {shown.map((p) => (
              <article key={p.id} className="card" style={{ padding: 0, overflow: "hidden", borderRadius: 18, display: "flex", flexDirection: "column" }}>
                <div style={{ position: "relative" }}>
                  <img src={p.img} alt={p.title} loading="lazy"
                    style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />
                  <span style={{ position: "absolute", top: 14, insetInlineStart: 14, background: ORANGE, color: "#fff",
                    fontSize: 12.5, fontWeight: 800, padding: "4px 14px", borderRadius: 999 }}>
                    {p.cat}
                  </span>
                </div>
                <div style={{ padding: "18px 20px 20px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <span className="mut" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 700 }}>
                    <Icon name="calendar" size={15} /> {fmtDate(p.date)}
                  </span>
                  <h2 style={{ color: BROWN, fontSize: 20, lineHeight: 1.55, margin: "8px 0 6px" }}>{p.title}</h2>
                  <p className="mut" style={{ lineHeight: 1.95, margin: 0 }}>{p.excerpt}</p>
                  {openId === p.id && (
                    <p style={{ lineHeight: 1.95, margin: "12px 0 0", background: CREAM, border: "1px solid #F0E4D2", borderRadius: 12, padding: "12px 16px" }}>
                      طبّق ما في هذا المقال خطوة بخطوة، وإذا أردت متابعة شخصية
                      مع مدرّس متخصص فاحجز{" "}
                      <Link href="/register" style={{ color: ORANGE, fontWeight: 900 }}>درسًا تجريبيًا مجانيًا</Link>
                      {" "}وسنضع لك خطة تناسب هدفك ومستواك.
                    </p>
                  )}
                  <button onClick={() => setOpenId(openId === p.id ? null : p.id)}
                    aria-expanded={openId === p.id}
                    style={{ marginTop: "auto", paddingTop: 16, background: "none", border: 0, cursor: "pointer",
                      fontFamily: "inherit", fontWeight: 900, fontSize: 15, color: ORANGE,
                      display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start" }}>
                    {openId === p.id ? "إخفاء التفاصيل" : "اقرأ المزيد"}
                    <span aria-hidden="true">{openId === p.id ? "↑" : "←"}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {pages > 1 && (
          <nav className="row" style={{ justifyContent: "center", gap: 8, marginTop: 36 }} aria-label="صفحات المدونة">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => setPage(n)} aria-current={safePage === n ? "page" : undefined}
                style={{ width: 44, height: 44, borderRadius: "50%", cursor: "pointer", fontFamily: "inherit",
                  fontWeight: 900, fontSize: 15.5,
                  border: `1.5px solid ${safePage === n ? ORANGE : "#E3DCD2"}`,
                  background: safePage === n ? ORANGE : "#fff",
                  color: safePage === n ? "#fff" : BROWN }}>
                {n.toLocaleString("ar-EG")}
              </button>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}

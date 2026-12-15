"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { CourseCard, Icon } from "@/components/ui";

const BROWN_D = "#4A2A18", BROWN = "#6B3A1F", ORANGE = "#E67E22";
const CHIPS = ["الكل", "العربية", "القرآن", "التجويد", "الدراسات الإسلامية", "الأطفال"];

function initialChip(param: string | null): string {
  if (!param) return "الكل";
  if (CHIPS.includes(param)) return param;
  // e.g. ?cat=القرآن الكريم or ?cat=العربية للأطفال
  if (param.includes("الأطفال")) return "الأطفال";
  const hit = CHIPS.filter((c) => c !== "الكل" && param.includes(c))
    .sort((a, b) => b.length - a.length)[0];
  return hit || "الكل";
}

function Catalog() {
  const { state } = useStore();
  const sp = useSearchParams();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(() => initialChip(sp.get("cat")));
  const [sort, setSort] = useState("newest");

  const published = state.courses.filter((c: any) => c.status === "published");
  const needle = q.trim().toLowerCase();
  let list = published.filter((c: any) => {
    const inCat = cat === "الكل" || String(c.cat || "").includes(cat);
    if (!inCat) return false;
    if (!needle) return true;
    return [c.titleEn, c.title, c.descEn, c.desc]
      .some((v: any) => String(v || "").toLowerCase().includes(needle));
  });
  list = [...list];
  if (sort === "newest")
    list.sort((a: any, b: any) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  if (sort === "price-asc") list.sort((a: any, b: any) => (a.price || 0) - (b.price || 0));
  if (sort === "price-desc") list.sort((a: any, b: any) => (b.price || 0) - (a.price || 0));
  if (sort === "title")
    list.sort((a: any, b: any) => String(a.titleEn || a.title || "").localeCompare(String(b.titleEn || b.title || "")));

  return (
    <>
      <section style={{
        background: `linear-gradient(135deg, ${BROWN_D} 0%, ${BROWN} 100%)`,
        color: "#fff", padding: "48px 0 44px",
      }}>
        <div className="wrap">
          <h1 style={{ fontSize: "clamp(28px,3.6vw,34px)", color: "#fff", margin: "0 0 8px" }}>
            الدورات التدريبية
          </h1>
          <p style={{ margin: 0, fontSize: 17, color: "#F3E2C7" }}>
            {published.length} دورة متاحة
          </p>
        </div>
      </section>

      <div className="wrap" style={{ paddingTop: 30, paddingBottom: 60 }}>
        <div className="row" style={{ marginBottom: 16 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن دورة..."
            aria-label="ابحث عن دورة"
            style={{ flex: "1 1 260px" }}
          />
          <select value={sort} onChange={(e) => setSort(e.target.value)}
            aria-label="ترتيب الدورات" style={{ width: 210, flex: "0 1 210px" }}>
            <option value="newest">الأحدث</option>
            <option value="price-asc">السعر: من الأقل</option>
            <option value="price-desc">السعر: من الأعلى</option>
            <option value="title">الاسم</option>
          </select>
        </div>

        <div className="row" style={{ gap: 8, marginBottom: 26 }}>
          {CHIPS.map((c) => {
            const on = cat === c;
            return (
              <button key={c} onClick={() => setCat(c)} aria-pressed={on}
                style={{
                  border: `1.5px solid ${on ? BROWN_D : "#EADFC8"}`,
                  background: on ? BROWN_D : "#fff",
                  color: on ? "#fff" : BROWN,
                  borderRadius: 999, padding: "7px 18px", cursor: "pointer",
                  fontFamily: "inherit", fontWeight: 700, fontSize: 14,
                }}>
                {c}
              </button>
            );
          })}
        </div>

        {list.length ? (
          <div className="grid g3">
            {list.map((c: any) => <CourseCard key={c.id} c={c} />)}
          </div>
        ) : (
          <div className="card" style={{ textAlign: "center", padding: "52px 24px" }}>
            <span style={{ color: ORANGE, display: "inline-flex", marginBottom: 10 }}>
              <Icon name="book" size={42} />
            </span>
            <h3 style={{ color: BROWN_D, margin: "0 0 6px" }}>لا توجد دورات مطابقة</h3>
            <p className="mut" style={{ margin: 0, lineHeight: 1.9 }}>
              جرّب تعديل كلمة البحث أو اختيار تصنيف آخر.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Catalog />
    </Suspense>
  );
}

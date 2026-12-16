"use client";
import { useState } from "react";
import { Icon } from "@/components/ui";

const BROWN_D = "#4A2A18", BROWN = "#6B3A1F", ORANGE = "#E67E22";
const CHIPS = ["الكل", "العربية", "القرآن", "التجويد", "الدراسات الإسلامية", "الأطفال", "مجاني", "مدفوع"];

export default function Live() {
  const [filter, setFilter] = useState("الكل");
  const [q, setQ] = useState("");

  return (
    <>
      <section style={{
        background: `linear-gradient(135deg, ${BROWN_D} 0%, ${BROWN} 100%)`,
        color: "#fff", padding: "48px 0 44px",
      }}>
        <div className="wrap">
          <h1 style={{ fontSize: "clamp(28px,3.6vw,34px)", color: "#fff", margin: "0 0 8px" }}>
            الجلسات المباشرة
          </h1>
          <p style={{ margin: 0, fontSize: 17, color: "#F3E2C7" }}>0 جلسة مجدولة</p>
        </div>
      </section>

      <div className="wrap" style={{ paddingTop: 30, paddingBottom: 60 }}>
        <div className="row" style={{ marginBottom: 16 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن جلسة..." aria-label="ابحث عن جلسة"
            style={{ flex: "1 1 260px" }} />
          <select aria-label="ترتيب الجلسات" style={{ width: 210, flex: "0 1 210px" }}>
            <option>الأقرب موعدًا</option>
            <option>الأحدث</option>
          </select>
        </div>
        <div className="row" style={{ gap: 8, marginBottom: 26 }}>
          {CHIPS.map((c) => {
            const on = filter === c;
            return (
              <button key={c} onClick={() => setFilter(c)} aria-pressed={on}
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

        <p className="mut" style={{ fontSize: 14.5, margin: "0 0 18px" }}>
          عرض 0 من 0 جلسة{filter !== "الكل" ? ` في تصنيف ${filter}` : ""}{q ? ` لبحث «${q}»` : ""}
        </p>
        <div className="card" style={{ textAlign: "center", padding: "56px 24px" }}>
          <span style={{ color: ORANGE, display: "inline-flex", marginBottom: 12 }}>
            <Icon name="calendar" size={44} />
          </span>
          <h2 style={{ fontSize: 24, color: BROWN_D, margin: 0 }}>
            لا توجد جلسات مجدولة حاليًا
          </h2>
        </div>
      </div>
    </>
  );
}

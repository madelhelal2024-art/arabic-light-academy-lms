import Link from "next/link";

const BROWN = "#4A2A18", ORANGE = "#E67E22", CREAM = "#FDF6EC";
const U = (name: string) => `/images/${name}.jpg`;

const PHOTOS: [string, string][] = [
  ["quran", "تلاوة القرآن الكريم وتدبر آياته"],
  ["kids", "حصص العربية التفاعلية للأطفال"],
  ["kids-alt", "تعليم الحروف والكلمات الأولى بالقصص"],
  ["student", "حصص مباشرة عبر الإنترنت من أي مكان"],
  ["teacher", "مدرسون متخصصون ومجازون"],
  ["desk", "مكتبة عربية غنية بالكتب والمناهج"],
  ["study", "منهج العربية بين يديك خطوة بخطوة"],
  ["student-alt", "طلاب من دول العالم يتعلمون العربية"],
  ["quran-close", "حفظ القرآن الكريم بالتلقين والمراجعة"],
  ["teacher-close", "تصحيح التلاوة والنطق مباشرة"],
];

export default function Gallery() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>معرض الصور</h1>
          <div className="hero-rule" />
          <p>
            لمحات من أجواء تعلّم العربية والقرآن الكريم والتجويد في
            Arabic Light Academy، للكبار والأطفال حول العالم.
          </p>
        </div>
      </section>

      <div className="wrap" style={{ padding: "40px 20px 60px" }}>
        <div className="grid g3">
          {PHOTOS.map(([id, caption]) => (
            <figure key={id} className="card" style={{ margin: 0, padding: 0, overflow: "hidden", borderRadius: 18 }}>
              <img src={U(id)} alt={caption} loading="lazy"
                style={{ width: "100%", height: 240, objectFit: "cover", display: "block" }} />
              <figcaption style={{ padding: "15px 20px", color: BROWN, fontWeight: 800, lineHeight: 1.8 }}>
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 44 }}>
          <h2 style={{ color: BROWN, fontSize: 28, margin: "0 0 8px" }}>انضم إلى طلابنا حول العالم</h2>
          <p className="mut" style={{ lineHeight: 2, margin: 0 }}>
            احجز درسك التجريبي المجاني وابدأ رحلتك مع العربية والقرآن اليوم.
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: 18 }}>
            <Link href="/register" className="btn amber" style={{ padding: "12px 30px", fontSize: 16 }}>ابدأ الآن مجانًا</Link>
            <Link href="/about" className="btn ghost" style={{ padding: "12px 30px", fontSize: 16 }}>تعرف علينا</Link>
          </div>
        </div>
      </div>
    </>
  );
}

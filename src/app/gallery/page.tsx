import Link from "next/link";

const BROWN = "#4A2A18", ORANGE = "#E67E22", CREAM = "#FDF6EC";
const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

const PHOTOS: [string, string][] = [
  ["1609599006353-e629aaabfeae", "تلاوة القرآن الكريم وتدبر آياته"],
  ["1509062522246-3755977927d7", "حصص العربية التفاعلية للأطفال"],
  ["1427504494785-3a9ca7044f45", "تعليم الحروف والكلمات الأولى بالقصص"],
  ["1522202176988-66273c2fd55f", "مجموعات صغيرة ومحادثة عربية حية"],
  ["1588072432836-e10032774350", "حصص مباشرة عبر الإنترنت من أي مكان"],
  ["1481627834876-b7833e8f5570", "مكتبة عربية غنية بالكتب والمناهج"],
  ["1524995997946-a1c2e315a42f", "منهج العربية بين يديك خطوة بخطوة"],
  ["1456513080510-7bf3a84b82f8", "تدريبات الكتابة ومتابعة الواجبات"],
  ["1466442929976-97f336a657be", "دراسات إسلامية بروح المسجد وهديه"],
  ["1512632578888-169bbbc64f33", "حفظ القرآن الكريم بالتلقين والمراجعة"],
  ["1523240795612-9a054b0db644", "طلاب من دول العالم يتعلمون العربية"],
  ["1455390582262-044cdead277a", "جمال الخط العربي وفن الكتابة"],
];

export default function Gallery() {
  return (
    <>
      <section style={{ background: CREAM, padding: "52px 0 46px", borderBottom: "1px solid #F0E4D2", textAlign: "center" }}>
        <div className="wrap" style={{ maxWidth: 760 }}>
          <h1 style={{ color: BROWN, fontSize: 36, margin: "0 0 8px" }}>معرض الصور</h1>
          <div style={{ width: 64, height: 4, borderRadius: 99, background: ORANGE, margin: "0 auto 14px" }} />
          <p className="mut" style={{ margin: 0, lineHeight: 2, fontSize: 17 }}>
            لمحات من أجواء تعلّم العربية والقرآن الكريم والتجويد في
            أكاديمية أرابيك لايت، للكبار والأطفال حول العالم.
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

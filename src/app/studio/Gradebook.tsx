"use client";
import { useEffect, useState } from "react";
import { supabase as db } from "@/lib/supabase";
type Row = Record<string, any>;
const headers = [
  "الطالب",
  "واجبات مصححة",
  "متوسط الواجبات %",
  "اختبارات منجزة",
  "متوسط الاختبارات %",
  "الحضور",
  "الغياب",
  "دقائق الحضور",
  "النسبة %",
  "الحالة",
];
function csv(values: string[][]) {
  const content = values
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^[\s]*[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", content], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "grades.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export default function Gradebook({
  course,
  role,
  name,
  revision,
}: {
  course: Row;
  role: string;
  name: (id: string) => string;
  revision: Row;
}) {
  const [rows, set] = useState<Row[]>([]);
  const [msg, status] = useState("جارٍ التحميل…");
  useEffect(() => {
    let live = true;
    db.rpc("course_results", { target: course.id }).then(({ error, data }) => {
      if (live) {
        set(error ? [] : data);
        status(error?.message || "");
      }
    });
    return () => {
      live = false;
    };
  }, [course.id, revision]);
  const lines = rows.map((x) => [
    name(x.learner),
    x.marked + " / " + x.tasks,
    x.task_avg ?? "—",
    x.finished + " / " + x.exams,
    x.exam_avg ?? "—",
    x.attended,
    x.missed,
    x.minutes_present,
    x.final_percent ?? "—",
    x.passed == null ? "غير مكتمل" : x.passed ? "ناجح" : "راسب",
  ]);
  return (
    <article>
      <h2>سجل الدرجات · {course.title_ar}</h2>
      <p>
        الواجبات {100 - course.exam_weight}% · الاختبارات {course.exam_weight}%
        · النجاح {course.passing_percent}%
      </p>
      <small>
        تُحتسب أفضل نتيجة لكل نشاط. عند وجود فئة واحدة تأخذ الوزن كاملًا. يظهر
        المجموع بعد اكتمال التقييمات.
      </small>
      {role === "instructor" && <p>يعرض هذا الملخص الأنشطة المتاحة لك فقط.</p>}
      {msg ? (
        <p>{msg}</p>
      ) : (
        <>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {headers.map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lines.map((row, i) => (
                  <tr key={rows[i].learner}>
                    {row.map((v, j) => (
                      <td key={j}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            disabled={!lines.length}
            onClick={() => csv([headers, ...lines])}
          >
            تصدير CSV
          </button>
        </>
      )}
    </article>
  );
}

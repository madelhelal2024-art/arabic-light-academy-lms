"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase as db } from "@/lib/supabase";
import "./studio.css";

type Row = Record<string, any>;
const stages = [
  "البيانات الأساسية",
  "نوع الدورة",
  "المنهج",
  "المعلمون والطلاب",
  "السعر",
  "المراجعة والنشر",
];
const sections = [
  "الدورات",
  "المجموعات",
  "الواجبات",
  "الاختبارات",
  "النتائج والشهادات",
];
function field(
  name: string,
  label: string,
  type = "text",
  value = "",
  required = false,
) {
  return (
    <label key={name}>
      {label}
      <input
        dir="auto"
        {...{ name, type, required }}
        defaultValue={value}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? "any" : undefined}
      />
    </label>
  );
}
function select(name: string, label: string, rows: Row[], value = "") {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value} required>
        <option value="">اختر</option>
        {rows.map((r) => (
          <option key={r.id} value={r.id}>
            {r.title || r.full_name || r.email || r.question || r.id}
          </option>
        ))}
      </select>
    </label>
  );
}
function options(name: string, label: string, values: string[], v = "") {
  return select(
    name,
    label,
    values.map((id) => ({ id })),
    v,
  );
}
export default function Studio() {
  const [data, set] = useState<Record<string, Row[]>>({}),
    [me, user] = useState<Row>({}),
    [course, choose] = useState(""),
    [tab, open] = useState(0),
    [step, go] = useState(0),
    [msg, tell] = useState("جارٍ التحميل…"),
    [attempt, test] = useState<Row>(),
    [busy, lock] = useState(false);
  const admin = me.role === "admin",
    student = me.role === "student";
  async function load() {
    if (!db)
      throw Error("يلزم ربط بيئة الاختبار بـ Supabase لتشغيل إدارة الدورات.");
    const {
      data: { user: u },
    } = await db.auth.getUser();
    if (!u) throw Error("سجّل الدخول للوصول إلى دوراتك.");
    const { data: p, error } = await db
      .from("profiles")
      .select("*")
      .eq("id", u.id)
      .single();
    if (error || p.status !== "active")
      throw Error(error?.message || "الحساب غير نشط");
    const tables = [
      "courses",
      "units",
      "lessons",
      "enrollments",
      "lesson_progress",
      "profiles",
      "course_groups",
      "group_members",
      "quizzes",
      "quiz_attempts",
      "assignments",
      "submissions",
      "certificates",
      ...(p.role === "admin"
        ? ["question_banks", "questions", "exam_items", "studio_log"]
        : []),
    ];
    const rows: Record<string, Row[]> = Object.fromEntries(
      await Promise.all(
        tables.map(async (t) => {
          const { data, error } = await db
            .from(t)
            .select(
              t === "quiz_attempts"
                ? "id,quiz_id,student_id,score,total,deadline,finished_at"
                : "*",
            );
          if (error) throw error;
          return [t, data] as const;
        }),
      ),
    );
    if (p.role !== "admin")
      rows.courses = rows.courses.filter((c) =>
        rows[p.role === "student" ? "enrollments" : "course_groups"].some(
          (e) => e.course_id === c.id,
        ),
      );
    set(rows);
    user(p);
  }
  async function run(fn: () => Promise<any>, success = "تم الحفظ") {
    lock(true);
    tell("");
    try {
      await fn();
      await load();
      tell(success);
    } catch (e) {
      tell((e as Error).message);
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    run(async () => {}, "");
  }, []);
  async function save(table: string, values: Row, id?: string) {
    const q = id
      ? db.from(table).update(values).eq("id", id)
      : db.from(table).insert(values);
    const { data, error } = await q
      .select(
        table === "exam_items" ||
          table === "group_members" ||
          table === "lesson_progress"
          ? "*"
          : "id",
      )
      .single();
    if (error) throw error;
    return data;
  }
  function form(
    title: string,
    children: React.ReactNode,
    action: (v: Row) => Promise<any>,
    button = "حفظ",
  ) {
    return (
      <form
        key={title + course + step}
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const v = Object.fromEntries(new FormData(f));
          run(async () => {
            await action(
              Object.fromEntries(
                Object.entries(v).map(([k, x]) => [k, x === "" ? null : x]),
              ),
            );
            if (button === "إضافة") f.reset();
          });
        }}
      >
        <h3>{title}</h3>
        {children}
        <button disabled={busy}>{button}</button>
      </form>
    );
  }
  async function exam(id: string, response?: Row, finish = false) {
    const { data, error } = await db.rpc("take_exam", {
      exam: id,
      response: response || null,
      finish,
    });
    if (error) throw error;
    test(data.items ? { ...data, id } : undefined);
  }
  useEffect(() => {
    if (!attempt) return;
    const timer = setTimeout(
      () => run(() => exam(attempt.id, undefined, true), "تم التسليم"),
      Math.max(0, Date.parse(attempt.deadline) - Date.now() + 500),
    );
    return () => clearTimeout(timer);
  }, [attempt]);
  const c = data.courses?.find((r) => r.id === course);
  const list = (t: string) =>
    data[t]?.filter((r) => r.course_id === course) || [];
  const units = list("units").sort((a, b) => a.sort - b.sort);
  const lessons =
    data.lessons
      ?.filter((l) => units.some((u) => u.id === l.unit_id))
      .sort((a, b) => a.sort - b.sort) || [];
  const name = (id: string) => {
    const p = data.profiles.find((x) => x.id === id);
    return p?.full_name || p?.email || id;
  };
  const people = (role: string) => data.profiles.filter((p) => p.role === role);
  const update = (values: Row, next: number) => async () => {
    await save("courses", values, course);
    go(next);
  };
  const text = (n: string, l: string) =>
    field(n, l, "text", c?.[n] || "", n === "title_ar");
  const groups = course && (
    <>
      {admin && (
        <>
          {form(
            "إنشاء مجموعة",
            <>
              {field("title", "اسم المجموعة", "text", "", true)}
              {select("instructor_id", "المعلم", people("instructor"))}
              {field("schedule", "الموعد الأسبوعي")}
            </>,
            (v) => save("course_groups", { ...v, course_id: course }),
            "إضافة",
          )}
          {form(
            "تسجيل طالب",
            <>
              {select("student_id", "الطالب", people("student"))}
              {field("starts_at", "من", "date")}
              {field("ends_at", "حتى (غير شامل)", "date")}
            </>,
            (v) => save("enrollments", { ...v, course_id: course }),
            "إضافة",
          )}
          {form(
            "ضم طالب مسجّل",
            <>
              {select("group_id", "المجموعة", list("course_groups"))}
              {select(
                "student_id",
                "الطالب",
                list("enrollments").map((e) => ({
                  id: e.student_id,
                  title: name(e.student_id),
                })),
              )}
            </>,
            (v) => save("group_members", { ...v, course_id: course }),
            "إضافة",
          )}
          {list("enrollments").map((e) => (
            <article key={e.id}>
              {name(e.student_id)}{" "}
              <button
                onClick={() =>
                  run(() => save("enrollments", { paused: !e.paused }, e.id))
                }
              >
                {e.paused ? "تفعيل" : "إيقاف"}
              </button>
            </article>
          ))}
        </>
      )}
      {list("course_groups").map((g) => (
        <article key={g.id}>
          <h3>
            {g.title} · {g.schedule}
          </h3>
          {list("group_members")
            .filter((m) => m.group_id === g.id)
            .map((m) => (
              <p key={m.student_id}>{name(m.student_id)}</p>
            ))}
        </article>
      ))}
    </>
  );
  return (
    <main className="studio" dir="rtl">
      <Link href={me.role ? "/dashboard/" + me.role : "/login"}>
        {me.role ? "العودة إلى اللوحة" : "تسجيل الدخول"}
      </Link>
      <h1>{admin ? "إدارة الدورات" : "دوراتي"} · Arabic Light Academy</h1>
      <p role="status">{msg}</p>
      {me.id && (
        <>
          <nav>
            {sections.map((s, i) =>
              student && i === 1 ? null : (
                <button
                  key={s}
                  aria-pressed={tab === i}
                  onClick={() => open(i)}
                >
                  {s}
                </button>
              ),
            )}
          </nav>
          <label>
            الدورة
            <select
              value={course}
              onChange={(e) => {
                choose(e.target.value);
                go(0);
                open(0);
              }}
            >
              <option value="">{admin ? "دورة جديدة" : "اختر دورة"}</option>
              {data.courses.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title_ar} · {r.status}
                </option>
              ))}
            </select>
          </label>
          {!course && !admin && !data.courses.length && (
            <p>لا توجد دورات متاحة لحسابك.</p>
          )}
          {!tab && admin && (
            <>
              <nav>
                {stages.map((s, i) => (
                  <button
                    key={s}
                    disabled={!course && i > 0}
                    aria-pressed={step === i}
                    onClick={() => go(i)}
                  >
                    {i + 1} · {s}
                  </button>
                ))}
              </nav>
              {step === 0 &&
                form(
                  "بيانات الدورة",
                  <>
                    {[
                      ["title_ar", "الاسم بالعربية"],
                      ["title_en", "الاسم بالإنجليزية"],
                      ["short_desc_ar", "نبذة"],
                      ["description_ar", "الوصف"],
                      ["program", "البرنامج"],
                      ["level", "المستوى"],
                      ["language", "اللغة"],
                      ["requirements", "المتطلبات"],
                      ["target_audience", "الجمهور"],
                      ["thumbnail_url", "رابط الصورة"],
                      ["promo_video_url", "الفيديو التعريفي"],
                    ].map(([n, l]) => text(n, l))}
                    {[
                      "الغلاف",
                      "العمر",
                      "الأهداف",
                      "المدة",
                      "الساعات",
                      "المنهج",
                    ].map((k) => field(k, k, "text", c?.details?.[k]))}
                  </>,
                  async (v) => {
                    const details = { ...c?.details };
                    for (const k in v)
                      if (/[ء-ي]/.test(k)) {
                        details[k] = v[k];
                        delete v[k];
                      }
                    const r = await save("courses", { ...v, details }, course);
                    choose(r.id);
                    go(1);
                  },
                  "حفظ ومتابعة",
                )}
              {step === 1 &&
                form(
                  "نمط التعلّم",
                  options(
                    "modality",
                    "النوع",
                    [
                      "self-paced",
                      "live",
                      "hybrid",
                      "individual",
                      "group",
                      "free",
                      "paid",
                      "subscription",
                      "private",
                      "trial",
                    ],
                    c.modality,
                  ),
                  (v) => update(v, 2)(),
                )}
              {step === 2 && (
                <>
                  {form(
                    "وحدة جديدة",
                    field("title", "العنوان", "text", "", true),
                    (v) =>
                      save("units", {
                        ...v,
                        course_id: course,
                        sort: units.length,
                      }),
                    "إضافة",
                  )}
                  {form(
                    "درس جديد",
                    <>
                      {select("unit_id", "الوحدة", units)}
                      {field("title", "عنوان الدرس", "text", "", true)}
                      {options(
                        "type",
                        "المحتوى",
                        [
                          "text",
                          "reading",
                          "video",
                          "audio",
                          "pdf",
                          "external",
                          "live",
                          "book",
                        ],
                        "text",
                      )}
                      <label>
                        النص
                        <textarea name="content" dir="auto" />
                      </label>
                      {field("video_url", "رابط HTTPS", "url")}
                      {field("duration_seconds", "المدة بالثواني", "number")}
                      {field("available_at", "يوم الإتاحة", "date")}
                    </>,
                    (v) => save("lessons", { ...v, sort: lessons.length }),
                    "إضافة",
                  )}
                </>
              )}
              {step === 3 && groups}
              {step === 4 &&
                form(
                  "التسعير",
                  field("price", "السعر", "number", c.price, true),
                  (v) => update(v, 5)(),
                )}
              {step === 5 && (
                <article>
                  <h2>
                    {c.title_ar} · {c.price}
                  </h2>
                  {c.description_ar}
                  <p>
                    {units.length} وحدات · {lessons.length} دروس ·{" "}
                    {list("enrollments").length} طلاب
                  </p>
                  {["draft", "published", "archived"].map((status, i) => (
                    <button
                      key={status}
                      onClick={() => run(update({ status }, 5))}
                    >
                      {["مسودة", "نشر", "أرشفة"][i]}
                    </button>
                  ))}
                  <details>
                    <summary>سجل الدورة</summary>
                    {data.studio_log
                      .filter((x) => x.record_id === course)
                      .map((x) => (
                        <p key={x.id}>
                          {x.action} · {x.created_at}
                        </p>
                      ))}
                  </details>
                </article>
              )}
            </>
          )}
          {!tab &&
            c &&
            (!admin || step === 2 || step === 5) &&
            units.map((u) => (
              <section key={u.id}>
                <h2>{u.title}</h2>
                {lessons
                  .filter((l) => l.unit_id === u.id)
                  .map((l) => {
                    const url = /^https:\/\//i.test(l.video_url)
                      ? l.video_url
                      : null;
                    return (
                      <article key={l.id}>
                        <h3>{l.title}</h3>
                        <p dir="auto" style={{ whiteSpace: "pre-wrap" }}>
                          {l.content}
                        </p>
                        {url &&
                          (l.type === "video" ? (
                            <video controls src={url} />
                          ) : l.type === "audio" ? (
                            <audio controls src={url} />
                          ) : (
                            <a href={url} target="_blank" rel="noreferrer">
                              فتح المورد ↗
                            </a>
                          ))}
                        {admin && (
                          <button
                            onClick={() =>
                              run(() =>
                                save("lessons", { visible: !l.visible }, l.id),
                              )
                            }
                          >
                            {l.visible ? "إخفاء" : "إظهار"}
                          </button>
                        )}
                        {student &&
                          (data.lesson_progress.some(
                            (p) => p.lesson_id === l.id && p.completed,
                          ) ? (
                            "✓ مكتمل"
                          ) : (
                            <button
                              onClick={() =>
                                run(() =>
                                  save("lesson_progress", {
                                    lesson_id: l.id,
                                    student_id: me.id,
                                    completed: true,
                                  }),
                                )
                              }
                            >
                              إكمال الدرس
                            </button>
                          ))}
                      </article>
                    );
                  })}
              </section>
            ))}
          {tab === 1 && groups}
          {tab === 2 && c && (
            <>
              {admin &&
                form(
                  "واجب جديد",
                  <>
                    {field("title", "العنوان", "text", "", true)}
                    {field("description", "التعليمات")}
                    {field("due_date", "التسليم", "date")}
                    {field("points", "الدرجة", "number", "20", true)}
                  </>,
                  (v) => save("assignments", { ...v, course_id: course }),
                  "إضافة",
                )}
              {list("assignments").map((a) => (
                <article key={a.id}>
                  <h2>
                    {a.title} · {a.due_date}
                  </h2>
                  {a.description}
                  {student &&
                    form(
                      "الإجابة",
                      <textarea required name="content" />,
                      (v) =>
                        save("submissions", {
                          ...v,
                          student_id: me.id,
                          assignment_id: a.id,
                        }),
                      "تسليم",
                    )}
                  {data.submissions
                    .filter((s) => s.assignment_id === a.id)
                    .map((s) => (
                      <section key={s.id}>
                        <p>
                          {name(s.student_id)} · {s.created_at}
                        </p>
                        {s.content}
                        <p>
                          {s.grade ?? "قيد التصحيح"} / {a.points} · {s.feedback}
                        </p>
                        {!student &&
                          form(
                            "التصحيح",
                            <>
                              {field(
                                "grade",
                                "الدرجة",
                                "number",
                                s.grade ?? "",
                                true,
                              )}
                              {field(
                                "feedback",
                                "الملاحظات",
                                "text",
                                s.feedback,
                              )}
                            </>,
                            (v) =>
                              save(
                                "submissions",
                                { ...v, status: "graded" },
                                s.id,
                              ),
                          )}
                      </section>
                    ))}
                </article>
              ))}
            </>
          )}
          {tab === 3 && c && (
            <>
              {admin && (
                <>
                  {form(
                    "بنك أسئلة",
                    field("title", "الاسم", "text", "", true),
                    (v) => save("question_banks", { ...v, owner_id: me.id }),
                    "إضافة",
                  )}
                  {form(
                    "سؤال اختيار واحد",
                    <>
                      {select("bank_id", "البنك", data.question_banks)}
                      {field("question", "السؤال", "text", "", true)}
                      <label>
                        خيار في كل سطر
                        <textarea required name="choices" />
                      </label>
                      {field(
                        "correct",
                        "رقم الإجابة من 1",
                        "number",
                        "1",
                        true,
                      )}
                      {field("points", "الدرجة", "number", "10", true)}
                    </>,
                    ({ choices, correct, ...v }) => {
                      const options = choices.trim().split("\n");
                      if (options.length < 2 || !options[+correct - 1])
                        throw Error("تحقق من الخيارات والإجابة");
                      return save("questions", {
                        ...v,
                        options,
                        answer: +correct - 1,
                      });
                    },
                    "إضافة",
                  )}
                  {form(
                    "اختبار جديد",
                    <>
                      {field("title", "العنوان", "text", "", true)}
                      {field("minutes", "الدقائق", "number", "30", true)}
                      {field("attempts", "المحاولات", "number", "1", true)}
                    </>,
                    (v) =>
                      save("quizzes", {
                        ...v,
                        status: "draft",
                        course_id: course,
                      }),
                    "إضافة",
                  )}
                  {form(
                    "ربط سؤال",
                    <>
                      {select("quiz_id", "الاختبار", list("quizzes"))}
                      {select("question_id", "السؤال", data.questions)}
                    </>,
                    (v) => save("exam_items", v),
                    "إضافة",
                  )}
                </>
              )}
              {list("quizzes").map((q) => (
                <article key={q.id}>
                  <h3>
                    {q.title} · {q.minutes} دقيقة
                  </h3>
                  {admin && (
                    <>
                      {data.exam_items
                        .filter((x) => x.quiz_id === q.id)
                        .map((x) => (
                          <p key={x.question_id}>
                            {
                              data.questions.find((r) => r.id === x.question_id)
                                ?.question
                            }
                          </p>
                        ))}
                      <button
                        onClick={() =>
                          run(() =>
                            save(
                              "quizzes",
                              {
                                status:
                                  q.status === "published"
                                    ? "draft"
                                    : "published",
                              },
                              q.id,
                            ),
                          )
                        }
                      >
                        {q.status === "published" ? "إخفاء" : "نشر"}
                      </button>
                    </>
                  )}
                  {student && !attempt && (
                    <button onClick={() => run(() => exam(q.id), "")}>
                      بدء أو استئناف
                    </button>
                  )}
                </article>
              ))}
              {attempt && (
                <article>
                  ينتهي {new Date(attempt.deadline).toLocaleString()}
                  {attempt.items.map((i) => (
                    <fieldset key={i.id} disabled={busy}>
                      <legend>{i.question}</legend>
                      {i.options.map((o, j) => (
                        <label key={j}>
                          <input
                            type="radio"
                            checked={attempt.answers[i.id] === j}
                            onChange={() =>
                              run(() => exam(attempt.id, { [i.id]: j }))
                            }
                          />
                          {o}
                        </label>
                      ))}
                    </fieldset>
                  ))}
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(() => exam(attempt.id, undefined, true), "تم التسليم")
                    }
                  >
                    تسليم نهائي
                  </button>
                </article>
              )}
            </>
          )}
          {tab === 4 && c && (
            <>
              {list("enrollments").map((e) => (
                <article key={e.id}>
                  <h3>{name(e.student_id)}</h3>
                  الدروس المكتملة{" "}
                  {
                    lessons.filter((l) =>
                      data.lesson_progress.some(
                        (p) =>
                          p.student_id === e.student_id &&
                          p.lesson_id === l.id &&
                          p.completed,
                      ),
                    ).length
                  }{" "}
                  / {lessons.length}
                  {list("quizzes").map((q) =>
                    data.quiz_attempts
                      .filter(
                        (a) =>
                          a.quiz_id === q.id && a.student_id === e.student_id,
                      )
                      .map((a) => (
                        <p key={a.id}>
                          {q.title} · {a.score ?? "جارٍ"} / {a.total}
                        </p>
                      )),
                  )}
                  {admin && (
                    <button
                      onClick={() =>
                        run(async () => {
                          const { error } = await db.rpc("issue_certificate", {
                            c: course,
                            s: e.student_id,
                          });
                          if (error) throw error;
                        })
                      }
                    >
                      اعتماد الإتمام وإصدار الشهادة
                    </button>
                  )}
                  {list("certificates")
                    .filter((x) => x.student_id === e.student_id)
                    .map((x) => (
                      <p key={x.id}>شهادة · {x.code}</p>
                    ))}
                </article>
              ))}
              <button onClick={() => window.print()}>طباعة النتائج</button>
            </>
          )}
        </>
      )}
    </main>
  );
}

"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase as db } from "@/lib/supabase";
import "./studio.css";
import Accounts from "./Accounts";
import { Submission, FileAnswer } from "./Submission";
import Gradebook from "./Gradebook";
import { Content, LessonEditor } from "./Lesson";

type Row = Record<string, any>;
const ordered = (a: Row, b: Row) => a.sort - b.sort || a.id.localeCompare(b.id);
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
  "الحسابات",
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
  const [editing, edit] = useState<Row>();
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
    if (!u) {
      set({});
      user({});
      test(undefined);
    }
    if (!u) throw Error("سجّل الدخول للوصول إلى دوراتك.");
    const { data: p, error } = await db
      .from("profiles")
      .select("*")
      .eq("id", u.id)
      .single();
    if (error || p?.status !== "active") {
      set({});
      user({});
      test(undefined);
      edit(undefined);
      choose("");
      throw Error(error?.message || "الحساب غير نشط");
    }
    const tables = [
      "courses",
      "units",
      "lessons",
      "enrollments",
      "lesson_progress",
      "profiles",
      "course_groups",
      "attendance_records",
      "group_members",
      "quizzes",
      "quiz_attempts",
      "assignments",
      "submissions",
      "certificates",
      ...(p.role === "admin"
        ? [
            "curriculum_templates",
            "exam_extensions",
            "question_banks",
            "questions",
            "exam_items",
            "studio_log",
          ]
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
    if ((await db.auth.getSession()).data.session?.user.id !== p.id) return;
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
    const section = new URLSearchParams(location.search).get("section");
    const index = [
      "courses",
      "groups",
      "assignments",
      "exams",
      "results",
      "accounts",
    ].indexOf(section);
    if (index >= 0) open(index);
    run(async () => {}, "");
    const sub = db?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        set({});
        user({});
        test(undefined);
        edit(undefined);
        choose("");
      }
    });
    return () => sub?.data.subscription.unsubscribe();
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
  const units = list("units").sort(ordered);
  const lessons =
    data.lessons
      ?.filter((l) => units.some((u) => u.id === l.unit_id))
      .sort(ordered) || [];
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
  async function rpc(fn: string, args: Row) {
    const { data, error } = await db.rpc(fn, args);
    if (error) throw error;
    return data;
  }
  const audience = (
    <label>
      المجموعة
      <select name="group_id" required={!admin}>
        <option value="">{admin ? "الدورة كلها" : "اختر مجموعة"}</option>
        {list("course_groups").map((g) => (
          <option key={g.id} value={g.id}>
            {g.title}
          </option>
        ))}
      </select>
    </label>
  );
  function order(
    kind: "units" | "lessons",
    parent: string,
    rows: Row[],
    id: string,
  ) {
    const ids = rows.map((x) => x.id);
    const i = ids.indexOf(id);
    const move = (from: number, to: number) => {
      if (from < 0 || to < 0 || to >= ids.length || from === to) return;
      ids.splice(to, 0, ...ids.splice(from, 1));
      run(() => rpc("reorder_curriculum", { parent, kind, ids }));
    };
    return (
      admin &&
      step === 2 && (
        <div
          className="order"
          draggable
          onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            move(ids.indexOf(e.dataTransfer.getData("text/plain")), i);
          }}
        >
          ⠿ {rows[i].title}
          <button disabled={busy || !i} onClick={() => move(i, i - 1)}>
            ↑
          </button>
          <button
            disabled={busy || i === ids.length - 1}
            onClick={() => move(i, i + 1)}
          >
            ↓
          </button>
          <button
            disabled={busy}
            onClick={() =>
              run(() =>
                rpc("copy_curriculum", {
                  source_id: id,
                  kind: kind === "units" ? "unit" : "lesson",
                }),
              )
            }
          >
            نسخ
          </button>
        </div>
      )
    );
  }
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
              <details key={m.student_id}>
                <summary>{name(m.student_id)}</summary>
                {form(
                  "تسجيل الحضور",
                  <>
                    {field(
                      "starts_at",
                      "موعد الحصة",
                      "datetime-local",
                      "",
                      true,
                    )}
                    {field(
                      "minutes",
                      "مدة الحصة بالدقائق",
                      "number",
                      "60",
                      true,
                    )}
                    <label>
                      الحالة
                      <select name="status">
                        <option value="present">حاضر</option>
                        <option value="absent">غائب</option>
                        <option value="excused">بعذر</option>
                      </select>
                    </label>
                  </>,
                  async (v) => {
                    const { error } = await db
                      .from("attendance_records")
                      .upsert(
                        {
                          ...v,
                          starts_at: new Date(v.starts_at).toISOString(),
                          student_id: m.student_id,
                          group_id: g.id,
                        },
                        { onConflict: "group_id,student_id,starts_at" },
                      );
                    if (error) throw error;
                  },
                )}
                {data.attendance_records
                  .filter(
                    (a) => a.group_id === g.id && a.student_id === m.student_id,
                  )
                  .map((a) => (
                    <p key={a.id}>
                      {new Date(a.starts_at).toLocaleString()} · {a.minutes}{" "}
                      دقيقة ·{" "}
                      {
                        { present: "حاضر", absent: "غائب", excused: "بعذر" }[
                          a.status
                        ]
                      }
                    </p>
                  ))}
              </details>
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
              (student && i === 1) || (!admin && i === 5) ? null : (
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
          {tab === 5 && admin && <Accounts data={data} busy={busy} run={run} />}
          {tab !== 5 && (
            <label>
              الدورة
              <select
                disabled={!!attempt || busy}
                value={course}
                onChange={(e) => {
                  edit(undefined);
                  choose(e.target.value);
                  go(0);
                  if (!e.target.value) open(0);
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
          )}
          {!course && tab > 0 && tab < 5 && <p>اختر دورة لعرض هذا القسم.</p>}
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
              {c &&
                step === 1 &&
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
                  {units.length > 0 && (
                    <>
                      <button
                        onClick={() => edit({ key: crypto.randomUUID() })}
                      >
                        درس جديد
                      </button>
                      <label>
                        مكتبة القوالب
                        <select
                          value=""
                          onChange={(e) => {
                            const t = data.curriculum_templates.find(
                              (x) => x.id === e.target.value,
                            );
                            if (t)
                              edit({ ...t.body, key: crypto.randomUUID() });
                          }}
                        >
                          <option value="">إنشاء من قالب</option>
                          {data.curriculum_templates.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title}
                            </option>
                          ))}
                        </select>
                      </label>
                      {editing && (
                        <>
                          <button onClick={() => edit(undefined)}>
                            إغلاق المحرر
                          </button>
                          <LessonEditor
                            key={editing.id || editing.key}
                            lesson={editing}
                            units={units}
                            busy={busy}
                            submit={(v, template) =>
                              run(async () => {
                                if (template) {
                                  const { unit_id, available_at, ...body } = v;
                                  await save("curriculum_templates", {
                                    title: v.title,
                                    body,
                                  });
                                  return;
                                }
                                await save(
                                  "lessons",
                                  {
                                    ...v,
                                    sort:
                                      editing.unit_id === v.unit_id
                                        ? editing.sort
                                        : Math.max(
                                            -1,
                                            ...lessons.map((x) => x.sort),
                                          ) + 1,
                                  },
                                  editing.id,
                                );
                                edit(undefined);
                              })
                            }
                          />
                        </>
                      )}
                    </>
                  )}
                </>
              )}
              {step === 3 && groups}
              {c &&
                step === 4 &&
                form(
                  "التسعير",
                  field("price", "السعر", "number", c.price, true),
                  (v) => update(v, 5)(),
                )}
              {c && step === 5 && (
                <article>
                  <h2>
                    {c.title_ar} · {c.price}
                  </h2>
                  {c.description_ar}
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const id = await rpc("copy_curriculum", {
                          source_id: course,
                          kind: "course",
                        });
                        choose(id);
                        edit(undefined);
                        go(0);
                      })
                    }
                  >
                    نسخ الدورة ومنهجها كمسودة
                  </button>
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
                {order("units", course, units, u.id)}
                {lessons
                  .filter((l) => l.unit_id === u.id)
                  .map((l) => {
                    return (
                      <article key={l.id}>
                        {order(
                          "lessons",
                          u.id,
                          lessons.filter((x) => x.unit_id === u.id),
                          l.id,
                        )}
                        <Content lesson={l} />
                        {admin && step === 2 && (
                          <>
                            <button
                              onClick={() => {
                                edit(l);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                            >
                              تحرير الدرس
                            </button>
                            <label>
                              نقل إلى وحدة
                              <select
                                value={l.unit_id}
                                onChange={(e) => {
                                  const unit_id = e.target.value;
                                  if (
                                    window.confirm(
                                      "نقل الدرس مع الاحتفاظ بسجل الإتمام؟ سيتغير من يستطيع الوصول إليه.",
                                    )
                                  )
                                    run(() =>
                                      save(
                                        "lessons",
                                        {
                                          unit_id,
                                          sort:
                                            Math.max(
                                              -1,
                                              ...data.lessons
                                                .filter(
                                                  (x) => x.unit_id === unit_id,
                                                )
                                                .map((x) => x.sort),
                                            ) + 1,
                                        },
                                        l.id,
                                      ),
                                    );
                                }}
                              >
                                {data.units.map((x) => (
                                  <option key={x.id} value={x.id}>
                                    {
                                      data.courses.find(
                                        (y) => y.id === x.course_id,
                                      )?.title_ar
                                    }{" "}
                                    · {x.title}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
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
                                  rpc("complete_lesson", { target: l.id }),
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
              {!student &&
                form(
                  "واجب جديد",
                  <>
                    {audience}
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
                  {student && <Submission id={a.id} run={run} busy={busy} />}
                  {data.submissions
                    .filter((s) => s.assignment_id === a.id)
                    .sort((x, y) => y.created_at.localeCompare(x.created_at))
                    .map((s) => (
                      <section key={s.id}>
                        <p>
                          {name(s.student_id)} · {s.created_at}
                        </p>
                        <p dir="auto">{s.content}</p>
                        <FileAnswer submission={s} />
                        {s.status === "resubmit" && (
                          <strong>مطلوب إعادة التسليم</strong>
                        )}
                        {a.due_date &&
                          s.created_at.slice(0, 10) > a.due_date && (
                            <small> · تسليم متأخر</small>
                          )}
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
                                false,
                              )}
                              <label>
                                القرار
                                <select
                                  name="status"
                                  defaultValue={
                                    s.status === "resubmit"
                                      ? "resubmit"
                                      : "graded"
                                  }
                                >
                                  <option value="graded">اعتماد الدرجة</option>
                                  <option value="resubmit">
                                    طلب إعادة التسليم
                                  </option>
                                </select>
                              </label>
                              {field(
                                "feedback",
                                "الملاحظات",
                                "text",
                                s.feedback,
                              )}
                            </>,
                            async (v) => {
                              if (
                                v.status === "graded" &&
                                (v.grade == null || Number(v.grade) > a.points)
                              )
                                throw Error("أدخل درجة ضمن الحد المتاح.");
                              if (
                                v.status === "resubmit" &&
                                !v.feedback?.trim()
                              )
                                throw Error(
                                  "وضّح للطالب المطلوب عند إعادة التسليم.",
                                );
                              await save(
                                "submissions",
                                {
                                  ...v,
                                  grade:
                                    v.status === "resubmit" ? null : v.grade,
                                },
                                s.id,
                              );
                            },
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
                      {audience}
                      {field(
                        "opens_at",
                        "يفتح بالتوقيت المحلي",
                        "datetime-local",
                      )}
                      {field(
                        "closes_at",
                        "يغلق بالتوقيت المحلي",
                        "datetime-local",
                      )}
                      {field(
                        "pass_score",
                        "درجة النجاح من 100",
                        "number",
                        "60",
                        true,
                      )}
                      {field("title", "العنوان", "text", "", true)}
                      {field("minutes", "الدقائق", "number", "30", true)}
                      {field("attempts", "المحاولات", "number", "1", true)}
                    </>,
                    (v) =>
                      save("quizzes", {
                        ...v,
                        opens_at: v.opens_at
                          ? new Date(v.opens_at).toISOString()
                          : null,
                        closes_at: v.closes_at
                          ? new Date(v.closes_at).toISOString()
                          : null,
                        status: "draft",
                        course_id: course,
                      }),
                    "إضافة",
                  )}
                  {form(
                    "وقت إضافي قبل بدء المحاولة",
                    <>
                      {select("quiz_id", "الاختبار", list("quizzes"))}
                      {select(
                        "student_id",
                        "الطالب",
                        list("enrollments").map((e) => ({
                          id: e.student_id,
                          title: name(e.student_id),
                        })),
                      )}
                      {field(
                        "minutes",
                        "دقائق إضافية ضمن فترة الإتاحة",
                        "number",
                        "10",
                        true,
                      )}
                    </>,
                    async (v) => {
                      const { error } = await db
                        .from("exam_extensions")
                        .upsert(v);
                      if (error) throw error;
                    },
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
                    {q.title} · {q.minutes} دقيقة · النجاح {q.pass_score}%{" "}
                    {q.opens_at &&
                      " من " + new Date(q.opens_at).toLocaleString()}{" "}
                    {q.closes_at &&
                      " إلى " + new Date(q.closes_at).toLocaleString()}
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
                            onChange={() => {
                              const previous = attempt;
                              test({
                                ...attempt,
                                answers: { ...attempt.answers, [i.id]: j },
                              });
                              lock(true);
                              tell("");
                              exam(attempt.id, { [i.id]: j })
                                .then(() => tell("تم الحفظ"))
                                .catch((e) => {
                                  test(previous);
                                  tell(e.message);
                                })
                                .finally(() => lock(false));
                            }}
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
              <button onClick={() => run(async () => {}, "تم تحديث النتائج")}>
                تحديث النتائج
              </button>
              {admin &&
                form(
                  "توزيع الدرجات",
                  <>
                    {field(
                      "exam_weight",
                      "وزن الاختبارات من 100",
                      "number",
                      c.exam_weight,
                      true,
                    )}
                    {field(
                      "passing_percent",
                      "نسبة النجاح",
                      "number",
                      c.passing_percent,
                      true,
                    )}
                  </>,
                  (v) => save("courses", v, c.id),
                )}
              <Gradebook
                key={c.id}
                course={c}
                name={name}
                role={me.role}
                revision={data}
              />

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
                      disabled={busy}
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
                      <section key={x.id} className="award">
                        <h2>شهادة إتمام</h2>
                        <p>
                          تشهد Arabic Light Academy بأن{" "}
                          {x.issued_details?.student || name(e.student_id)} أتمّ
                          دورة {x.issued_details?.course || c.title_ar}
                        </p>
                        <p>
                          {x.issued_details?.program ?? c.program} ·{" "}
                          {x.issued_details?.level ?? c.level} ·{" "}
                          {new Date(x.issued_at).toLocaleDateString()}
                        </p>
                        {x.issued_details?.grade != null && (
                          <p>النتيجة {x.issued_details.grade}%</p>
                        )}
                        <b dir="ltr">{x.code}</b>
                      </section>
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

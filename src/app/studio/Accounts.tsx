"use client";
import { useState } from "react";
import Papa from "papaparse";
import { supabase as db } from "@/lib/supabase";
type Row = Record<string, any>;
type Entry = { name: string; email: string; role: "student" | "instructor" };
async function invite(entry: Entry) {
  const {
    data: { session },
  } = await db.auth.getSession();
  if (!session) throw Error("انتهت الجلسة.");
  const res = await fetch("/api/studio/invite", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + session.access_token,
    },
    body: JSON.stringify(entry),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.message);
  return result.message;
}
export default function Accounts({
  data,
  run,
  busy,
}: {
  data: Record<string, Row[]>;
  run: (fn: () => Promise<unknown>, msg?: string) => Promise<void>;
  busy: boolean;
}) {
  const [search, filter] = useState(""),
    [rows, preview] = useState<Entry[]>([]),
    [messages, report] = useState<string[]>([]),
    [kind, choose] = useState("");
  const people = data.profiles.filter(
    (p) =>
      ["student", "instructor"].includes(p.role) &&
      (!kind || p.role === kind) &&
      [p.full_name, p.email, p.specialization].some((x) =>
        x?.toLowerCase().includes(search.toLowerCase()),
      ),
  );
  async function change(id: string, values: Row) {
    const { error } = await db
      .from("profiles")
      .update(values)
      .eq("id", id)
      .in("role", ["instructor", "student"])
      .select("id")
      .single();
    if (error) throw error;
  }
  return (
    <section>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const entry = Object.fromEntries(new FormData(form)) as Entry;
          run(async () => {
            await invite(entry);
            form.reset();
          }, "أُرسلت الدعوة. يختار المستخدم كلمة مروره من الرابط.");
        }}
      >
        <h3>دعوة مستخدم</h3>
        <label>
          الاسم الكامل
          <input required name="name" maxLength={120} />
        </label>
        <label>
          البريد الإلكتروني
          <input dir="ltr" type="email" required name="email" />
        </label>
        <label>
          الدور
          <select name="role">
            <option value="student">طالب</option>
            <option value="instructor">معلم</option>
          </select>
        </label>
        <button disabled={busy}>إرسال الدعوة</button>
      </form>
      <article>
        <details>
          <summary>دعوة طلاب من ملف CSV</summary>
          <p>
            استخدم عمودَي name وemail بترميز UTF-8. راجع القائمة قبل إرسال
            البريد.
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              preview([]);
              report([]);
              if (!file) return;
              if (file.size > 102400)
                return report(["حجم الملف يتجاوز 100 كيلوبايت."]);
              const parsed = Papa.parse<{ name: string; email: string }>(
                await file.text(),
                {
                  header: true,
                  skipEmptyLines: "greedy",
                  transformHeader: (x) => x.trim().toLowerCase(),
                },
              );
              if (
                parsed.errors.length ||
                !parsed.data.length ||
                parsed.data.length > 50
              )
                return report([
                  "تحقق من تنسيق الملف وأدخل من 1 إلى 50 طالبًا لكل دفعة.",
                ]);
              const seen = new Set(
                data.profiles.map((p) => p.email?.toLowerCase()),
              );
              const valid: Entry[] = [],
                notes: string[] = [];
              parsed.data.forEach((x, i) => {
                const name = x.name?.trim(),
                  email = x.email?.trim().toLowerCase();
                if (
                  !name ||
                  name.length > 120 ||
                  !email ||
                  !/^\S+@[^\s@]+\.[^\s@]+$/.test(email)
                )
                  notes.push("سطر " + (i + 2) + " غير صالح");
                else if (seen.has(email)) notes.push(email + " · مكرر");
                else {
                  valid.push({ name, email, role: "student" });
                  seen.add(email);
                }
              });
              preview(valid);
              report(notes);
            }}
          />
          {rows.map((x) => (
            <p key={x.email}>
              {x.name} · {x.email}
            </p>
          ))}
          {!!rows.length && (
            <button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  for (const row of rows) {
                    try {
                      const message = await invite(row);
                      report((prev) => [...prev, row.email + " · " + message]);
                    } catch (e) {
                      report((prev) => [
                        ...prev,
                        row.email + " · " + (e as Error).message,
                      ]);
                    }
                  }
                  preview([]);
                }, "انتهت معالجة الدفعة. راجع نتيجة كل عنوان.")
              }
            >
              إرسال {rows.length} دعوة
            </button>
          )}
          {messages.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
        </details>
      </article>
      <h2>الطلاب والمعلمون · {people.length}</h2>
      <label>
        البحث بالاسم أو البريد أو التخصص
        <input
          type="search"
          value={search}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <label>
        تصفية الحسابات
        <select value={kind} onChange={(e) => choose(e.target.value)}>
          <option value="">الكل</option>
          <option value="student">الطلاب</option>
          <option value="instructor">المعلمون</option>
        </select>
      </label>
      {people.map((p) => {
        const teacher = p.role === "instructor";
        const groups = teacher
          ? data.course_groups.filter((g) => g.instructor_id === p.id)
          : data.course_groups.filter((g) =>
              data.group_members.some(
                (x) => x.student_id === p.id && x.group_id === g.id,
              ),
            );
        const courses = data.courses.filter((c) =>
          teacher
            ? groups.some((g) => g.course_id === c.id)
            : data.enrollments.some(
                (e) => e.course_id === c.id && e.student_id === p.id,
              ),
        );
        return (
          <article key={p.id}>
            <h3>
              {p.full_name || p.email} · {teacher ? "معلم" : "طالب"} ·{" "}
              {p.status === "active" ? "نشط" : "معلّق"}
            </h3>
            <p dir="ltr">{p.email}</p>
            <button
              disabled={busy}
              onClick={() =>
                run(() =>
                  change(p.id, {
                    status: p.status === "active" ? "disabled" : "active",
                  }),
                )
              }
            >
              {p.status === "active" ? "تعليق الحساب" : "تفعيل الحساب"}
            </button>
            <details>
              <summary>الملف الدراسي والتعديل</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const values = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  run(() => change(p.id, values));
                }}
              >
                <label>
                  الاسم
                  <input
                    required
                    maxLength={120}
                    name="full_name"
                    defaultValue={p.full_name}
                  />
                </label>
                {teacher && (
                  <label>
                    التخصص
                    <input
                      name="specialization"
                      defaultValue={p.specialization}
                    />
                  </label>
                )}
                <button disabled={busy}>حفظ التعديلات</button>
              </form>
              {courses.map((c) => (
                <section key={c.id}>
                  <h4>
                    {c.title_ar} · {c.program} · {c.level}
                  </h4>
                  {groups
                    .filter((g) => g.course_id === c.id)
                    .map((g) => (
                      <p key={g.id}>
                        {g.title} · {g.schedule} ·{" "}
                        {
                          data.profiles.find((x) => x.id === g.instructor_id)
                            ?.full_name
                        }
                      </p>
                    ))}
                  {!teacher && (
                    <p>
                      دروس مكتملة{" "}
                      {
                        data.lesson_progress.filter(
                          (x) =>
                            x.student_id === p.id &&
                            x.completed &&
                            data.lessons.some(
                              (l) =>
                                l.id === x.lesson_id &&
                                data.units.some(
                                  (u) =>
                                    u.id === l.unit_id && u.course_id === c.id,
                                ),
                            ),
                        ).length
                      }{" "}
                      · تسليمات{" "}
                      {
                        data.submissions.filter(
                          (s) =>
                            s.student_id === p.id &&
                            data.assignments.some(
                              (a) =>
                                a.course_id === c.id &&
                                a.id === s.assignment_id,
                            ),
                        ).length
                      }
                    </p>
                  )}
                </section>
              ))}
              {!courses.length && <p>لم يتم إسناد دورات بعد.</p>}
            </details>
          </article>
        );
      })}
    </section>
  );
}

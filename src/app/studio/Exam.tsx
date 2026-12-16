"use client";
import { useEffect, useRef, useState } from "react";
import { supabase as db } from "@/lib/supabase";
type Row = Record<string, any>;
const types = {
  single: "اختيار واحد",
  multiple: "إجابات متعددة",
  boolean: "صواب أو خطأ",
  short: "إجابة قصيرة",
  blank: "ملء الفراغ",
  dictation: "إملاء",
  listening: "استمع واختر",
  image: "سؤال بصورة",
  video: "سؤال بفيديو",
};
const written = (k: string) => ["short", "blank", "dictation"].includes(k);
const media = (k: string) =>
  ["dictation", "listening", "video", "image"].includes(k);

export function QuestionEditor({
  banks,
  add,
  busy,
  run,
}: {
  banks: Row[];
  add: (v: Row) => Promise<any>;
  busy: boolean;
  run: (fn: () => Promise<any>) => Promise<void>;
}) {
  const [kind, change] = useState("single");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const { correct, choices, ...data } = Object.fromEntries(
          new FormData(f),
        );
        run(async () => {
          const options = written(kind)
            ? []
            : kind === "boolean"
              ? ["صواب", "خطأ"]
              : String(choices)
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean);
          const keys = written(kind)
            ? []
            : String(correct)
                .split(/[,،]/)
                .map((x) => Number(x) - 1);
          if (
            !written(kind) &&
            (options.length < 2 ||
              keys.some((k) => !Number.isInteger(k) || !options[k]) ||
              keys.length !== new Set(keys).size ||
              (kind !== "multiple" && keys.length !== 1))
          )
            throw Error("تحقق من الخيارات وأرقام الإجابات.");
          const solution = written(kind)
            ? String(correct)
                .split("\n")
                .map((x) => x.trim())
                .filter(Boolean)
            : kind === "multiple"
              ? keys
              : null;
          if (
            written(kind) &&
            (!solution.length || solution.some((x) => String(x).length > 500))
          )
            throw Error("أدخل إجابة صحيحة حتى 500 حرف.");
          await add({
            ...data,
            options,
            solution,
            answer: keys[0] ?? 0,
            question_type: kind,
          });
          f.reset();
          change("single");
        });
      }}
    >
      <h3>سؤال {types[kind]}</h3>
      <label>
        نوع السؤال
        <select value={kind} onChange={(e) => change(e.target.value)}>
          {Object.entries(types).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        البنك
        <select required name="bank_id">
          <option value="">اختر</option>
          {banks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        المهارة
        <input name="skill" />
      </label>
      <label>
        الصعوبة
        <select name="difficulty" defaultValue="medium">
          <option value="easy">سهل</option>
          <option value="medium">متوسط</option>
          <option value="hard">صعب</option>
        </select>
      </label>
      <label className="stack">
        السؤال
        <textarea dir="auto" required name="question" />
      </label>
      {media(kind) && (
        <label>
          رابط الوسائط HTTPS
          <input name="media_url" type="url" required pattern="https://.+" />
        </label>
      )}
      {!written(kind) && kind !== "boolean" && (
        <label>
          خيار في كل سطر
          <textarea dir="auto" required name="choices" />
        </label>
      )}
      {written(kind) ? (
        <label>
          الإجابات المقبولة، واحدة في كل سطر
          <textarea dir="auto" name="correct" required />
        </label>
      ) : (
        <label>
          {kind === "multiple"
            ? "أرقام الإجابات مفصولة بفاصلة"
            : kind === "boolean"
              ? "1 للصواب و2 للخطأ"
              : "رقم الإجابة من 1"}
          <input name="correct" key={kind} defaultValue="1" required />
        </label>
      )}
      <label>
        الدرجة
        <input
          name="points"
          type="number"
          min={1}
          max={10000}
          defaultValue={10}
          required
        />
      </label>
      <label>
        تفسير الإجابة للإدارة
        <textarea name="explanation" />
      </label>
      <button disabled={busy}>إضافة</button>
    </form>
  );
}
export function Item({
  item: i,
  value,
  answer,
}: {
  item: Row;
  value?: any;
  answer?: (x: any) => void;
}) {
  const k = i.question_type || "single";
  const url = /^https:\/\//i.test(i.media_url) ? i.media_url : null;
  return (
    <fieldset disabled={!answer}>
      <legend dir="auto">
        {i.question} · {i.points} درجات
      </legend>
      {url &&
        (k === "image" ? (
          <img src={url} alt="صورة السؤال" style={{ maxWidth: "100%" }} />
        ) : k === "video" ? (
          <video controls src={url} />
        ) : (
          <audio controls src={url} />
        ))}
      {written(k) ? (
        <label>
          الإجابة
          <input
            maxLength={500}
            dir="auto"
            autoComplete="off"
            value={value || ""}
            onChange={(e) => answer?.(e.target.value)}
          />
        </label>
      ) : (
        i.options.map((o, j) => (
          <label key={j}>
            {k === "multiple" ? (
              <input
                type="checkbox"
                checked={value?.includes(j) ?? false}
                onChange={(e) =>
                  answer?.(
                    e.target.checked
                      ? [...(value || []), j]
                      : value.filter((x) => x !== j),
                  )
                }
              />
            ) : (
              <input
                type="radio"
                name={i.id}
                checked={value === j}
                onChange={() => answer?.(j)}
              />
            )}
            {o}
          </label>
        ))
      )}
    </fieldset>
  );
}
export function ExamSession({
  attempt,
  complete,
  tell,
}: {
  attempt: Row;
  complete: () => void;
  tell: (s: string) => void;
}) {
  const [answers, set] = useState<Row>(attempt.answers),
    latest = useRef(answers),
    sequence = useRef(0),
    queue = useRef(Promise.resolve()),
    timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pending, lock] = useState(false),
    finished = useRef(false),
    [retry, fail] = useState(false);
  function persist(finish: boolean) {
    clearTimeout(timer.current);
    const response = latest.current;
    const index = ++sequence.current;
    if (finish) lock(true);
    queue.current = queue.current
      .then(async () => {
        if (finished.current) return;
        const { data, error } = await db.rpc("take_exam", {
          exam: attempt.id,
          response,
          finish,
        });
        if (error) {
          if (error.message === "No available attempt") {
            finished.current = true;
            complete();
            return;
          }
          throw error;
        }
        if (!data.items) {
          finished.current = true;
          complete();
          return;
        }
        if (sequence.current === index) {
          fail(false);
          tell("تم الحفظ");
        }
      })
      .catch((e) => {
        if (index === sequence.current) {
          lock(false);
          fail(true);
          tell("تعذر حفظ الإجابة. " + e.message);
        }
      });
  }
  useEffect(() => {
    const timeout = setTimeout(
      () => persist(true),
      Math.max(
        0,
        (attempt.remaining_ms ?? Date.parse(attempt.deadline) - Date.now()) +
          500,
      ),
    );
    return () => {
      clearTimeout(timer.current);
      clearTimeout(timeout);
    };
  }, [attempt.id]);
  return (
    <article>
      ينتهي الاختبار {new Date(attempt.deadline).toLocaleString()}
      {attempt.items.map((i: Row) => (
        <Item
          key={i.id}
          item={i}
          value={answers[i.id]}
          answer={
            pending
              ? undefined
              : (value) => {
                  latest.current = { ...latest.current, [i.id]: value };
                  set(latest.current);
                  sequence.current++;
                  tell("");
                  clearTimeout(timer.current);
                  if (written(i.question_type))
                    timer.current = setTimeout(() => persist(false), 350);
                  else persist(false);
                }
          }
        />
      ))}
      {retry && (
        <button disabled={pending} onClick={() => persist(false)}>
          إعادة الحفظ
        </button>
      )}
      <button disabled={pending} onClick={() => persist(true)}>
        تسليم نهائي
      </button>
    </article>
  );
}

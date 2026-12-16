"use client";
import { useState } from "react";
const kinds = {
  text: "نص",
  image: "صورة",
  audio: "صوت",
  video: "فيديو",
  pdf: "ملف PDF",
  slides: "شرائح PDF",
  link: "مورد خارجي",
  card: "بطاقة مفردات",
  order: "ترتيب الحروف أو الكلمات",
  quiz: "سؤال تدريبي",
  reading: "قراءة وفهم",
  listen: "استمع واختر",
  writing: "تدريب كتابة",
};
type Kind = keyof typeof kinds;
type Block = { kind: Kind; text: string; extra: string; url: string };
type Lesson = Record<string, any>;
const media: Kind[] = [
  "image",
  "audio",
  "video",
  "pdf",
  "slides",
  "link",
  "listen",
];
function LinkMedia({ kind, text, url }: Block) {
  const [loop, repeat] = useState(false);
  if (!/^https:\/\//i.test(url)) return null;
  if (kind === "video" || String(kind) === "recorded")
    return <video controls preload="metadata" src={url} />;
  if (kind === "image") return <img loading="lazy" alt={text} src={url} />;
  if (kind === "audio" || kind === "listen")
    return (
      <div>
        <audio
          controls
          preload="metadata"
          src={url}
          loop={loop}
          onRateChange={(e) =>
            (e.currentTarget.dataset.speed = String(
              e.currentTarget.playbackRate,
            ))
          }
        />
        <label>
          <input
            type="checkbox"
            checked={loop}
            onChange={() => repeat(!loop)}
          />{" "}
          تكرار
        </label>
        <label>
          سرعة التشغيل
          <select
            defaultValue="1"
            onChange={(e) => {
              e.currentTarget
                .closest("div")
                .querySelector("audio").playbackRate = Number(
                e.currentTarget.value,
              );
            }}
          >
            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
    );
  return (
    <>
      {(kind === "pdf" || kind === "slides") && (
        <iframe
          title={text}
          sandbox=""
          loading="lazy"
          referrerPolicy="no-referrer"
          src={url}
        />
      )}
      <a target="_blank" rel="noopener noreferrer" href={url}>
        فتح المورد ↗
      </a>
    </>
  );
}
function Practice({ block: b }: { block: Block }) {
  const options = b.extra
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  const [selection, select] = useState<number[]>([]);
  const question = ["quiz", "listen", "reading"].includes(b.kind);
  const [indices] = useState(() => {
    const a = options.map((_, i) => i);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });
  const ordered = b.kind === "order";
  return (
    <section className="activity">
      <small>{kinds[b.kind]}</small>
      <p dir="auto">{b.text}</p>
      {media.includes(b.kind) && <LinkMedia {...b} />}
      {b.kind === "card" && (
        <details>
          <summary>عرض المعنى</summary>
          {b.extra}
        </details>
      )}
      {b.kind === "writing" && (
        <label>
          تدرّب هنا دون إرسال الإجابة
          <textarea dir="auto" />
        </label>
      )}
      {(ordered || question) && (
        <>
          {ordered && (
            <p dir="auto">{selection.map((i) => options[i]).join(" ")}</p>
          )}
          {indices.map((i) => (
            <button
              type="button"
              key={i}
              disabled={ordered && selection.includes(i)}
              onClick={() => select(ordered ? [...selection, i] : [i])}
            >
              {options[i]}
            </button>
          ))}
          <button type="button" onClick={() => select([])}>
            إعادة
          </button>
          <p aria-live="polite">
            {selection.length > 0 &&
            (question || selection.length === options.length)
              ? selection.every((x, i) => options[x] === options[i])
                ? "أحسنت ✓"
                : "حاول مرة أخرى"
              : ""}
          </p>
        </>
      )}
    </section>
  );
}
export function Content({ lesson: l }: { lesson: Lesson }) {
  return (
    <div className="lesson-body">
      <h3 dir="auto">{l.title}</h3>
      {l.duration_seconds > 0 && (
        <small>{Math.ceil(l.duration_seconds / 60)} دقيقة</small>
      )}
      {l.objectives && <p>الأهداف · {l.objectives}</p>}
      <p dir="auto">{l.content}</p>
      {l.video_url && (
        <LinkMedia kind={l.type} url={l.video_url} text={l.title} extra="" />
      )}
      {l.blocks?.map((b: Block, i: number) => (
        <Practice key={i + JSON.stringify(b)} block={b} />
      ))}
    </div>
  );
}
export function LessonEditor({
  lesson: l,
  units,
  busy,
  submit,
}: {
  lesson: Lesson;
  units: Lesson[];
  busy: boolean;
  submit: (v: Lesson, template: boolean) => Promise<void>;
}) {
  const [blocks, set] = useState<Block[]>(l.blocks || []);
  const [draft, preview] = useState<Lesson>();
  const [kind, choose] = useState<Kind>("text");
  const [drag, grab] = useState<number>();
  const move = (from: number, to: number) => {
    if (from == null || to < 0 || to >= blocks.length) return;
    const a = [...blocks];
    a.splice(to, 0, ...a.splice(from, 1));
    set(a);
  };
  return (
    <form
      className="lesson-editor"
      onInput={() => preview(undefined)}
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const v = Object.fromEntries(new FormData(f));
        const data = {
          ...v,
          blocks,
          video_url: v.video_url || null,
          duration_seconds: v.duration_seconds || null,
          available_at: v.available_at
            ? new Date(String(v.available_at)).toISOString()
            : null,
          require_previous: !!v.require_previous,
        };
        const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
          "value",
        );
        if (action === "preview") {
          preview(data);
          return;
        }
        await submit(data, action === "template");
      }}
    >
      <h3>{l.id ? "تعديل الدرس" : "إنشاء درس"}</h3>
      <label>
        الوحدة
        <select name="unit_id" required defaultValue={l.unit_id}>
          {units.map((u) => (
            <option value={u.id} key={u.id}>
              {u.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        عنوان الدرس
        <input required name="title" dir="auto" defaultValue={l.title} />
      </label>
      <label>
        نوع الدرس
        <select name="type" defaultValue={l.type || "text"}>
          {Object.entries({
            text: "نص",
            reading: "قراءة",
            mixed: "متعدد المحتوى",
            video: "فيديو",
            audio: "صوت",
            pdf: "PDF",
            slides: "شرائح PDF",
            external: "رابط",
            live: "لقاء مباشر",
            book: "كتاب",
            recorded: "لقاء مسجّل",
          }).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label>
        رابط HTTPS
        <input
          type="url"
          pattern="https://.+"
          name="video_url"
          defaultValue={l.video_url}
        />
      </label>
      <label>
        الأهداف
        <textarea dir="auto" name="objectives" defaultValue={l.objectives} />
      </label>
      <label>
        النص
        <textarea dir="auto" name="content" defaultValue={l.content} />
      </label>
      <label>
        المدة بالثواني
        <input
          type="number"
          min="0"
          name="duration_seconds"
          defaultValue={l.duration_seconds}
        />
      </label>
      <label>
        الإتاحة بالتوقيت المحلي
        <input
          type="datetime-local"
          name="available_at"
          defaultValue={
            l.available_at
              ? new Date(
                  Date.parse(l.available_at) -
                    new Date(l.available_at).getTimezoneOffset() * 60000,
                )
                  .toISOString()
                  .slice(0, 16)
              : ""
          }
        />
      </label>
      <label>
        <input
          type="checkbox"
          name="require_previous"
          defaultChecked={l.require_previous}
        />{" "}
        يتطلب إكمال الدرس السابق
      </label>
      <section className="stack">
        <h3>عناصر الدرس</h3>
        <p>هذه التدريبات للتعلّم الذاتي. استخدم الاختبارات للتقييم بالدرجات.</p>
        {blocks.map((b, i) => {
          const edit = (key: keyof Block, v: string) =>
            set(blocks.map((x, j) => (j === i ? { ...x, [key]: v } : x)));
          return (
            <fieldset
              key={i}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(drag, i);
                grab(undefined);
              }}
            >
              <legend
                draggable
                onDragStart={() => grab(i)}
                onDragEnd={() => grab(undefined)}
              >
                ⠿ {i + 1} · {kinds[b.kind]}
              </legend>
              <label>
                النص أو السؤال
                <textarea
                  required
                  value={b.text}
                  dir="auto"
                  onChange={(e) => edit("text", e.target.value)}
                />
              </label>
              {media.includes(b.kind) && (
                <label>
                  رابط HTTPS
                  <input
                    required
                    type="url"
                    pattern="https://.+"
                    value={b.url}
                    onChange={(e) => edit("url", e.target.value)}
                  />
                </label>
              )}
              {["card", "order", "quiz", "reading", "listen"].includes(
                b.kind,
              ) && (
                <label>
                  {b.kind === "card"
                    ? "المعنى"
                    : b.kind === "order"
                      ? "عنصر في كل سطر بالترتيب الصحيح"
                      : "خيار في كل سطر، الأول صحيح"}
                  <textarea
                    dir="auto"
                    required
                    value={b.extra}
                    onChange={(e) => edit("extra", e.target.value)}
                  />
                </label>
              )}
              <button type="button" onClick={() => move(i, i - 1)}>
                أعلى
              </button>
              <button type="button" onClick={() => move(i, i + 1)}>
                أسفل
              </button>
              <button type="button" onClick={() => set([...blocks, { ...b }])}>
                تكرار
              </button>
              <button
                type="button"
                onClick={() => set(blocks.filter((_, j) => j !== i))}
              >
                إزالة
              </button>
            </fieldset>
          );
        })}
        <label>
          نوع العنصر
          <select value={kind} onChange={(e) => choose(e.target.value as Kind)}>
            {Object.entries(kinds).map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() =>
            set([...blocks, { kind, text: "", url: "", extra: "" }])
          }
        >
          إضافة عنصر
        </button>
      </section>
      <button disabled={busy}>حفظ الدرس</button>
      <button disabled={busy} value="template">
        حفظ كقالب
      </button>
      <button value="preview">معاينة الدرس</button>
      {draft && (
        <div className="stack">
          <Content lesson={draft} />
        </div>
      )}
    </form>
  );
}

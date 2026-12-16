"use client";
import { useEffect, useRef, useState } from "react";
import { supabase as db } from "@/lib/supabase";
const MAX = 3 * 1024 * 1024;
const extensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/ogg": "ogg",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
};
const mime = (file: Blob) =>
  file.type
    .split(";")[0]
    .replace("audio/x-wav", "audio/wav")
    .replace("audio/x-m4a", "audio/mp4");
function encode(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(Error("تعذر قراءة الملف."));
    reader.readAsDataURL(file);
  });
}
function useUrl(blob?: Blob) {
  const [url, set] = useState("");
  useEffect(() => {
    if (!blob) {
      set("");
      return;
    }
    const temp = URL.createObjectURL(blob);
    set(temp);
    return () => URL.revokeObjectURL(temp);
  }, [blob]);
  return url;
}
export function FileAnswer({
  submission: s,
}: {
  submission: Record<string, any>;
}) {
  const [waiting, wait] = useState(false),
    [message, tell] = useState(""),
    [file, show] = useState<Blob>();
  const url = useUrl(file);
  if (!s.attachment_mime || !extensions[s.attachment_mime]) return null;
  const audio = s.attachment_mime.startsWith("audio/");
  return (
    <div className="private-answer">
      {!file && (
        <button
          disabled={waiting}
          onClick={async () => {
            wait(true);
            tell("");
            try {
              const { data, error } = await db.rpc("read_work_file", {
                target: s.id,
              });
              if (error || !data) throw Error();
              const bytes = Uint8Array.from(atob(data), (x) => x.charCodeAt(0));
              show(
                new Blob([bytes], {
                  type: audio ? s.attachment_mime : "application/octet-stream",
                }),
              );
            } catch {
              tell("تعذّر جلب المرفق. تحقق من صلاحية الوصول.");
            } finally {
              wait(false);
            }
          }}
        >
          {audio ? "استماع إلى التسجيل" : "جلب المرفق"} ·{" "}
          {Math.ceil(s.attachment_bytes / 1024)} KiB
        </button>
      )}
      {url && (
        <>
          {audio && <audio controls src={url} />}
          <a
            href={url}
            download={
              "submission-" + s.id + "." + extensions[s.attachment_mime]
            }
          >
            تنزيل المرفق
          </a>{" "}
          <button onClick={() => show(undefined)}>إغلاق</button>
        </>
      )}
      {message && <p role="alert">{message}</p>}
    </div>
  );
}
export function Submission({
  id,
  run,
  busy,
}: {
  id: string;
  run: (fn: () => Promise<unknown>) => Promise<void>;
  busy: boolean;
}) {
  const [file, attach] = useState<Blob>(),
    [recording, record] = useState(false),
    [starting, pending] = useState(false),
    [error, warn] = useState("");
  const current = useRef<MediaRecorder>(null),
    active = useRef(false),
    input = useRef<HTMLInputElement>(null);
  const url = useUrl(file);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      const r = current.current;
      if (r) {
        r.onstop = null;
        if (r.state === "recording") r.stop();
        r.stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);
  function accept(b?: Blob) {
    warn("");
    if (!b) {
      attach(undefined);
      return;
    }
    if (b.size <= 0 || b.size > MAX || !extensions[mime(b)]) {
      attach(undefined);
      warn("اختر ملفًا مدعومًا لا يتجاوز 3 MiB.");
      input.current.value = "";
      return;
    }
    attach(b);
  }
  async function start() {
    pending(true);
    warn("");
    let stream: MediaStream;
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia)
        throw Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const type = ["audio/webm", "audio/ogg", "audio/mp4"].find((x) =>
        MediaRecorder.isTypeSupported(x),
      );
      if (!type) throw Error();
      const r = new MediaRecorder(stream, {
        mimeType: type,
        audioBitsPerSecond: 64000,
      });
      const parts: Blob[] = [];
      let bytes = 0;
      current.current = r;
      r.ondataavailable = (e) => {
        bytes += e.data.size;
        parts.push(e.data);
        if (bytes > MAX && r.state === "recording") r.stop();
      };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        record(false);
        current.current = null;
        accept(new Blob(parts, { type }));
      };
      r.onerror = () => {
        stream.getTracks().forEach((t) => t.stop());
        record(false);
        warn("تعذّر إكمال التسجيل.");
      };
      r.start(1000);
      record(true);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      warn("تعذّر بدء التسجيل. تحقق من إذن الميكروفون أو أرفق ملفًا صوتيًا.");
    } finally {
      pending(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const body = String(new FormData(form).get("content") || "").trim();
        if (!body && !file) {
          warn("اكتب إجابة أو أرفق ملفًا.");
          return;
        }
        run(async () => {
          const { error } = await db.rpc("submit_work", {
            target: id,
            body,
            media_type: file ? mime(file) : null,
            encoded: file ? await encode(file) : null,
          });
          if (error)
            throw Error("تعذّر حفظ التسليم. تحقق من نوع الملف وصلاحية التسجيل.");
          form.reset();
          accept();
        });
      }}
    >
      <h3>الإجابة</h3>
      <label className="stack">
        نص الإجابة
        <textarea disabled={busy} dir="auto" name="content" maxLength={30000} />
      </label>
      <label className="stack">
        مرفق خاص واحد حتى 3 MiB · PDF أو صورة PNG/JPEG أو صوت
        <input
          ref={input}
          disabled={busy || starting || recording}
          type="file"
          accept={Object.keys(extensions).join(",")}
          onChange={(e) => accept(e.target.files?.[0])}
        />
      </label>
      {!file && (
        <button
          type="button"
          disabled={busy || starting}
          onClick={() => (recording ? current.current?.stop() : start())}
        >
          {recording
            ? "إيقاف التسجيل"
            : starting
              ? "جارٍ طلب الإذن…"
              : "تسجيل إجابة صوتية"}
        </button>
      )}
      {file && (
        <div className="stack">
          {mime(file).startsWith("audio/") && url && (
            <audio controls src={url} />
          )}{" "}
          <small>{Math.ceil(file.size / 1024)} KiB</small>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              input.current.value = "";
              accept();
            }}
          >
            إزالة المرفق
          </button>
        </div>
      )}
      {error && (
        <p className="stack" role="alert">
          {error}
        </p>
      )}
      <button disabled={recording || starting || busy}>تسليم</button>
    </form>
  );
}

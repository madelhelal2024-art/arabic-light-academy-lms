"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { LogoMark } from "@/components/ui";
import { jitsiRoom, jitsiUrl, meetingPath, sanitizeRoom } from "@/lib/meeting";

function MeetingRoom() {
  const params = useParams();
  const search = useSearchParams();
  const store = useStore();
  const room = sanitizeRoom(decodeURIComponent(String(params?.room || "class")));
  const title = search.get("title") || `غرفة اجتماع — ${room.replace(/-/g, " ")}`;
  const [copied, setCopied] = useState(false);
  const [invite, setInvite] = useState("");

  const user = store?.state?.user;
  const ready = store?.ready;
  const displayName = search.get("name") || user?.name || "ضيف";
  const backHref = user?.role ? `/dashboard/${user.role}` : "/";
  const backLabel = user?.role ? "العودة إلى لوحة التحكم" : "العودة إلى الرئيسية";

  useEffect(() => {
    setInvite(window.location.origin + meetingPath(room, search.get("title") || undefined));
  }, [room, search]);

  const src = useMemo(
    () => (ready ? jitsiUrl(room, displayName, title) : ""),
    [ready, room, displayName, title]
  );

  async function copyInvite() {
    const link = invite || window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("انسخ رابط الدعوة:", link);
    }
  }

  return (
    <div dir="rtl" style={{ display: "flex", flexDirection: "column", height: "100dvh", background: "#1d120a" }}>
      <header
        style={{
          display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
          padding: "10px 18px", color: "#fff",
          background: "linear-gradient(90deg,#3A2013,#4A2A18 55%,#5b3a29)",
          borderBottom: "3px solid #E67E22",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark size={38} light />
          <span>
            <b style={{ display: "block", fontSize: 16, lineHeight: 1.2 }}>Arabic Light Academy</b>
            <span style={{ fontSize: 12.5, opacity: 0.85 }}>غرفة الاجتماع المباشر</span>
          </span>
        </span>
        <span style={{ flex: 1, minWidth: 180 }}>
          <b style={{ display: "block", fontSize: 17 }}>{title}</b>
          <span dir="ltr" style={{ fontSize: 12.5, opacity: 0.8 }}>{jitsiRoom(room)}</span>
        </span>
        <button
          onClick={copyInvite}
          style={{
            background: "#E67E22", color: "#fff", border: 0, cursor: "pointer",
            borderRadius: 999, padding: "9px 18px", fontFamily: "inherit",
            fontWeight: 800, fontSize: 14,
          }}
        >
          {copied ? "تم نسخ الرابط ✓" : "نسخ رابط الدعوة"}
        </button>
        <Link
          href={backHref}
          style={{
            color: "#fff", border: "1.5px solid rgba(255,255,255,.55)",
            borderRadius: 999, padding: "8px 16px", fontWeight: 700, fontSize: 14,
            textDecoration: "none",
          }}
        >
          {backLabel}
        </Link>
      </header>

      {src ? (
        <iframe
          src={src}
          title={title}
          style={{ flex: 1, width: "100%", border: 0, minHeight: 0 }}
          allow="camera; microphone; display-capture; fullscreen; autoplay; clipboard-write"
          allowFullScreen
        />
      ) : (
        <div style={{ flex: 1, display: "grid", placeItems: "center", color: "#f3e7da" }}>
          جارٍ تجهيز غرفة الاجتماع…
        </div>
      )}

      <footer
        style={{
          padding: "7px 18px", fontSize: 12.5, color: "#e8d9c8",
          background: "#2a1a0f", display: "flex", gap: 16, flexWrap: "wrap",
        }}
      >
        <span>الغرفة تعمل عبر Jitsi Meet المجاني — شارك رابط الدعوة مع طلابك لينضموا مباشرة.</span>
        <span style={{ opacity: 0.75 }}>
          لاحقًا يمكن التحويل لغرف خاصة بهوية الأكاديمية عبر Daily أو LiveKit بمفتاح API.
        </span>
      </footer>
    </div>
  );
}

export default function MeetingPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>جارٍ تجهيز غرفة الاجتماع…</div>}>
      <MeetingRoom />
    </Suspense>
  );
}

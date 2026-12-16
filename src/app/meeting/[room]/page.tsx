"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { LogoMark, Icon } from "@/components/ui";
import { jitsiRoom, meetingPath, sanitizeRoom, PERMANENT_ROOM_TITLE, isPermanentRoom } from "@/lib/meeting";

declare global {
  interface Window { JitsiMeetExternalAPI?: any }
}

function MeetingRoom() {
  const params = useParams();
  const search = useSearchParams();
  const store = useStore();
  const room = sanitizeRoom(decodeURIComponent(String(params?.room || "class")));
  const isPermanent = isPermanentRoom(room);
  const title = search.get("title") || (isPermanent ? (room.startsWith("teacher-") ? "غرفة المعلم الدائمة — Arabic Light Academy" : PERMANENT_ROOM_TITLE) : `غرفة اجتماع — ${room.replace(/-/g, " ")}`);
  const [copied, setCopied] = useState(false);
  const [invite, setInvite] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [joined, setJoined] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [participants, setParticipants] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<any>(null);

  const user = store?.state?.user;
  const ready = store?.ready;
  const displayName = search.get("name") || user?.name || "ضيف";
  const backHref = user?.role ? `/dashboard/${user.role}` : "/";
  const backLabel = user?.role ? "العودة إلى لوحة التحكم" : "العودة إلى الرئيسية";
  const directUrl = `https://meet.jit.si/${jitsiRoom(room)}`;

  useEffect(() => {
    setInvite(window.location.origin + meetingPath(room, isPermanent ? undefined : search.get("title") || undefined));
  }, [room, search, isPermanent]);

  // Branded meeting embed: platform chrome + custom Arabic control bar,
  // third-party watermark/branding/toolbar hidden via config overrides.
  useEffect(() => {
    if (!ready || !containerRef.current) return;
    let disposed = false;
    let api: any = null;
    const start = () => {
      if (disposed || !containerRef.current || !window.JitsiMeetExternalAPI) return;
      containerRef.current.innerHTML = "";
      api = new window.JitsiMeetExternalAPI("meet.jit.si", {
        roomName: jitsiRoom(room),
        parentNode: containerRef.current,
        width: "100%",
        height: "100%",
        userInfo: { displayName },
        configOverwrite: {
          prejoinConfig: { enabled: false },
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          disableDeepLinking: true,
          disableInviteFunctions: true,
          doNotStoreRoom: true,
          subject: title,
          toolbarButtons: [],
          notifications: [],
          hideConferenceSubject: false,
          hideConferenceTimer: false,
        },
        interfaceConfigOverwrite: {
          APP_NAME: "Arabic Light Academy",
          NATIVE_APP_NAME: "Arabic Light Academy",
          PROVIDER_NAME: "Arabic Light Academy",
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          SHOW_BRAND_WATERMARK: false,
          SHOW_POWERED_BY: false,
          SHOW_CHROME_EXTENSION_BANNER: false,
          MOBILE_APP_PROMO: false,
          HIDE_INVITE_MORE_HEADER: true,
          DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
          TOOLBAR_BUTTONS: [],
          SETTINGS_SECTIONS: ["devices", "language"],
          DEFAULT_BACKGROUND: "#1d120a",
        },
      });
      apiRef.current = api;
      api.addEventListeners({
        videoConferenceJoined: () => { setJoined(true); setLoadFailed(false); },
        audioMuteStatusChanged: (e: any) => setMuted(!!e.muted),
        videoMuteStatusChanged: (e: any) => setCamOff(!!e.muted),
        screenSharingStatusChanged: (e: any) => setSharing(!!e.on),
        participantJoined: () => setParticipants((n) => n + 1),
        participantLeft: () => setParticipants((n) => Math.max(0, n - 1)),
        readyToClose: () => { window.location.href = backHref; },
      });
    };
    if (window.JitsiMeetExternalAPI) start();
    else {
      const script = document.createElement("script");
      script.src = "https://meet.jit.si/external_api.js";
      script.async = true;
      script.onload = start;
      script.onerror = () => setLoadFailed(true);
      document.body.appendChild(script);
    }
    const failTimer = setTimeout(() => { if (!disposed) setJoined((j) => { if (!j) setLoadFailed(true); return j; }); }, 20000);
    return () => {
      disposed = true;
      clearTimeout(failTimer);
      try { api?.dispose(); } catch {}
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, room, reloadKey]);

  function reconnect() {
    setJoined(false);
    setLoadFailed(false);
    setReloadKey((k) => k + 1);
  }
  const cmd = (name: string, ...args: any[]) => { try { apiRef.current?.executeCommand(name, ...args); } catch {} };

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

  const pill: React.CSSProperties = {
    color: "#fff", border: "1.5px solid rgba(255,255,255,.55)", background: "transparent",
    borderRadius: 999, padding: "8px 16px", fontWeight: 700, fontSize: 14,
    textDecoration: "none", cursor: "pointer", fontFamily: "inherit",
  };
  const ctrl = (active: boolean, danger = false): React.CSSProperties => ({
    display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
    background: danger ? "#c0392b" : active ? "#E67E22" : "rgba(255,255,255,.1)",
    color: "#fff", border: "1.5px solid rgba(255,255,255,.25)", cursor: "pointer",
    borderRadius: 16, padding: "9px 16px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, minWidth: 84,
  });

  return (
    <div dir="rtl" style={{ display: "flex", flexDirection: "column", height: "100dvh", background: "#1d120a" }}>
      <header style={{
        display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
        padding: "10px 18px", color: "#fff",
        background: "linear-gradient(90deg,#3A2013,#4A2A18 55%,#5b3a29)",
        borderBottom: "3px solid #E67E22",
      }}>
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark size={38} light />
          <span>
            <b style={{ display: "block", fontSize: 16, lineHeight: 1.2 }}>Arabic Light Academy</b>
            <span style={{ fontSize: 12.5, opacity: 0.85 }}>{isPermanent ? "غرفة دائمة · متاحة دائمًا 24/7" : "غرفة الاجتماع المباشر"}</span>
          </span>
        </span>
        <span style={{ flex: 1, minWidth: 180 }}>
          <b style={{ display: "block", fontSize: 17 }}>{title}</b>
          <span style={{ fontSize: 12.5, opacity: 0.8 }}>
            {joined ? `متصل الآن${participants ? ` · ${participants + 1} مشارك` : ""}` : "جارٍ الاتصال بالغرفة…"}
          </span>
        </span>
        <button onClick={copyInvite} style={{ ...pill, background: "#E67E22", border: 0, fontWeight: 800 }}>
          {copied ? "تم نسخ الرابط ✓" : "نسخ رابط الدعوة"}
        </button>
        <button onClick={reconnect} style={pill}>إعادة الاتصال</button>
        <Link href={backHref} style={pill}>{backLabel}</Link>
      </header>

      {loadFailed && !joined && (
        <div style={{ padding: "12px 18px", background: "#fff3e0", color: "#5b3a29", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <b>تعذّر تحميل الغرفة داخل الصفحة.</b>
          <a href={directUrl} target="_blank" rel="noreferrer" style={{ color: "#b85c28", fontWeight: 800 }}>افتح الغرفة مباشرة</a>
          <button onClick={reconnect} style={{ background: "#E67E22", color: "#fff", border: 0, borderRadius: 999, padding: "7px 16px", fontFamily: "inherit", fontWeight: 800, cursor: "pointer" }}>إعادة الاتصال</button>
        </div>
      )}

      <div ref={containerRef} style={{ flex: 1, width: "100%", minHeight: 0, background: "#1d120a" }}>
        {!ready && <div style={{ height: "100%", display: "grid", placeItems: "center", color: "#f3e7da" }}>جارٍ تجهيز غرفة الاجتماع…</div>}
      </div>

      <footer style={{
        padding: "10px 18px calc(10px + env(safe-area-inset-bottom))",
        background: "linear-gradient(90deg,#3A2013,#4A2A18 55%,#5b3a29)",
        borderTop: "3px solid #E67E22",
        display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center",
      }}>
        <button style={ctrl(muted)} onClick={() => cmd("toggleAudio")}>
          <Icon name="mic" size={21} />{muted ? "تشغيل الصوت" : "كتم الصوت"}
        </button>
        <button style={ctrl(camOff)} onClick={() => cmd("toggleVideo")}>
          <Icon name="video" size={21} />{camOff ? "تشغيل الكاميرا" : "إيقاف الكاميرا"}
        </button>
        <button style={ctrl(sharing)} onClick={() => cmd("toggleShareScreen")}>
          <Icon name="share" size={21} />{sharing ? "إيقاف المشاركة" : "مشاركة الشاشة"}
        </button>
        <button style={ctrl(false)} onClick={() => cmd("toggleChat")}>
          <Icon name="chat" size={21} />المحادثة
        </button>
        <button style={ctrl(false)} onClick={() => cmd("toggleParticipantsPane")}>
          <Icon name="users" size={21} />المشاركون{participants ? ` (${participants + 1})` : ""}
        </button>
        <button style={ctrl(false)} onClick={() => cmd("toggleRaiseHand")}>
          <Icon name="hand" size={21} />رفع اليد
        </button>
        <button style={ctrl(false, true)} onClick={() => cmd("hangup")}>
          <Icon name="phone" size={21} />مغادرة الغرفة
        </button>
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

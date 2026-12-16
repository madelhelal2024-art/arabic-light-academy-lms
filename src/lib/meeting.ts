// Live meeting rooms (Jitsi Meet).
// Rooms are free and work immediately with no API key. For branded/private
// rooms later, switch the embed to Daily.co or LiveKit with an API key —
// only jitsiUrl() below needs to change.
export const ROOM_PREFIX = "arabic-light-";

/** Permanent always-open academy meeting room (stable link, joinable 24/7). */
export const PERMANENT_ROOM = "arabic-light-main";
export const PERMANENT_ROOM_TITLE = "غرفة الاجتماع الدائمة — Arabic Light Academy";
export const PERMANENT_MEETING_PATH = `/meeting/${PERMANENT_ROOM}`;

/**
 * Each teacher has his/her OWN permanent always-open room, derived
 * deterministically from the teacher identity so the link never changes:
 * /meeting/teacher-<slug>. Known demo teachers get readable slugs; any
 * other teacher falls back to a stable slug from id/email/name hash.
 */
const TEACHER_SLUGS: Record<string, string> = {
  "u-inst": "mohamed-elhelal",
  "instructor@demo.local": "mohamed-elhelal",
  "أ. محمد الهلال": "mohamed-elhelal",
  i2: "sara-alahmadi",
  u4: "sara-alahmadi",
  "sara@demo.local": "sara-alahmadi",
  "د. سارة الأحمدي": "sara-alahmadi",
  i3: "omar-farouk",
  u5: "omar-farouk",
  "omar@demo.local": "omar-farouk",
  "أ. عمر فاروق": "omar-farouk",
  i4: "khadija-nour",
  "أ. خديجة نور": "khadija-nour",
};

export function teacherRoom(identity: { id?: string; email?: string; name?: string } | string): string {
  const keys =
    typeof identity === "string"
      ? [identity]
      : [identity.id, identity.email, identity.name].filter(Boolean) as string[];
  for (const k of keys) if (TEACHER_SLUGS[k]) return `teacher-${TEACHER_SLUGS[k]}`;
  const raw = keys.join("-");
  const slug = sanitizeRoom(raw);
  if (slug !== "class") return `teacher-${slug}`;
  let h = 0;
  for (let i = 0; i < raw.length; i++) h = (h * 31 + raw.charCodeAt(i)) >>> 0;
  return `teacher-${h.toString(36)}`;
}

export function teacherMeetingPath(identity: { id?: string; email?: string; name?: string } | string): string {
  return `/meeting/${teacherRoom(identity)}`;
}

export function isPermanentRoom(room: string): boolean {
  const slug = sanitizeRoom(room);
  return slug === PERMANENT_ROOM || slug.startsWith("teacher-");
}

/** Sanitize any room name/title into a safe Jitsi room slug. */
export function sanitizeRoom(raw: string): string {
  const slug = (raw || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "class";
}

/** Full Jitsi room name, always prefixed to avoid collisions on meet.jit.si. */
export function jitsiRoom(room: string): string {
  if (sanitizeRoom(room) === PERMANENT_ROOM) return `${ROOM_PREFIX}${PERMANENT_ROOM}`;
  const slug = sanitizeRoom(room.replace(/^arabic-light-/, ""));
  return ROOM_PREFIX + slug;
}

/** In-app path for a room, e.g. /meeting/tajweed-1?title=... */
export function meetingPath(room: string, title?: string): string {
  const base =
    sanitizeRoom(room) === PERMANENT_ROOM
      ? PERMANENT_MEETING_PATH
      : `/meeting/${sanitizeRoom(room.replace(/^arabic-light-/, ""))}`;
  return title ? `${base}?title=${encodeURIComponent(title)}` : base;
}

/** Generate a fresh room slug from a class title (Arabic titles get a random suffix). */
export function newRoomSlug(title: string): string {
  const base = sanitizeRoom(title);
  const suffix = Math.random().toString(36).slice(2, 8);
  return base === "class" ? `class-${suffix}` : `${base}-${suffix}`;
}

/** Jitsi embed URL with display name + subject passed via config hash. */
export function jitsiUrl(room: string, displayName?: string, title?: string): string {
  const params: string[] = ["config.prejoinConfig.enabled=false"];
  if (displayName) params.push(`userInfo.displayName=${encodeURIComponent(JSON.stringify(displayName))}`);
  if (title) params.push(`config.subject=${encodeURIComponent(JSON.stringify(title))}`);
  return `https://meet.jit.si/${jitsiRoom(room)}#${params.join("&")}`;
}

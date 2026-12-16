// Live meeting rooms (Jitsi Meet).
// Rooms are free and work immediately with no API key. For branded/private
// rooms later, switch the embed to Daily.co or LiveKit with an API key —
// only jitsiUrl() below needs to change.
export const ROOM_PREFIX = "arabic-light-";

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
  const slug = sanitizeRoom(room.replace(/^arabic-light-/, ""));
  return ROOM_PREFIX + slug;
}

/** In-app path for a room, e.g. /meeting/tajweed-1?title=... */
export function meetingPath(room: string, title?: string): string {
  const base = `/meeting/${sanitizeRoom(room.replace(/^arabic-light-/, ""))}`;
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

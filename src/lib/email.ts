// Fire-and-forget admin notification; safe in demo mode.
export function notifyAdmin(type: string, subject: string, body: string, to?: string) {
  try {
    fetch("/api/notify", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, subject, body, to }) }).catch(() => {});
  } catch {}
}
export const ADMIN_EMAIL = "arabiclightacademy@gmail.com";

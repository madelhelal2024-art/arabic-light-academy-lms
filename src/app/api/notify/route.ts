import { NextResponse } from "next/server";
// Sends admin notification emails to ADMIN_NOTIFICATION_EMAIL
// (default arabiclightacademy@gmail.com) via Resend when RESEND_API_KEY
// is set; otherwise logs and reports demo mode. Receiving at Gmail needs
// no setup; sending requires a verified domain/provider.
export async function POST(req: Request) {
  // The recipient is always the configured admin address, never one sent by the browser.
  const { type, subject, body } = await req.json().catch(() => ({}));
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "arabiclightacademy@gmail.com";
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Arabic Light Academy <onboarding@resend.dev>";
  if (!key) {
    console.log("[email demo]", { to: adminEmail, type, subject, body });
    return NextResponse.json({ ok: true, mode: "demo", to: adminEmail });
  }
  if (typeof subject !== "string" || subject.length > 200 || (body && (typeof body !== "string" || body.length > 4000))) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [adminEmail], subject: subject || `إشعار من الأكاديمية: ${type || "عام"}`, text: body || "" }),
  });
  const data = await r.json().catch(() => ({}));
  return NextResponse.json({ ok: r.ok, mode: "resend", to: adminEmail, id: data.id || null }, { status: r.ok ? 200 : 502 });
}

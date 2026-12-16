import { createClient } from "@supabase/supabase-js";
export const dynamic = "force-dynamic";
const reply = (status: number, message: string) =>
  Response.json(
    { message },
    { status, headers: { "Cache-Control": "no-store" } },
  );

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const site = process.env.STUDIO_SITE_URL;
  const token = request.headers
    .get("Authorization")
    ?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return reply(401, "سجّل الدخول مجددًا.");
  if (!url || !anon || !secret || !site)
    return reply(503, "يلزم إعداد خدمة الدعوات وعنوان المنصة على الخادم.");
  const origin = new URL(site);
  if (
    origin.protocol !== "https:" &&
    !["localhost", "127.0.0.1"].includes(origin.hostname)
  )
    return reply(503, "عنوان المنصة غير صالح.");
  if (request.headers.get("origin") !== origin.origin)
    return reply(403, "تحقق من عنوان المنصة المعتمد.");
  const auth = {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  };
  const caller = createClient(url, anon, {
    auth,
    global: { headers: { Authorization: "Bearer " + token } },
  });
  const {
    data: { user },
    error,
  } = await caller.auth.getUser(token);
  if (error || !user) return reply(401, "انتهت الجلسة.");
  const { data: profile, error: denied } = await caller
    .from("profiles")
    .select("role,status")
    .eq("id", user.id)
    .single();
  if (denied || profile?.role !== "admin" || profile.status !== "active")
    return reply(403, "هذه العملية للإدارة فقط.");
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 4096
  )
    return reply(400, "طلب غير صالح.");
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = body?.role;
  if (
    !["student", "instructor"].includes(role) ||
    !name ||
    name.length > 120 ||
    email.length > 254 ||
    !/^\S+@[^\s@]+\.[^\s@]+$/.test(email)
  )
    return reply(400, "تحقق من الاسم والبريد ونوع الحساب.");
  const existing = await caller
    .from("profiles")
    .select("id")
    .eq("email", email)
    .limit(1);
  if (existing.error) return reply(503, "تعذر التحقق من الحسابات.");
  if (existing.data.length) return reply(409, "هذا الحساب موجود بالفعل.");
  // Only Auth's invite operation uses server privileges. Profile writes retain caller RLS and audit identity.
  const service = createClient(url, secret, { auth });
  const invitation = await service.auth.admin.inviteUserByEmail(email, {
    data: { full_name: name },
    redirectTo: origin.origin + "/set-password",
  });
  const invited = invitation.data.user;
  if (
    invitation.error ||
    !invited?.invited_at ||
    invited.email?.toLowerCase() !== email
  )
    return reply(
      invitation.error?.status === 429 ? 429 : 502,
      "تعذر تأكيد الدعوة. راجع الحساب وإعداد البريد قبل إعادة المحاولة.",
    );
  const saved = await caller
    .from("profiles")
    .update({ full_name: name, role })
    .eq("id", invited.id)
    .eq("role", "student")
    .eq("status", "active")
    .select("id")
    .single();
  if (saved.error)
    return reply(
      409,
      "أُرسلت الدعوة. تعذر تثبيت الدور، راجع حساب المستخدم قبل المتابعة.",
    );
  return reply(201, "أُرسلت الدعوة.");
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import "../studio/studio.css";
export default function SetPassword() {
  const [email, show] = useState(""),
    [message, tell] = useState("جارٍ التحقق من الرابط…"),
    [busy, lock] = useState(false);
  useEffect(() => {
    let active = true;
    async function verify() {
      const result = await supabase?.auth.getUser();
      if (!active) return;
      if (!result?.data.user?.email) {
        tell("الرابط منتهي أو غير صالح. اطلب رابط استعادة جديدًا.");
        return;
      }
      show(result.data.user.email);
      tell("");
    }
    verify().catch(() => tell("تعذر التحقق من الرابط."));
    return () => {
      active = false;
    };
  }, []);
  return (
    <main dir="rtl" className="studio">
      <h1>تعيين كلمة المرور</h1>
      <p role="status">{message}</p>
      {email && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const password = String(f.get("password"));
            if (password !== f.get("repeat"))
              return tell("كلمتا المرور غير متطابقتين.");
            lock(true);
            try {
              const current = await supabase.auth.getUser();
              if (current.data.user?.email !== email)
                return tell("تغيّر الحساب. افتح الرابط من جديد.");
              const { error } = await supabase.auth.updateUser({ password });
              if (error)
                return tell(
                  "تعذر تغيير كلمة المرور. اختر كلمة قوية جديدة أو اطلب رابطًا جديدًا.",
                );
              show("");
              await supabase.auth.signOut();
              tell("تم تعيين كلمة المرور. سجّل الدخول بحسابك.");
            } catch {
              tell("تعذر إتمام العملية. تحقق من اتصالك.");
            } finally {
              lock(false);
            }
          }}
        >
          <h3 dir="ltr">{email}</h3>
          <label>
            كلمة مرور جديدة من 12 حرفًا على الأقل
            <input
              required
              minLength={12}
              maxLength={128}
              name="password"
              autoComplete="new-password"
              type="password"
            />
          </label>
          <label>
            إعادة كلمة المرور
            <input
              name="repeat"
              autoComplete="new-password"
              type="password"
              required
            />
          </label>
          <button disabled={busy}>حفظ كلمة المرور</button>
        </form>
      )}
      <Link href="/login">تسجيل الدخول</Link> ·{" "}
      <Link href="/forgot">طلب رابط استعادة</Link>
    </main>
  );
}

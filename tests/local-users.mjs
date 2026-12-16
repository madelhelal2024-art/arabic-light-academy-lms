// For a disposable local Supabase stack only. No emails are sent.
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { openSync, writeFileSync, closeSync } from "node:fs";
import { resolve } from "node:path";
const { STUDIO_TEST_ACCOUNTS: file, LOCAL_SUPABASE_SERVICE_KEY: key } =
  process.env;
if (!file || !key || resolve(file).startsWith(process.cwd() + "/"))
  throw Error(
    "Provide a new fixture path outside the repository and a local service key",
  );
const local = createClient("http://127.0.0.1:54321", key, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (url, init) => fetch(url, { ...init, redirect: "error" }) },
});
const fd = openSync(file, "wx", 0o600);
const users = [];
try {
  for (const role of [
    "admin",
    "instructor",
    "instructor",
    "student",
    "student",
  ]) {
    const full_name = "Test " + users.length;
    const email = "studio-" + randomBytes(10).toString("hex") + "@example.test";
    const password = randomBytes(32).toString("base64url");
    const { data, error } = await local.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name },
    });
    if (error) throw error;
    const id = data.user.id;
    const update = await local
      .from("profiles")
      .update({ role, full_name })
      .eq("id", id)
      .select("id")
      .single();
    if (update.error) throw update.error;
    users.push({ role, email, password, id });
  }
  writeFileSync(fd, JSON.stringify(users));
  console.log("Five local accounts ready");
} finally {
  closeSync(fd);
}

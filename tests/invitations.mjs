// Only for isolated GoTrue with a local mail sink. Do not point the app at a public backend.
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
const admin = JSON.parse(readFileSync(process.env.STUDIO_TEST_ACCOUNTS))[0];
const site = "http://127.0.0.1:3100";
const sink = "http://127.0.0.1:55436/api/v1";
async function messages() {
  const response = await fetch(sink + "/messages");
  assert.ok(response.ok);
  return (await response.json()).messages;
}
await messages();
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
async function page() {
  const p = await browser.newPage();
  p.setDefaultTimeout(15000);
  await p.route("**/*", (r) =>
    new URL(r.request().url()).hostname === "127.0.0.1"
      ? r.continue()
      : r.abort(),
  );
  return p;
}
async function login(p, account) {
  await p.goto(site + "/login");
  await p.fill("#login-email", account.email);
  await p.fill("#login-pw", account.password);
  await p.locator("form button[type=submit]").click();
  await p.waitForURL("**/dashboard/" + account.role);
}
async function linkFor(email, exclude) {
  for (let i = 0; i < 40; i++) {
    const msg = (await messages()).find(
      (x) => x.To.some((t) => t.Address === email) && x.ID !== exclude,
    );
    if (msg) {
      const data = await (await fetch(sink + "/message/" + msg.ID)).json();
      const url = new URL(
        data.HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&"),
      );
      if (url.hostname !== "127.0.0.1")
        throw Error("Expected local invitation");
      return { link: url.href, id: msg.ID };
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw Error("Expected local mail");
}
const suffix = randomBytes(6).toString("hex");
const teacher = {
  email: "invite-" + suffix + "@example.test",
  role: "instructor",
  password: randomBytes(22).toString("hex"),
};
async function setPassword(p, link) {
  await p.goto(link);
  await p.waitForURL("**/set-password*");
  await p.locator("input[name=password]").fill(teacher.password);
  await p.locator("input[name=repeat]").fill(teacher.password);
  await p.getByText("حفظ كلمة المرور", { exact: true }).click();
  await p.getByText(/تم تعيين كلمة المرور/).waitFor();
}
try {
  const p = await page();
  await login(p, admin);
  await p.getByRole("button", { name: "كل المستخدمين" }).click();
  const m = p.locator("main.studio");
  await m.locator("[name=name]").fill("QA Instructor");
  await m.locator("[name=email]").fill(teacher.email);
  await m.locator("[name=role]").selectOption(teacher.role);
  const response = p.waitForResponse((r) =>
    r.url().endsWith("/api/studio/invite"),
  );
  await m.getByText("إرسال الدعوة", { exact: true }).click();
  const result = await response;
  if (result.status() !== 201)
    throw Error(result.status() + " " + (await result.json()).message);
  const invitation = await linkFor(teacher.email);
  const teacherPage = await page();
  await setPassword(teacherPage, invitation.link);
  await login(teacherPage, teacher);
  console.log("Local email invitation and teacher activation passed");
  const card = m.locator("article").filter({ hasText: teacher.email });
  await card.getByText("تعليق الحساب").click();
  await card.getByText("تفعيل الحساب").waitFor();
  await teacherPage.goto(site + "/studio");
  await teacherPage.getByText("الحساب غير نشط").waitFor();
  await card.getByText("تفعيل الحساب").click();
  await card.getByText("تعليق الحساب").waitFor();
  await teacherPage.reload();
  await teacherPage.locator("main.studio nav").waitFor();
  console.log("Suspension and reactivation passed");
  const csv =
    'name,email\n"Test, Learner",learner-' +
    suffix +
    "@example.test\nDuplicate,learner-" +
    suffix +
    "@example.test\nBad,Bad";
  await m.getByText("دعوة طلاب من ملف CSV").click();
  await m
    .locator("input[type=file]")
    .setInputFiles({
      name: "invite.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(csv),
    });
  await m.getByText(/مكرر/).waitFor();
  await m.getByText(/غير صالح/).waitFor();
  await m.getByText("إرسال 1 دعوة").click();
  await m.getByText(/انتهت معالجة الدفعة/).waitFor();
  await linkFor("learner-" + suffix + "@example.test");
  console.log("CSV invitation validation passed");
  const recovery = await page();
  await recovery.goto(site + "/forgot");
  await recovery.fill("#forgot-email", teacher.email);
  await recovery.locator("button[type=submit]").click();
  const reset = await linkFor(teacher.email, invitation.id);
  teacher.password = randomBytes(22).toString("hex");
  await setPassword(recovery, reset.link);
  await login(recovery, teacher);
  console.log("Recovery and login passed");
} catch (e) {
  console.error(
    String(e.message)
      .replace(/https?:[^\s]+/g, "[local URL]")
      .slice(0, 300),
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}

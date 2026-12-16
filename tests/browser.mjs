import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
// Local integration only. The five accounts are disposable and supplied outside Git.
if (!process.env.STUDIO_TEST_ACCOUNTS)
  throw Error("Set STUDIO_TEST_ACCOUNTS to a private fixture path");
const users = JSON.parse(fs.readFileSync(process.env.STUDIO_TEST_ACCOUNTS));
assert.deepEqual(
  users.map((x) => x.role),
  ["admin", "instructor", "instructor", "student", "student"],
);
const browser = await chromium.launch({
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
let p, m;
const origin = "http://127.0.0.1:3100",
  title = "دورة الاختبار " + Date.now();
const click = async (t) =>
  m.getByRole("button", { name: t, exact: true }).click();
const wait = async (fn) => {
  await m.locator("[role=status]").evaluate((n) => (n.textContent = ""));
  await fn();
  await m.locator("[role=status]:not(:empty)").waitFor();
  let message = await m.locator("[role=status]").textContent();
  if (message !== "تم الحفظ" && message !== "تم التسليم") throw Error(message);
};
const action = (t) => wait(() => click(t));
const form = async (name, fields, submit) => {
  console.log("form", name);
  const f = m
    .locator("form")
    .filter({ has: p.getByRole("heading", { name, exact: true }) })
    .first();
  for (const [key, value] of Object.entries(fields)) {
    const field = f.locator("[name=" + key + "]");
    if (typeof value === "object") await field.selectOption(value);
    else await field.fill(value);
  }
  await wait(() =>
    submit
      ? f.getByRole("button", { name: submit, exact: true }).click()
      : f.locator("button").last().click(),
  );
};
async function enter(i, select = true) {
  p = await browser.newPage({
    viewport: { width: i === 3 ? 390 : 1280, height: 900 },
  });
  p.setDefaultTimeout(20000);
  await p.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (!["127.0.0.1", "localhost"].includes(url.hostname)) return r.abort();
    return r.continue();
  });
  p.on("pageerror", (e) => console.log("page error", e.message.slice(0, 100)));
  p.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname);
  });
  await p.goto(origin + "/login");
  await p.fill("#login-email", users[i].email);
  await p.fill("#login-pw", users[i].password);
  await p.locator("form button[type=submit]").click();
  await p.waitForURL("**/dashboard/" + users[i].role, { timeout: 35000 });
  await p.goto(origin + "/studio");
  m = p.locator("main.studio");
  await m.locator("nav").first().waitFor();
  if (select) {
    const selectBox = m.locator("select").first();
    const id = await selectBox
      .locator("option")
      .filter({ hasText: title })
      .getAttribute("value");
    await selectBox.selectOption(id);
  }
  console.log("signed in", i);
  return p;
}
try {
  const admin = await enter(0, false);
  await form("بيانات الدورة", { title_ar: title });
  await form("نمط التعلّم", { modality: { value: "group" } });
  await form("وحدة جديدة", { title: "وحدة تجريبية" });
  await click("درس جديد");
  await click("إضافة عنصر");
  await m.locator("fieldset textarea").fill("مَرْحَبًا");
  await form(
    "إنشاء درس",
    { title: "الحروف", content: "المحتوى الأول" },
    "حفظ الدرس",
  );
  await click("درس جديد");
  await form(
    "إنشاء درس",
    { title: "القراءة", type: { value: "reading" }, content: "المحتوى الثاني" },
    "حفظ الدرس",
  );
  await click("المجموعات");
  for (let i = 1; i <= 2; i++) {
    await form("إنشاء مجموعة", {
      title: "G" + i,
      instructor_id: { value: users[i].id },
    });
    await form("تسجيل طالب", { student_id: { value: users[i + 2].id } });
    await form("ضم طالب مسجّل", {
      group_id: { label: "G" + i },
      student_id: { value: users[i + 2].id },
    });
  }
  await click("الواجبات");
  await form("واجب جديد", { title: "كتابة", group_id: { label: "G1" } });
  await click("الاختبارات");
  await form("بنك أسئلة", { title });
  await form("سؤال اختيار واحد", {
    bank_id: { label: title },
    question: title,
    choices: "أ\nب",
  });
  await m.getByLabel("نوع السؤال").selectOption("multiple");
  await form("سؤال إجابات متعددة", {
    bank_id: { label: title },
    question: title + " متعدد",
    choices: "أ\nب\nت",
    correct: "1,3",
  });
  await m.getByLabel("نوع السؤال").selectOption("short");
  await form("سؤال إجابة قصيرة", {
    bank_id: { label: title },
    question: title + " قصير",
    correct: "عربي\nعَرَبِيّ",
  });
  await form("اختبار جديد", { title: "اختبار أول", group_id: { label: "G1" } });
  await form("ربط سؤال", {
    quiz_id: { label: "اختبار أول" },
    question_id: { label: title },
  });
  for (const suffix of [" متعدد", " قصير"])
    await form("ربط سؤال", {
      quiz_id: { label: "اختبار أول" },
      question_id: { label: title + suffix },
    });
  await action("نشر");
  await click("الدورات");
  await click("6 · المراجعة والنشر");
  await action("نشر");
  console.log("curriculum published");
  await enter(2);
  await click("المجموعات");
  assert.match(await m.innerText(), /G2/);
  assert.doesNotMatch(await m.innerText(), /G1|Test 3/);
  await click("الواجبات");
  assert.doesNotMatch(await m.innerText(), /كتابة/);
  await enter(4);
  await click("الاختبارات");
  assert.doesNotMatch(await m.innerText(), /اختبار أول/);
  await enter(3);
  assert.match(await m.innerText(), /مَرْحَبًا/);
  for (let i = 0; i < 2; i++)
    await wait(() =>
      m.getByText("إكمال الدرس", { exact: true }).first().click(),
    );
  await click("الواجبات");
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  );
  await m
    .locator("input[type=file]")
    .setInputFiles({ name: "writing.png", mimeType: "image/png", buffer: png });
  await form("الإجابة", { content: "إجابتي" });
  await m.getByRole("button", { name: /جلب المرفق/ }).click();
  const attachment = p.waitForEvent("download");
  await m.getByText("تنزيل المرفق").click();
  assert.deepEqual(fs.readFileSync(await (await attachment).path()), png);
  const student = p;
  await enter(1);
  await click("الواجبات");
  await form("التصحيح", {
    status: { value: "resubmit" },
    feedback: "سجّل صوتك",
  });
  p = student;
  await p.reload();
  m = p.locator("main.studio");
  await m.locator("nav").first().waitFor();
  const box = m.locator("select").first();
  await box.selectOption(
    await box
      .locator("option")
      .filter({ hasText: title })
      .getAttribute("value"),
  );
  await click("الواجبات");
  assert.match(await m.innerText(), /مطلوب إعادة التسليم/);
  await click("تسجيل إجابة صوتية");
  await m.getByText("إيقاف التسجيل").waitFor();
  await p.waitForTimeout(1300);
  await click("إيقاف التسجيل");
  await m.locator("form audio").waitFor();
  await action("تسليم");
  console.log("image download and voice resubmission passed");
  await click("الاختبارات");
  await click("بدء أو استئناف");
  await wait(() => m.locator("[type=radio]").first().click());
  assert.ok(await m.locator("[type=radio]").first().isChecked());
  await wait(() => m.locator("fieldset input[type=checkbox]").nth(2).click());
  await wait(() => m.locator("fieldset input[type=checkbox]").nth(0).click());
  await wait(() => m.locator("fieldset input[maxlength='500']").fill("عَرَبِيّ"));
  await p.reload();
  await m.locator("nav").first().waitFor();
  await box.selectOption(
    await box
      .locator("option")
      .filter({ hasText: title })
      .getAttribute("value"),
  );
  await click("الاختبارات");
  await click("بدء أو استئناف");
  assert.equal(
    await m.locator("fieldset input[maxlength='500']").inputValue(),
    "عَرَبِيّ",
  );
  assert.equal(await m.locator("fieldset input:checked").count(), 3);
  await action("تسليم نهائي");
  console.log("student submitted");
  await p.goto(origin + "/dashboard/student");
  await p
    .getByRole("button", { name: /Test 3/ })
    .first()
    .click();
  await p
    .getByRole("button", { name: /تسجيل الخروج/ })
    .first()
    .click();
  await p.waitForURL(origin + "/");
  await p.goto(origin + "/studio");
  await m.getByText("سجّل الدخول للوصول إلى دوراتك.").waitFor();
  assert.equal(await m.locator("nav").count(), 0);
  await enter(1);
  await click("المجموعات");
  assert.doesNotMatch(await m.innerText(), /G2|Test 4/);
  await m.getByText("Test 3", { exact: true }).click();
  await form("تسجيل الحضور", { starts_at: "2026-12-01T09:00", minutes: "45" });
  await click("الواجبات");
  await m.getByRole("button", { name: /استماع إلى التسجيل/ }).click();
  await m.locator(".private-answer audio").waitFor();
  await p.waitForFunction(
    () => document.querySelector(".private-answer audio")?.readyState >= 1,
  );
  assert.equal(await m.locator(".private-answer").count(), 2);
  await form("التصحيح", { grade: "18", feedback: "ممتاز" });
  p = admin;
  m = p.locator("main.studio");
  await click("النتائج والشهادات");
  await wait(() =>
    m
      .locator("article")
      .filter({ hasText: "Test 3" })
      .getByRole("button", { name: "اعتماد الإتمام وإصدار الشهادة" })
      .click(),
  );
  await enter(3);
  await click("النتائج والشهادات");
  await m.locator("tbody").waitFor();
  assert.match(await m.locator("tbody").innerText(), /96/);
  assert.match(await m.locator("tbody").innerText(), /45/);
  const download = p.waitForEvent("download");
  await click("تصدير CSV");
  const file = await download;
  assert.match(fs.readFileSync(await file.path(), "utf8"), /96/);
  assert.match(await m.innerText(), /ALA-/);
  assert.match(await m.innerText(), /30\s*\/\s*30/);
  await click("الواجبات");
  assert.match(await m.innerText(), /ممتاز/);
  console.log("Browser acceptance passed");
} catch (e) {
  console.error(e.message.slice(0, 500));
  process.exitCode = 1;
} finally {
  await browser.close();
}

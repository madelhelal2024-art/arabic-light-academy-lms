import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const run = async (sql) => (await db.query(sql)).rows;
const one = async (sql) => (await run(sql))[0];
const id = async (sql) => (await one(sql + " returning id")).id;
await db.exec(
  "create role authenticated; create role anon; create schema auth; create table auth.users(id uuid primary key default gen_random_uuid(),email text,raw_user_meta_data jsonb); create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid',true)::uuid $$;grant usage on schema auth to authenticated,anon;",
);
for (const path of ["schema", "migrations/202612160001_studio"])
  await db.exec(
    readFileSync("supabase/" + path + ".sql", "utf8").replace(
      "create extension if not exists pgcrypto;",
      "",
    ),
  );
const users = [];
for (const role of [
  "admin",
  "instructor",
  "instructor",
  "student",
  "student",
]) {
  const uid = await id(
    `insert into auth.users(raw_user_meta_data) values('{"role":"admin"}')`,
  );
  assert.equal(
    (await one(`select role from profiles where id='${uid}'`)).role,
    "student",
  );
  await run(`update profiles set role='${role}' where id='${uid}'`);
  users.push(uid);
}
const login = (i) =>
  db.exec(`set role authenticated; set test.uid='${users[i]}'`);
await login(0);
const c = await id(
  "insert into courses(title_ar,status) values('العربية','published')",
);
const u = await id(
  `insert into units(course_id,title) values('${c}','الحروف')`,
);
const l = await id(`insert into lessons(unit_id,title) values('${u}','ألف')`);
const task = await id(
  `insert into assignments(course_id,title) values('${c}','كتابة')`,
);
const exam = await id(
  `insert into quizzes(course_id,title) values('${c}','اختبار')`,
);
const question = await id(
  `insert into questions(quiz_id,question,options,answer) values('${exam}','A','["A","B"]',0)`,
);
for (let i = 1; i <= 2; i++) {
  const g = await id(
    `insert into course_groups(course_id,instructor_id,title) values('${c}','${users[i]}','G${i}')`,
  );
  await run(
    `insert into enrollments(course_id,student_id) values('${c}','${users[i + 2]}')`,
  );
  await run(
    `insert into group_members values('${g}','${c}','${users[i + 2]}')`,
  );
}
await login(3);
assert.equal((await run("select * from lessons")).length, 1);
await run(
  `insert into lesson_progress(student_id,lesson_id,completed) values('${users[3]}','${l}',true)`,
);
await run(
  `insert into submissions(student_id,assignment_id,content) values('${users[3]}','${task}','أ')`,
);
assert.equal((await run("select * from questions")).length, 0);
const start = await one(`select take_exam('${exam}') as test`);
assert.equal(start.test.items[0].answer, undefined);
await assert.rejects(run("select snapshot from quiz_attempts"));
await login(0);
await run("update questions set answer=1");
await login(3);
assert.equal(
  (await one(`select take_exam('${exam}','{"${question}":0}',true) as test`))
    .test.score,
  10,
);
await assert.rejects(run(`select take_exam('${exam}')`));
await login(2);
assert.equal((await run("select * from course_groups")).length, 1);
for (const table of ["submissions", "lesson_progress", "quiz_attempts"])
  assert.equal((await run("select student_id from " + table)).length, 0);
await login(1);
await run("update submissions set grade=17");
await login(3);
assert.equal((await one("select grade from submissions")).grade, "17");
await login(0);
const issue = (i) =>
  one(`select issue_certificate('${c}','${users[i]}') as code`);
await assert.rejects(issue(4));
const serial = (await issue(3)).code;
assert.equal((await issue(3)).code, serial);
await login(3);
assert.equal((await one("select code from certificates")).code, serial);
await assert.rejects(issue(3));
await db.close();
console.log("Studio integration passed");

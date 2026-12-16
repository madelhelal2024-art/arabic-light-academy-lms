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
for (const path of [
  "schema",
  "migrations/202612160001_studio",
  "migrations/202612160002_curriculum",
  "migrations/202612160003_groups",
  "migrations/202612160004_gradebook",
  "migrations/202612160005_certificate",
  "migrations/202612160006_work",
  "migrations/202612160007_exam",
])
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
await run("update courses set passing_percent=99");
await assert.rejects(issue(3));
await run("update courses set passing_percent=60");
const serial = (await issue(3)).code;
assert.equal((await issue(3)).code, serial);
await login(3);
assert.equal((await one("select code from certificates")).code, serial);
await assert.rejects(issue(3));
await login(0);
const next = await id(
  `insert into lessons(unit_id,title,sort,require_previous,blocks) values('${u}','Next',1,true,'[{"kind":"text","text":"أ"}]')`,
);
const group1 = (await one("select id from course_groups where title='G1'")).id;
const group2 = (await one("select id from course_groups where title='G2'")).id;
const restricted = await id(
  `insert into quizzes(course_id,group_id,title,opens_at) values('${c}','${group1}','Scheduled',now()+interval '1 day')`,
);
await run(`insert into exam_items values ('${restricted}','${question}')`);
await login(4);
assert.equal((await run("select * from lessons")).length, 1);
await assert.rejects(run(`select complete_lesson('${next}')`));
await assert.rejects(run(`select take_exam('${restricted}')`));
await assert.rejects(run(`select copy_curriculum('${c}','course')`));
await run(`select complete_lesson('${l}')`);
await run(`select complete_lesson('${next}')`);
assert.equal((await run("select * from lessons")).length, 2);
await login(1);
await run(
  `insert into assignments(course_id,group_id,title) values('${c}','${group1}','Private')`,
);
await assert.rejects(
  run(
    `insert into assignments(course_id,group_id,title) values('${c}','${group2}','Invalid')`,
  ),
);
await login(2);
assert.equal(
  (await run("select * from assignments where title='Private'")).length,
  0,
);
await login(3);
await assert.rejects(run(`select take_exam('${restricted}')`));
await login(0);
await run(
  `update quizzes set opens_at=now()-interval '1 minute' where id='${restricted}'`,
);
await run(
  `insert into exam_extensions values('${restricted}','${users[3]}',5)`,
);
await login(3);
const timed = await one(`select take_exam('${restricted}') as t`);
assert.ok(Date.parse(timed.t.deadline) > Date.now() + 34 * 60000);
await assert.rejects(run(`select take_exam('${restricted}','{"unknown":0}')`));
await db.exec(
  "reset role; update quiz_attempts set deadline=now()-interval '1 second' where finished_at is null",
);
await login(3);
assert.equal(
  (await one(`select take_exam('${restricted}','{"${question}":1}',true) as t`))
    .t.score,
  0,
);
await login(0);
await assert.rejects(
  run(`select reorder_curriculum('${u}','lessons',array['${l}']::uuid[])`),
);
await run(
  `select reorder_curriculum('${u}','lessons',array['${next}','${l}']::uuid[])`,
);
assert.equal(
  (await one("select id from lessons order by sort limit 1")).id,
  next,
);
const clone = (await one(`select copy_curriculum('${c}','course') as id`)).id;
assert.equal(
  (await one(`select status from courses where id='${clone}'`)).status,
  "draft",
);
assert.equal(
  (await run(`select * from enrollments where course_id='${clone}'`)).length,
  0,
);
assert.equal(
  (
    await run(
      `select * from lessons join units on units.id=lessons.unit_id where units.course_id='${clone}'`,
    )
  ).length,
  2,
);
await login(1);
await run(
  `insert into attendance_records(group_id,student_id,starts_at,status,minutes) values('${group1}','${users[3]}',now(),'present',45)`,
);
await assert.rejects(
  run(
    `insert into attendance_records(group_id,student_id,starts_at,status,minutes) values('${group2}','${users[4]}',now(),'present',45)`,
  ),
);
await login(2);
assert.equal((await run("select * from attendance_records")).length, 0);
assert.equal((await run(`select * from course_results('${c}')`)).length, 1);
await login(3);
const grades = await one(`select * from course_results('${c}')`);
assert.equal(Number(grades.minutes_present), 45);
assert.equal(Number(grades.task_avg), 85);
assert.equal(Number(grades.exam_avg), 50);
assert.equal(grades.final_percent, null);
await login(3);
const file = Buffer.from("%PDF-1.7\n").toString("base64");
const answer = await one(
  `select submit_work('${task}','Document','application/pdf','${file}') as id`,
);
const read = () => one(`select read_work_file('${answer.id}') as file`);
assert.equal((await read()).file, file);
await assert.rejects(
  run(`select submit_work('${task}',null,'image/png','${file}')`),
);
await assert.rejects(
  run(
    `select submit_work('${task}',null,'application/pdf',repeat('A',4194305))`,
  ),
);
await assert.rejects(run(`select submit_work('${task}','')`));
await assert.rejects(run("update submission_files set payload='new'"));
await login(4);
assert.equal((await read()).file, null);
await login(2);
assert.equal((await read()).file, null);
await login(1);
assert.equal((await read()).file, file);
await run(
  `update submissions set status='resubmit',feedback='again',grade=null where id='${answer.id}'`,
);
await login(0);
assert.equal((await read()).file, file);
await run(`update profiles set status='disabled' where id='${users[3]}'`);
await login(3);
assert.equal((await read()).file, null);
await assert.rejects(run(`select submit_work('${task}','no')`));
await login(0);
await run(`update profiles set status='active' where id='${users[3]}'`);
await login(3);
assert.equal((await read()).file, file);
await login(0);
const mixed = await id(
  `insert into quizzes(course_id,title,attempts) values('${c}','Mixed',3)`,
);
const many = await id(
  `insert into questions(quiz_id,question,options,answer,question_type,solution) values('${mixed}','Select two','["X","Y","Z"]',0,'multiple','[0,2]')`,
);
const dict = await id(
  `insert into questions(quiz_id,question,options,answer,question_type,solution,explanation) values('${mixed}','Listen','[]',0,'dictation','["مَرْحَبًا","مرحبا"]','secret text')`,
);
await login(3);
const startMixed = () => one(`select take_exam('${mixed}') as result`);
const respond = (data, finish = false) =>
  one(
    `select take_exam('${mixed}','${JSON.stringify(data)}',${finish}) as result`,
  );
const mixedItems = (await startMixed()).result.items;
assert.ok(!JSON.stringify(mixedItems).includes("secret text"));
assert.ok(!JSON.stringify(mixedItems).includes("مرحبا"));
await assert.rejects(respond({ [many]: [0, 0] }));
await assert.rejects(respond({ [many]: [0, 3] }));
await assert.rejects(respond({ [dict]: "x".repeat(501) }));
await respond({ [many]: [2, 0] });
await login(0);
await run(`update questions set solution='["new"]' where id='${dict}'`);
await login(3);
assert.deepEqual((await startMixed()).result.answers[many], [2, 0]);
assert.equal((await respond({ [dict]: " مَرْحَبًا " }, true)).result.score, 20);
await startMixed();
assert.equal(
  (await respond({ [dict]: "مرحبا", [many]: [2] }, true)).result.score,
  0,
);
await startMixed();
await respond({ [dict]: "new" });
await assert.rejects(run("select finish_due_attempts()"));
await db.exec(
  "reset role;update quiz_attempts set deadline=now()-interval '2 seconds' where finished_at is null",
);
assert.equal((await one("select finish_due_attempts() as n")).n, 1);
assert.equal((await one("select finish_due_attempts() as n")).n, 0);
assert.equal(
  (
    await one(
      `select score from quiz_attempts where quiz_id='${mixed}' order by finished_at desc limit 1`,
    )
  ).score,
  10,
);
await db.close();
console.log("Studio integration passed");

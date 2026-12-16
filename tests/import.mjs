import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const read = (path) => readFileSync("supabase/" + path + ".sql", "utf8");
await db.exec(`create role authenticated;create role anon;create schema auth;
create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql as $$select null::uuid$$;
create table academy_profiles(id uuid primary key,name text,email text,role text,enabled boolean);
create table academy_records(id uuid primary key,kind text,data jsonb);
insert into academy_profiles select gen_random_uuid(),r,r||'@example.test',r,true from unnest(array['admin','student','teacher']) r;
insert into auth.users select id,email,'{}' from academy_profiles;
insert into academy_records select gen_random_uuid(),'course',jsonb_build_object('title','Arabic','teacher',id) from academy_profiles where role='teacher';
insert into academy_records select gen_random_uuid(),'enrollment',jsonb_build_object('student',p.id,'course',c.id,'status','Active') from academy_profiles p cross join academy_records c where p.role='student';`);
await db.exec(
  read("schema").replace("create extension if not exists pgcrypto;", ""),
);
await db.exec(read("migrations/202612160001_studio"));
await db.exec(read("migrations/202612160002_curriculum"));
await db.exec(read("migrations/202612160003_groups"));
await db.exec(read("migrations/202612160004_gradebook"));
await db.exec(read("migrations/202612160005_certificate"));
await db.exec(read("migrations/202612160006_work"));
await db.exec(read("migrations/202612160007_exam"));
const bootstrap = read("optional/import_academy");
await db.exec(bootstrap);
await db.exec(`update enrollments set paused=true;
insert into units(course_id,title) select id,'Unit' from courses;
insert into lessons(unit_id,title) select id,'Lesson' from units;
insert into lesson_progress select student_id,l.id,true,now() from enrollments cross join lessons l;`);
await db.exec(bootstrap);
const count = async (sql) =>
  (await db.query("select count(*)::int n from " + sql)).rows[0].n;
for (const source of [
  "profiles where role='instructor'",
  "courses where status='draft'",
  "group_members",
  "enrollments where paused",
  "lesson_progress where completed",
])
  assert.equal(await count(source), 1);
assert.equal(await count("academy_records"), 2);
await db.exec("update academy_profiles set enabled=false where role='admin'");
await assert.rejects(db.exec(bootstrap), /Conflicting role/);
await db.close();
console.log("Academy staging import passed");

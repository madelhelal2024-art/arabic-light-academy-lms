begin;
create table attendance_records(
 id uuid primary key default gen_random_uuid(),
 group_id uuid not null, student_id uuid not null,
 starts_at timestamptz not null,
 minutes int not null check(minutes between 1 and 600),
 status text not null check(status in ('present','absent','excused')),
 recorded_by uuid not null default auth.uid() references profiles,
 foreign key(group_id,student_id) references group_members(group_id,student_id),
 unique(group_id,student_id,starts_at)
);
alter table attendance_records enable row level security;
revoke all on attendance_records from anon, authenticated;
grant select,insert(group_id,student_id,starts_at,minutes,status),update(group_id,student_id,starts_at,minutes,status) on attendance_records to authenticated;
create policy attendance_staff on attendance_records for all to authenticated
 using(my_role()='admin' or (my_role()='instructor' and exists(
  select from course_groups g where g.id=group_id and g.instructor_id=auth.uid()
 )))
 with check(my_role()='admin' or (my_role()='instructor' and exists(
  select from course_groups g where g.id=group_id and g.instructor_id=auth.uid()
 )));
create policy attendance_student on attendance_records for select to authenticated
 using(student_id=auth.uid() and my_role()='student' and exists(
  select from group_members m where m.group_id=attendance_records.group_id and m.student_id=auth.uid()
 ));
create trigger audit after insert or update or delete on attendance_records for each row execute function studio_audit();
alter table courses
 add column exam_weight int not null default 60 check(exam_weight between 0 and 100),
 add column passing_percent int not null default 60 check(passing_percent between 0 and 100);

-- Best graded submission and best exam percentage. Unmarked items keep results provisional.
-- All joins run with caller RLS. A teacher sees only the work within their scope.
create function course_results(target uuid) returns table(
 learner uuid, tasks bigint, marked bigint, task_avg numeric, exams bigint, finished bigint,
 exam_avg numeric, attended bigint, missed bigint, minutes_present bigint,
 final_percent numeric, passed boolean
) language sql stable security invoker set search_path='' as $$
with roster as (
 select e.student_id, c.exam_weight, c.passing_percent from public.enrollments e
 join public.courses c on c.id=e.course_id where e.course_id=target
), scores as (
 select r.*, a.*, q.*, h.* from roster r
 cross join lateral (
  select count(*) nt,count(best) ng,avg(best) ga from (
   select (select max(s.grade*100/nullif(t.points,0)) from public.submissions s
    where s.student_id=r.student_id and s.assignment_id=t.id) best
   from public.assignments t where t.course_id=target and
    (t.group_id is null or exists(select from public.group_members m where m.group_id=t.group_id and m.student_id=r.student_id))
  ) tasks
 ) a
 cross join lateral (
  select count(*) nq,count(best) nf,avg(best) gq from (
   select (select max(x.score*100.0/nullif(x.total,0)) from public.quiz_attempts x
    where x.student_id=r.student_id and x.quiz_id=t.id and x.finished_at is not null) best
   from public.quizzes t where t.course_id=target and t.status='published' and
    (t.group_id is null or exists(select from public.group_members m where m.group_id=t.group_id and m.student_id=r.student_id))
  ) exams
 ) q
 cross join lateral (
  select count(*) filter(where x.status='present') np,count(*) filter(where x.status='absent') na,
   coalesce(sum(x.minutes) filter(where x.status='present'),0) mp
  from public.attendance_records x join public.group_members m using(group_id,student_id)
  where m.course_id=target and x.student_id=r.student_id
 ) h
), totals as (
 select *, round(case when nt<>ng or nq<>nf then null when nt=0 then gq when nq=0 then ga
 else (ga*(100-exam_weight)+gq*exam_weight)/100 end,2) pct from scores
)
select student_id,nt,ng,round(ga,2),nq,nf,round(gq,2),np,na,mp,pct,pct>=passing_percent from totals
$$;
revoke execute on function course_results from public;
grant execute on function course_results to authenticated;

-- Protect legacy tables that had no RLS in the initial schema.
alter table subscriptions enable row level security;
alter table live_bookings enable row level security;
alter table site_settings enable row level security;
alter table bundles enable row level security;
create policy sub_admin on subscriptions for all using(my_role()='admin') with check(my_role()='admin');
create policy sub_owner on subscriptions for select using(student_id=auth.uid() and my_role()='student');
create policy bookings_admin on live_bookings for all using(my_role()='admin') with check(my_role()='admin');
create policy bookings_owner on live_bookings for select using(student_id=auth.uid() and my_role()='student');
create policy settings_admin on site_settings for all using(my_role()='admin') with check(my_role()='admin');
create policy bundles_admin on bundles for all using(my_role()='admin') with check(my_role()='admin');
create policy bundles_public on bundles for select using(true);
commit;

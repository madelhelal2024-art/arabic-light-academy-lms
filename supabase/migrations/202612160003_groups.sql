begin;
alter table assignments add column group_id uuid,
 add foreign key(group_id,course_id) references course_groups(id,course_id),
 add constraint assignment_group_course check(group_id is null or course_id is not null);
alter table quizzes add column group_id uuid,
 add foreign key(group_id,course_id) references course_groups(id,course_id),
 add constraint quiz_group_course check(group_id is null or course_id is not null),
 add column opens_at timestamptz, add column closes_at timestamptz,
 add constraint quiz_window check(opens_at<closes_at);
create table exam_extensions (
 quiz_id uuid references quizzes, student_id uuid references profiles,
 minutes int not null check(minutes between 1 and 360),
 primary key(quiz_id,student_id)
);
alter table exam_extensions enable row level security;
revoke all on exam_extensions from anon,authenticated;
grant select,insert,update,delete on exam_extensions to authenticated;
create policy admin_extensions on exam_extensions for all to authenticated
 using(my_role()='admin') with check(my_role()='admin');
create trigger audit after insert or update or delete on exam_extensions
 for each row execute function studio_audit();
create function group_access(c uuid,g uuid) returns boolean language sql stable
 security definer set search_path='' as $$
 select (public.studying(c) and (g is null or exists(
  select from public.group_members m where m.group_id=g and m.student_id=auth.uid() and m.course_id=c
 ))) or (public.teaching(c) and (g is null or exists(
  select from public.course_groups t where t.id=g and t.instructor_id=auth.uid() and t.course_id=c
 )))
$$;
revoke execute on function group_access from public;
grant execute on function group_access to authenticated;
alter policy task_read on assignments using(group_access(course_id,group_id));
alter policy quiz_read on quizzes using(group_access(course_id,group_id)
 and (status='published' or my_role()='instructor'));
grant insert(course_id,group_id,title,description,due_date,points) on assignments to authenticated;
create policy instructor_tasks on assignments for insert to authenticated with check(
 my_role()='instructor' and group_id is not null and group_access(course_id,group_id) and points>0
);
create index if not exists studio_tasks_course on assignments(course_id,group_id);
create index if not exists studio_quiz_course on quizzes(course_id,group_id);
create index if not exists studio_submission_user on submissions(assignment_id,student_id);
alter policy catalog on courses using(
 (status='published' and (modality is distinct from 'private' or studying(id))) or teaching(id)
);
-- Keep the public catalog separate from private course data.
revoke delete on courses,lessons,units,profiles,quizzes,assignments from authenticated;
create or replace function take_exam(exam uuid, response jsonb default null, finish boolean default false) returns jsonb language plpgsql security definer set search_path=public as $$
declare q quizzes; a quiz_attempts; items jsonb; result int; maximum int;
begin
 select * into q from quizzes where id=exam and status='published' for update;
 if q.id is null or studying(q.course_id) is not true or group_access(q.course_id,q.group_id) is not true then raise exception 'Access denied'; end if;
 select * into a from quiz_attempts where student_id=auth.uid() and quiz_id=exam and finished_at is null and deadline is not null for update;
 if a.id is null then
 if q.opens_at>clock_timestamp() or q.closes_at<=clock_timestamp() then raise exception 'الاختبار خارج فترة الإتاحة'; end if;
 if q.minutes is null or q.attempts is null or q.pass_score not between 0 and 100 then raise exception 'Invalid quiz settings'; end if;
 if response is not null or finish or (select count(*) from quiz_attempts where student_id=auth.uid() and quiz_id=exam)>=q.attempts then raise exception 'No available attempt'; end if;
 select jsonb_agg(to_jsonb(i) order by random()) into items from questions i where i.quiz_id=exam or exists(select from exam_items x where x.quiz_id=exam and x.question_id=i.id);
 if items is null then raise exception 'Empty exam'; end if;
 insert into quiz_attempts(student_id,quiz_id,snapshot,deadline) values(auth.uid(),exam,items,least(q.closes_at,clock_timestamp()+make_interval(mins=>q.minutes+coalesce((select minutes from exam_extensions where quiz_id=exam and student_id=auth.uid()),0)))) returning * into a;
 end if;
 if clock_timestamp()>=a.deadline then finish:=true;
 elsif response is not null then
 if jsonb_typeof(response)<>'object' or pg_column_size(response)>65536
 or exists(select from jsonb_each(response) x where not exists(
 select from jsonb_array_elements(a.snapshot) item where item->>'id'=x.key and jsonb_typeof(x.value)='number'
 and x.value::text ~ '^[0-9]+$' and (x.value::text)::numeric<jsonb_array_length(item->'options')
 )) then raise exception 'Invalid answer'; end if;
 a.answers:=a.answers||response;
 end if;
 if finish then
 select sum(case when a.answers->(i->>'id')=i->'answer' then (i->>'points')::int else 0 end),sum((i->>'points')::int) into result,maximum from jsonb_array_elements(a.snapshot) i;
 update quiz_attempts set score=result,total=maximum,answers=a.answers,finished_at=clock_timestamp() where id=a.id;
 return jsonb_build_object('score',result,'total',maximum);
 end if;
 update quiz_attempts set answers=a.answers where id=a.id;
 return jsonb_build_object('deadline',a.deadline,'answers',a.answers,'items',(select jsonb_agg(jsonb_build_object('id',i->'id','question',i->'question','options',i->'options','points',i->'points')) from jsonb_array_elements(a.snapshot) i));
end $$;
revoke execute on function take_exam from public;
grant execute on function take_exam to authenticated;
revoke insert,update,delete on certificates from authenticated;
create or replace function issue_certificate(c uuid,s uuid) returns text language plpgsql security definer set search_path=public as $$
declare serial text;
begin
 if my_role() is distinct from 'admin' then raise exception 'Admin required'; end if;
 perform 1 from enrollments where course_id=c and student_id=s and not paused and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()) for update;
 if not found or not exists(select from courses where id=c and status='published')
 or not exists(select from units u join lessons l on l.unit_id=u.id where u.course_id=c and l.visible)
 or exists(select from units u join lessons l on l.unit_id=u.id where u.course_id=c and l.visible and not exists(select from lesson_progress p where p.student_id=s and p.lesson_id=l.id and p.completed))
 or exists(select from assignments a where a.course_id=c and (a.group_id is null or exists(select from group_members m where m.group_id=a.group_id and m.student_id=s)) and not exists(select from submissions x where x.assignment_id=a.id and x.student_id=s and x.grade is not null))
 or exists(select from quizzes q where q.course_id=c and (q.group_id is null or exists(select from group_members m where m.group_id=q.group_id and m.student_id=s)) and q.status='published' and not exists(select from quiz_attempts a where a.student_id=s and a.quiz_id=q.id and a.finished_at is not null and a.total>0 and 100.0*a.score>=q.pass_score*a.total))
 then raise exception 'لم تستوف شروط الإتمام'; end if;
 select code into serial from certificates where student_id=s and course_id=c limit 1;
 if serial is null then
 insert into certificates(student_id,course_id,code) values(s,c,'ALA-'||gen_random_uuid()) returning code into serial;
 end if;
 return serial;
end $$;
revoke execute on function issue_certificate from public;
grant execute on function issue_certificate to authenticated;
commit;

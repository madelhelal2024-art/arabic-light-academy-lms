begin;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,full_name,email) values(new.id,new.raw_user_meta_data->>'full_name',new.email) on conflict do nothing;
 return new;
end $$;
create or replace function public.my_role() returns text language sql stable security definer set search_path='' as $$
 select role from public.profiles where id=auth.uid() and status='active'
$$;
alter table courses add column program text, add column modality text default 'self-paced', add column details jsonb default '{}';
alter table lessons add column visible boolean default true, add column available_at timestamptz;
alter table enrollments add column starts_at timestamptz, add column ends_at timestamptz, add column paused boolean default false;
create table course_groups(id uuid primary key default gen_random_uuid(),course_id uuid not null references courses,title text not null,instructor_id uuid not null references profiles,schedule text,unique(id,course_id));
create table group_members(group_id uuid,course_id uuid,student_id uuid,primary key(group_id,student_id),
 foreign key(group_id,course_id) references course_groups(id,course_id),
 foreign key(student_id,course_id) references enrollments(student_id,course_id));
alter table quizzes add column minutes int default 30 check(minutes between 1 and 600), add column attempts int default 1 check(attempts>0);
create table exam_items(quiz_id uuid references quizzes,question_id uuid references questions,primary key(quiz_id,question_id));
alter table quiz_attempts add column snapshot jsonb, add column answers jsonb default '{}', add column deadline timestamptz, add column finished_at timestamptz;
create table studio_log(id bigint generated always as identity primary key,actor uuid,action text,entity text,record_id text,created_at timestamptz default now());
create function studio_audit() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into studio_log(actor,action,entity,record_id) values(auth.uid(),tg_op,tg_table_name,coalesce(to_jsonb(new),to_jsonb(old))->>'id');
 return null;
end $$;
do $$
declare t text; p record;
begin
 foreach t in array array['profiles','courses','units','lessons','enrollments','lesson_progress','quizzes','questions','question_banks','exam_items','quiz_attempts','course_groups','group_members','assignments','submissions','certificates','studio_log'] loop
 execute format('alter table %I enable row level security',t);
 execute format('revoke all on %I from anon,authenticated',t);
 execute format('grant select on %I to authenticated',t);
 if t not in ('studio_log','quiz_attempts','lesson_progress','submissions') then
 execute format('grant insert,update,delete on %I to authenticated',t);
 execute format('create policy studio_admin on %I for all using(my_role()=''admin'') with check(my_role()=''admin'')',t);
 end if;
 if t not in ('studio_log','quiz_attempts','lesson_progress') then
 execute format('create trigger audit after insert or update or delete on %I for each row execute function studio_audit()',t);
 end if;
 end loop;
end $$;
drop policy "update own profile" on profiles;
drop policy "read profiles" on profiles;
drop policy "public read units" on units;
drop policy "public read lessons" on lessons;
drop policy "public read quizzes" on quizzes;
drop policy "staff manage questions" on questions;
drop policy "own enrollments" on enrollments;
drop policy "own progress" on lesson_progress;
drop policy "own certificates" on certificates;
drop policy "instructor manages own courses" on courses;
drop policy "public read published courses" on courses;
grant select on courses to anon;
create function studying(c uuid) returns boolean language sql stable security definer set search_path=public as $$
 select my_role()='student' and exists(select from enrollments e join courses k on k.id=e.course_id where e.student_id=auth.uid() and k.id=c and k.status='published' and not paused and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()))
$$;
create function teaching(c uuid,s uuid default null) returns boolean language sql stable security definer set search_path=public as $$
 select my_role()='instructor' and exists(select from course_groups g where g.course_id=c and g.instructor_id=auth.uid() and (s is null or exists(select from group_members m where m.group_id=g.id and m.student_id=s)))
$$;
create policy catalog on courses for select using(status='published' or teaching(id));
create policy groups_read on course_groups for select using(my_role()='instructor' and instructor_id=auth.uid());
create policy roster on group_members for select using(exists(select from course_groups g where g.id=group_id) or (student_id=auth.uid() and studying(course_id)));
create policy enrollment_read on enrollments for select using((student_id=auth.uid() and studying(course_id)) or teaching(course_id,student_id));
create policy profile_read on profiles for select using(id=auth.uid() or exists(select from group_members m where m.student_id=profiles.id and teaching(m.course_id,m.student_id)));
create policy unit_read on units for select using(studying(course_id) or teaching(course_id));
create policy lesson_read on lessons for select using(exists(select from units u where u.id=unit_id and (teaching(u.course_id) or (studying(u.course_id) and visible and (available_at is null or available_at<=now())))));
create policy quiz_read on quizzes for select using((status='published' and studying(course_id)) or teaching(course_id));
create policy task_read on assignments for select using(studying(course_id) or teaching(course_id));
create policy work_read on submissions for select using(my_role()='admin' or exists(select from assignments a where a.id=assignment_id and (teaching(a.course_id,student_id) or (student_id=auth.uid() and studying(a.course_id)))));
grant insert(assignment_id,student_id,content),update(grade,feedback,status) on submissions to authenticated;
create policy submit on submissions for insert with check(student_id=auth.uid() and exists(select from assignments a where a.id=assignment_id and studying(a.course_id)));
create policy grade on submissions for update using(my_role()='admin' or exists(select from assignments a where a.id=assignment_id and teaching(a.course_id,student_id))) with check(exists(select from assignments a where a.id=assignment_id and grade between 0 and a.points and (my_role()='admin' or teaching(a.course_id,student_id))));
grant insert(student_id,lesson_id,completed) on lesson_progress to authenticated;
create policy complete on lesson_progress for insert with check(my_role()='student' and student_id=auth.uid() and completed and exists(select from lessons l where l.id=lesson_id));
create policy progress_read on lesson_progress for select using(my_role()='admin' or (my_role()='student' and student_id=auth.uid()) or exists(select from lessons l join units u on u.id=l.unit_id where l.id=lesson_id and teaching(u.course_id,student_id)));
create policy cert_read on certificates for select using(student_id=auth.uid() and my_role()='student');
create policy audit_read on studio_log for select using(my_role()='admin');
revoke select on quiz_attempts from authenticated;
grant select(id,student_id,quiz_id,score,total,created_at,deadline,finished_at) on quiz_attempts to authenticated;
create policy result_read on quiz_attempts for select using(my_role()='admin' or (student_id=auth.uid() and my_role()='student') or exists(select from quizzes q where q.id=quiz_id and teaching(q.course_id,student_id)));
create function take_exam(exam uuid, response jsonb default null, finish boolean default false) returns jsonb language plpgsql security definer set search_path=public as $$
declare q quizzes; a quiz_attempts; items jsonb; result int; maximum int;
begin
 select * into q from quizzes where id=exam and status='published' for update;
 if q.id is null or studying(q.course_id) is not true then raise exception 'Access denied'; end if;
 select * into a from quiz_attempts where student_id=auth.uid() and quiz_id=exam and finished_at is null and deadline is not null for update;
 if a.id is null then
 if response is not null or finish or (select count(*) from quiz_attempts where student_id=auth.uid() and quiz_id=exam)>=q.attempts then raise exception 'No available attempt'; end if;
 select jsonb_agg(to_jsonb(i) order by random()) into items from questions i where i.quiz_id=exam or exists(select from exam_items x where x.quiz_id=exam and x.question_id=i.id);
 if items is null then raise exception 'Empty exam'; end if;
 insert into quiz_attempts(student_id,quiz_id,snapshot,deadline) values(auth.uid(),exam,items,clock_timestamp()+make_interval(mins=>q.minutes)) returning * into a;
 end if;
 if clock_timestamp()>=a.deadline then finish:=true;
 elsif response is not null then
 if jsonb_typeof(response)<>'object' then raise exception 'Invalid answer'; end if;
 a.answers:=a.answers||response;
 end if;
 if finish then
 select sum(case when a.answers->(i->>'id')=i->'answer' then (i->>'points')::int else 0 end),sum((i->>'points')::int) into result,maximum from jsonb_array_elements(a.snapshot) i;
 update quiz_attempts set score=result,total=maximum,answers=a.answers,finished_at=clock_timestamp() where id=a.id;
 return jsonb_build_object('score',result,'total',maximum);
 end if;
 update quiz_attempts set answers=a.answers where id=a.id;
 return jsonb_build_object('deadline',a.deadline,'answers',a.answers,'items',(select jsonb_agg(i-'answer') from jsonb_array_elements(a.snapshot) i));
end $$;
revoke execute on function take_exam from public;
grant execute on function take_exam to authenticated;
revoke insert,update,delete on certificates from authenticated;
create function issue_certificate(c uuid,s uuid) returns text language plpgsql security definer set search_path=public as $$
declare serial text;
begin
 if my_role() is distinct from 'admin' then raise exception 'Admin required'; end if;
 perform 1 from enrollments where course_id=c and student_id=s and not paused and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()) for update;
 if not found or not exists(select from courses where id=c and status='published')
 or not exists(select from units u join lessons l on l.unit_id=u.id where u.course_id=c and l.visible)
 or exists(select from units u join lessons l on l.unit_id=u.id where u.course_id=c and l.visible and not exists(select from lesson_progress p where p.student_id=s and p.lesson_id=l.id and p.completed))
 or exists(select from assignments a where a.course_id=c and not exists(select from submissions x where x.assignment_id=a.id and x.student_id=s and x.grade is not null))
 or exists(select from quizzes q where q.course_id=c and q.status='published' and not exists(select from quiz_attempts a where a.student_id=s and a.quiz_id=q.id and a.finished_at is not null and a.total>0 and 100.0*a.score>=q.pass_score*a.total))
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

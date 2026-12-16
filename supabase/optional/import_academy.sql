-- One-way bootstrap for an isolated, offline staging copy with matching Auth UUIDs.
-- Run as database owner after schema.sql and the studio migration.
begin;
lock table public.academy_profiles, public.academy_records in share mode;
do $$
begin
 if exists(select from public.academy_profiles a join public.profiles p using(id)
 where p.role<>case a.role when 'teacher' then 'instructor' else a.role end
 or (p.status='active') is distinct from a.enabled) then
 raise exception 'Conflicting role or access status. Review manually.';
 end if;
end $$;
insert into public.profiles(id,full_name,email,role,status)
select id,name,email,case role when 'teacher' then 'instructor' else role end,
 case when enabled then 'active' else 'disabled' end
from public.academy_profiles on conflict(id) do nothing;

-- Always stage unpublished. Never reopen archived courses on repeat imports.
insert into public.courses(id,title_ar,program,instructor_id,status,details)
select r.id,coalesce(nullif(r.data->>'title',''),'Untitled'),r.data->>'program',p.id,
 'draft',jsonb_build_object('source','academy_records','sourceStatus',r.data->>'status')
from public.academy_records r
left join public.profiles p on p.id::text=r.data->>'teacher' and p.role='instructor'
where r.kind='course' on conflict(id) do nothing;

insert into public.course_groups(id,course_id,title,instructor_id)
select c.id,c.id,c.title_ar,c.instructor_id from public.courses c
join public.academy_records r on r.id=c.id and r.kind='course'
where c.details->>'source'='academy_records' and c.instructor_id::text=r.data->>'teacher'
and c.status='draft'
on conflict(id) do nothing;

with imported as (
 insert into public.enrollments(id,student_id,course_id)
 select r.id,p.id,c.id from public.academy_records r
 join public.courses c on c.id::text=r.data->>'course' and c.details->>'source'='academy_records'
 join public.profiles p on p.id::text=r.data->>'student' and p.role='student'
 where r.kind='enrollment' and r.data->>'status'='Active' and c.status='draft'
 on conflict do nothing returning student_id,course_id
)
insert into public.group_members(group_id,course_id,student_id)
select g.id,e.course_id,e.student_id from imported e
join public.course_groups g on g.id=e.course_id and g.course_id=e.course_id
join public.academy_records c on c.id=e.course_id and c.kind='course' and c.data->>'teacher'=g.instructor_id::text;
commit;

begin;
-- Never fetch payloads as part of the studio list. Small answers only.
alter table public.submissions
 add column attachment_mime text,
 add column attachment_bytes integer check(attachment_bytes between 1 and 3145728);
create table public.submission_files (
 submission_id uuid primary key references public.submissions(id) on delete cascade,
 payload bytea not null check(octet_length(payload) between 1 and 3145728)
);
alter table public.submission_files enable row level security;
revoke all on public.submission_files from public,anon,authenticated;
grant select on public.submission_files to authenticated;
create policy same_as_work on public.submission_files for select to authenticated using(
 exists (select 1 from public.submissions s where s.id=submission_id)
);

-- Verify signatures before persisting bytes. Never accept a student-supplied student_id or grade.
create function public.submit_work(target uuid, body text, media_type text default null, encoded text default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare task public.assignments; raw bytea; result uuid;
begin
 select * into task from public.assignments where id=target;
 if not found or public.studying(task.course_id) is not true
    or public.group_access(task.course_id,task.group_id) is not true
 then raise exception 'Submission denied' using errcode='42501'; end if;
 if length(body)>30000 or (nullif(btrim(body),'') is null and encoded is null)
    or (encoded is null)<>(media_type is null) then raise exception 'Invalid submission'; end if;
 if encoded is not null then
  if length(encoded)>4194304 then raise exception 'Attachment too large'; end if;
  raw:=decode(encoded,'base64');
  if not (case media_type
   when 'application/pdf' then substring(raw from 1 for 5)=decode('255044462d','hex')
   when 'image/jpeg' then substring(raw from 1 for 3)=decode('ffd8ff','hex')
   when 'image/png' then substring(raw from 1 for 8)=decode('89504e470d0a1a0a','hex')
   when 'audio/webm' then substring(raw from 1 for 4)=decode('1a45dfa3','hex')
   when 'audio/ogg' then substring(raw from 1 for 4)=decode('4f676753','hex')
   when 'audio/mp4' then substring(raw from 5 for 4)=decode('66747970','hex')
   when 'audio/wav' then substring(raw from 1 for 4)=decode('52494646','hex') and substring(raw from 9 for 4)=decode('57415645','hex')
   when 'audio/mpeg' then substring(raw from 1 for 3)=decode('494433','hex') or
    (octet_length(raw)>1 and get_byte(raw,0)=255 and (get_byte(raw,1)&224)=224)
   else false end) then raise exception 'Unsupported attachment'; end if;
 end if;
 insert into public.submissions(assignment_id, student_id, content, attachment_mime, attachment_bytes)
 values(target, auth.uid(), nullif(btrim(body),''),media_type,octet_length(raw)) returning id into result;
 if raw is not null then
  insert into public.submission_files(submission_id,payload) values(result,raw);
 end if;
 return result;
end $$;
revoke execute on function public.submit_work from public,anon;
grant execute on function public.submit_work to authenticated;
create function public.read_work_file(target uuid) returns text
 language sql stable security invoker set search_path='' as $$
 select encode(payload,'base64') from public.submission_files where submission_id=target
$$;
revoke execute on function public.read_work_file from public,anon;
grant execute on function public.read_work_file to authenticated;
-- Legacy text submissions still use the original insert policy.
alter policy submit on public.submissions with check(student_id=auth.uid()
 and nullif(btrim(content),'') is not null and length(content)<=30000
 and exists(select from public.assignments a where a.id=assignment_id and public.studying(a.course_id)));
alter policy grade on public.submissions with check(
 exists(select from public.assignments a where a.id=assignment_id
 and ((status='resubmit' and grade is null and nullif(btrim(feedback),'') is not null)
 or (status in ('pending','graded') and grade between 0 and a.points))
 and (public.my_role()='admin' or public.teaching(a.course_id,student_id))));
create index if not exists studio_work_history on public.submissions(student_id,assignment_id,created_at desc);
commit;

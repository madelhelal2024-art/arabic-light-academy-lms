begin;
alter table public.questions
 add column question_type text not null default 'single' check(question_type in ('single','multiple','boolean','short','blank','dictation','listening','image','video')),
 add column solution jsonb,
 add column media_url text,
 add column skill text,
 add column explanation text;
-- The original answer column remains the index for all single-choice formats.
-- Answer validation uses only the server snapshot, never the live question bank.
create function public.valid_response(item jsonb, reply jsonb) returns boolean
 language plpgsql immutable set search_path='' as $$
declare k text:=coalesce(item->>'question_type','single'); n int:=jsonb_array_length(item->'options');
begin
 if k in ('short','blank','dictation') then
  return jsonb_typeof(reply)='string' and length(reply#>>'{}')<=500;
 elsif k='multiple' then
  if jsonb_typeof(reply)<>'array' then return false; end if;
  return jsonb_array_length(reply)<=n
   and (select count(distinct v) from jsonb_array_elements(reply) v)=jsonb_array_length(reply)
   and not exists(select from jsonb_array_elements(reply) v where
    case when jsonb_typeof(v)='number' and v::text ~ '^[0-9]+$' then v::text::numeric>=n else true end);
 end if;
 return case when jsonb_typeof(reply)='number' and reply::text ~ '^[0-9]+$'
  then reply::text::numeric<n else false end;
end $$;
create function public.exam_points(items jsonb, responses jsonb)
returns table(earned integer, possible integer)
language sql immutable set search_path='' as $$
 with entries as (
  select i, responses->(i->>'id') as a from jsonb_array_elements(items) i
 )
 select sum(case when
  case
   when a is null then false
   when i->>'question_type'='multiple' then jsonb_array_length(a)>0 and a @> (i->'solution') and (i->'solution') @> a
   when i->>'question_type' in ('short','blank','dictation') then
      btrim(a#>>'{}')<>'' and exists(select from jsonb_array_elements_text(i->'solution') t where btrim(t)=btrim(a#>>'{}'))
   else a=i->'answer' end
 then (i->>'points')::int else 0 end)::int,sum((i->>'points')::int)::int from entries
$$;
revoke execute on function public.valid_response,public.exam_points from public,anon,authenticated;
-- Run as owner from a trusted scheduler. No network-facing endpoint can invoke it.
create function public.finish_due_attempts() returns int language plpgsql security invoker set search_path='' as $$
declare a record; n int:=0;
begin
 for a in select id,snapshot,answers from public.quiz_attempts
  where finished_at is null and deadline<=clock_timestamp() and snapshot is not null
  order by deadline limit 200 for update skip locked
 loop
  update public.quiz_attempts set score=p.earned,total=p.possible,finished_at=clock_timestamp()
  from public.exam_points(a.snapshot,a.answers) p where id=a.id;
  n:=n+1;
 end loop;
 return n;
end $$;
revoke execute on function public.finish_due_attempts from public,anon,authenticated;
create index if not exists pending_deadlines on public.quiz_attempts(deadline) where finished_at is null;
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
 if exists(select from jsonb_array_elements(items) i where
  coalesce((i->>'points')::int,0)<=0 or case
  when i->>'question_type'='multiple' then
   not public.valid_response(i,i->'solution') or i->'solution'='[]'::jsonb
  when i->>'question_type' in ('short','blank','dictation') then
   case when jsonb_typeof(i->'solution')='array' then not exists(
    select from jsonb_array_elements(i->'solution') v where jsonb_typeof(v)='string' and length(btrim(v#>>'{}')) between 1 and 500)
    else true end
  else not public.valid_response(i,i->'answer') end)
 then raise exception 'Invalid scoring key'; end if;
 insert into quiz_attempts(student_id,quiz_id,snapshot,deadline) values(auth.uid(),exam,items,least(q.closes_at,clock_timestamp()+make_interval(mins=>q.minutes+coalesce((select minutes from exam_extensions where quiz_id=exam and student_id=auth.uid()),0)))) returning * into a;
 end if;
 if clock_timestamp()>=a.deadline then finish:=true;
 elsif response is not null then
 if jsonb_typeof(response)<>'object' or octet_length(response::text)>1048576
 or exists(select from jsonb_each(response) x where not exists(
 select from jsonb_array_elements(a.snapshot) item where item->>'id'=x.key and public.valid_response(item,x.value)
 )) then raise exception 'Invalid answer'; end if;
 a.answers:=a.answers||response;
 end if;
 if finish then
 select earned,possible into result,maximum from public.exam_points(a.snapshot,a.answers);
 update quiz_attempts set score=result,total=maximum,answers=a.answers,finished_at=clock_timestamp() where id=a.id;
 return jsonb_build_object('score',result,'total',maximum);
 end if;
 update quiz_attempts set answers=a.answers where id=a.id;
 return jsonb_build_object('deadline',a.deadline,'remaining_ms',greatest(0,extract(epoch from (a.deadline-clock_timestamp()))*1000),'answers',a.answers,'items',(select jsonb_agg(jsonb_build_object('id',i->'id','question',i->'question','options',i->'options','points',i->'points','question_type',i->'question_type','media_url',i->'media_url')) from jsonb_array_elements(a.snapshot) i));
end $$;
revoke execute on function take_exam from public;
grant execute on function take_exam to authenticated;
commit;

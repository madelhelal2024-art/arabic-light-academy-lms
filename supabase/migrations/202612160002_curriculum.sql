begin;
alter table lessons
 add column blocks jsonb not null default '[]' check (jsonb_typeof(blocks)='array'),
 add column objectives text,
 add column require_previous boolean not null default false;
create table curriculum_templates(
 id uuid primary key default gen_random_uuid(), title text not null,
 body jsonb not null, created_at timestamptz not null default now()
);
alter table curriculum_templates enable row level security;
revoke all on curriculum_templates from anon,authenticated;
grant select,insert,update,delete on curriculum_templates to authenticated;
create policy templates_admin on curriculum_templates for all to authenticated
 using(my_role()='admin') with check(my_role()='admin');
create trigger audit after insert or update or delete on curriculum_templates
 for each row execute function studio_audit();

-- Never expose future lessons or lesson content via the progress endpoint.
create function can_open_lesson(target uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(
  select from public.lessons l join public.units u on u.id=l.unit_id
  where l.id=target and public.studying(u.course_id) and l.visible
    and (l.available_at is null or l.available_at<=now())
    and (not l.require_previous or not exists(
     select from (
       select z.id from public.lessons z join public.units v on v.id=z.unit_id
       where v.course_id=u.course_id and z.visible
       and (coalesce(v.sort,0),v.id,coalesce(z.sort,0),z.id) <
           (coalesce(u.sort,0),u.id,coalesce(l.sort,0),l.id)
       order by coalesce(v.sort,0) desc,v.id desc,coalesce(z.sort,0) desc,z.id desc limit 1
     ) prev where not exists(
      select from public.lesson_progress p where p.student_id=auth.uid()
       and p.lesson_id=prev.id and p.completed
     )
    ))
 )
$$;
revoke execute on function can_open_lesson from public;
grant execute on function can_open_lesson to authenticated;
alter policy lesson_read on lessons using(
 can_open_lesson(id) or exists(select from units u where u.id=unit_id and teaching(u.course_id))
);
-- Allow completing a legacy progress row that is still false.
create function complete_lesson(target uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if public.can_open_lesson(target) is not true then raise exception 'Lesson unavailable'; end if;
 insert into public.lesson_progress(student_id,lesson_id,completed,updated_at)
 values(auth.uid(),target,true,now())
 on conflict(student_id,lesson_id) do update set completed=true,updated_at=now()
 where lesson_progress.completed is not true;
end $$;
revoke execute on function complete_lesson from public;
grant execute on function complete_lesson to authenticated;

-- Reject stale or partial sequences. Moving across units is an explicit admin action.
create function reorder_curriculum(parent uuid,kind text,ids uuid[]) returns void
 language plpgsql security invoker set search_path=public as $$
declare existing uuid[];
begin
 if my_role() is distinct from 'admin' then raise exception 'Admin required'; end if;
 if kind='units' then
  perform 1 from courses where id=parent for update;
  select array_agg(id order by id) into existing from units where course_id=parent;
 elsif kind='lessons' then
  perform 1 from units where id=parent for update;
  select array_agg(id order by id) into existing from lessons where unit_id=parent;
 else raise exception 'Invalid collection'; end if;
 if existing is null or existing is distinct from array(select x from unnest(ids) x order by x)
 then raise exception 'Reload curriculum before ordering'; end if;
 if kind='units' then
  update units set sort=array_position(ids,id)-1 where course_id=parent;
 else
  update lessons set sort=array_position(ids,id)-1 where unit_id=parent;
 end if;
end $$;
revoke execute on function reorder_curriculum from public;
grant execute on function reorder_curriculum to authenticated;

-- Duplicate curriculum only, without enrollment, student work or published access.
create function copy_curriculum(source_id uuid,kind text) returns uuid
 language plpgsql security invoker set search_path=public as $$
declare c courses; u units; l lessons; target uuid; result uuid; dest uuid;
begin
 if my_role() is distinct from 'admin' then raise exception 'Admin required'; end if;
 if kind='course' then
  select * into strict c from courses where id=source_id;
  c.id:=gen_random_uuid(); c.title_ar:=c.title_ar||' (نسخة)'; c.status:='draft';
  c.created_at:=now(); c.featured:=false; c.instructor_id:=null;
  c.details:=coalesce(c.details,'{}')-'source'-'sourceStatus';
  insert into courses select c.*;
  target:=c.id; result:=target;
 elsif kind not in ('unit','lesson') then raise exception 'Invalid kind'; end if;
 for u in select * from units where
  (kind='unit' and id=source_id) or (kind='course' and course_id=source_id)
  or (kind='lesson' and id=(select unit_id from lessons where id=source_id))
 loop
  dest:=u.id;
  if kind<>'lesson' then
   dest:=gen_random_uuid();
   insert into units(id,course_id,title,sort) values(dest,coalesce(target,u.course_id),
    u.title||case when kind='unit' then ' (نسخة)' else '' end,
    case when kind='unit' then (select coalesce(max(sort),0)+1 from units where course_id=u.course_id) else u.sort end);
   if kind='unit' then result:=dest; end if;
  end if;
  for l in select * from lessons where unit_id=u.id and (kind<>'lesson' or id=source_id)
  loop
   l.id:=gen_random_uuid(); l.unit_id:=dest;
   if kind<>'course' then l.visible:=false; end if;
   if kind='lesson' then
    result:=l.id; l.title:=l.title||' (نسخة)';
    select coalesce(max(sort),0)+1 into l.sort from lessons where unit_id=dest;
   end if;
   insert into lessons select l.*;
  end loop;
 end loop;
 if result is null then raise exception 'Missing source'; end if;
 return result;
end $$;
revoke execute on function copy_curriculum from public;
grant execute on function copy_curriculum to authenticated;
create index if not exists studio_unit_order on units(course_id,sort,id);
create index if not exists studio_lesson_order on lessons(unit_id,sort,id);
create index if not exists studio_group_teacher on course_groups(instructor_id,course_id);
create index if not exists studio_attempts on quiz_attempts(student_id,quiz_id);
commit;

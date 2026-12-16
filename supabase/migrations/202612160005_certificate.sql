begin;
-- Store immutable display fields at issue time. Leave existing certificates untouched.
alter table certificates add column issued_details jsonb;
create function snapshot_certificate() returns trigger language plpgsql security definer set search_path='' as $$
declare result record;
begin
 select * into result from public.course_results(new.course_id) where learner=new.student_id;
 if not found or (result.tasks+result.exams>0 and result.passed is not true) then
  raise exception 'لم تتحقق نسبة النجاح النهائية';
 end if;
 select jsonb_build_object('student',p.full_name,'course',c.title_ar,'program',c.program,'level',c.level,
 'grade',result.final_percent,'threshold',c.passing_percent) into new.issued_details
 from public.courses c,public.profiles p where c.id=new.course_id and p.id=new.student_id;
 return new;
end $$;
revoke execute on function snapshot_certificate from public;
create trigger certificate_display before insert on certificates for each row execute function snapshot_certificate();
commit;

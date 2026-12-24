-- Limits on what a signed-in student can save, so a hostile or broken client can't flood the
-- database or store records shaped to harm someone else's page. Staff are not limited.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.write_use (
  user_id uuid primary key references auth.users (id) on delete cascade,
  minute timestamptz not null, in_minute int not null,
  day date not null, in_day int not null, bytes_day bigint not null
);
revoke all on private.write_use from public, anon, authenticated;
alter table private.write_use enable row level security;

create function public.docs_guard() returns trigger language plpgsql security definer set search_path = '' as $$
  declare u uuid := auth.uid(); m text; size int; w private.write_use; n bigint; total bigint; t jsonb; begin
    if u is null or exists (select 1 from public.staff where user_id = u) then return null; end if;
    m := u::text;
    -- only the places the app itself uses, with plain ids
    if new.path not in ('students/' || m, 'qa/' || m)
      and new.path !~ ('^students/' || m || '/(attempts|sessions|subs)/[A-Za-z0-9_-]{1,80}$')
      and new.path !~ ('^data/users/' || m || '/[A-Za-z0-9_-]{1,80}$') then
      raise exception 'This can''t be saved here.' using errcode = '42501'; end if;
    size := octet_length(new.data::text);
    if size > 150000 then raise exception 'That''s too large to save.' using errcode = '22023'; end if;

    if new.path = 'students/' || m and (jsonb_typeof(new.data->'name') is distinct from 'string' or length(new.data->>'name') not between 1 and 60) then
      raise exception 'Enter a name of up to 60 characters.' using errcode = '22023'; end if;
    if new.path = 'qa/' || m then
      if jsonb_typeof(new.data->'threads') is distinct from 'array' or jsonb_typeof(new.data->'name') is distinct from 'string' or length(new.data->>'name') > 60 then
        raise exception 'That question can''t be saved.' using errcode = '22023'; end if;
      if jsonb_array_length(new.data->'threads') > 50 then raise exception 'You have 50 questions posted. Delete an old one first.' using errcode = '22023'; end if;
      for t in select value from jsonb_array_elements(new.data->'threads') loop
        if jsonb_typeof(t) is distinct from 'object' or jsonb_typeof(t->'text') is distinct from 'string' or length(t->>'text') not between 1 and 1500
          or jsonb_typeof(t->'at') is distinct from 'number' or coalesce(t->>'id', '') !~ '^[A-Za-z0-9_-]{1,40}$' or coalesce(t->>'course', '') !~ '^[A-Za-z0-9_-]{0,80}$' then
          raise exception 'That question can''t be saved.' using errcode = '22023'; end if;
      end loop;
    end if;
    if new.parent = 'students/' || m || '/attempts' then
      if jsonb_typeof(new.data->'qs') is distinct from 'array' or jsonb_typeof(new.data->'ans') is distinct from 'object' or jsonb_array_length(new.data->'qs') > 300 then
        raise exception 'That quiz can''t be saved.' using errcode = '22023'; end if;
      for t in select value from jsonb_array_elements(new.data->'qs') loop
        if jsonb_typeof(t) is distinct from 'object' or coalesce(t->>'q', '') !~ '^[A-Za-z0-9_-]{1,80}$' then
          raise exception 'That quiz can''t be saved.' using errcode = '22023'; end if;
      end loop;
    end if;

    -- how fast
    insert into private.write_use as x values (u, date_trunc('minute', now()), 1, current_date, 1, size)
      on conflict (user_id) do update set
        in_minute = case when x.minute = excluded.minute then x.in_minute + 1 else 1 end, minute = excluded.minute,
        in_day = case when x.day = excluded.day then x.in_day + 1 else 1 end,
        bytes_day = case when x.day = excluded.day then x.bytes_day + size else size end, day = excluded.day
      returning * into w;
    if w.in_minute > 120 or w.in_day > 5000 or w.bytes_day > 50000000 then
      raise exception 'Too many changes at once. Wait a moment and try again.' using errcode = '54000'; end if;
    -- how much
    if tg_op = 'INSERT' then
      select count(*), coalesce(sum(pg_column_size(data)), 0) into n, total from public.docs
        where parent in ('students/' || m || '/attempts', 'students/' || m || '/sessions', 'students/' || m || '/subs', 'data/users/' || m);
      if n > 5000 or total > 25000000 then raise exception 'Your saved work is full. Delete something first.' using errcode = '54000'; end if;
    end if;
    return null; end $$;
revoke execute on function public.docs_guard() from public, anon, authenticated;
create trigger docs_guard after insert or update on public.docs for each row execute function public.docs_guard();

-- Deleting an account removes answers to that person's questions, but never answers that belong to someone else's.
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
  declare u uuid := auth.uid(); begin
    if u is null then raise exception 'Log in first.'; end if;
    if public.is_owner() then raise exception 'Owner accounts can''t be deleted here, because the site would lose its admin.'; end if;
    with th as (select q.path p, t->>'id' id from public.docs q, jsonb_array_elements(case when jsonb_typeof(q.data->'threads') = 'array' then q.data->'threads' else '[]'::jsonb end) t where q.parent = 'qa')
    delete from public.docs where path in (select 'replies/' || id from th where p = 'qa/' || u::text and id not in (select id from th where p <> 'qa/' || u::text and id is not null));
    delete from public.docs where path in ('students/' || u::text, 'qa/' || u::text)
      or starts_with(path, 'students/' || u::text || '/') or starts_with(path, 'grading/' || u::text || '/') or starts_with(path, 'data/users/' || u::text || '/');
    delete from auth.users where id = u; end $$;

-- Course files: study documents, pictures, sound and video only. No web pages, scripts or SVG.
update storage.buckets set allowed_mime_types = array['application/pdf','application/msword','application/vnd.ms-powerpoint','application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png','image/jpeg','image/gif','image/webp','image/avif','image/heic','audio/*','video/*','text/plain','text/csv','application/zip','application/octet-stream'] where id = 'files';

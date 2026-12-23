-- Apex Review: storage for content and student work, with access rules enforced by the database.
create table public.docs (
  path text primary key check (path ~ '^[A-Za-z0-9_.~:@+-]+(/[A-Za-z0-9_.~:@+-]+)+$' and length(path) < 400),
  parent text generated always as (regexp_replace(path, '/[^/]+$', '')) stored,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 400000),
  updated_at timestamptz not null default now()
);
create index docs_parent on public.docs (parent);

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'instructor' check (role in ('owner', 'instructor'))
);
alter table public.docs enable row level security;
alter table public.staff enable row level security;

create function public.is_staff() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.staff where user_id = auth.uid()) $$;
create function public.is_owner() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.staff where user_id = auth.uid() and role = 'owner') $$;

-- pub: published content. items: drafts and answer keys. students: each student's record.
-- grading: marks set by staff. qa / replies: questions and answers. data/users: private notes.
create policy docs_read on public.docs for select to anon, authenticated using (
  case split_part(path, '/', 1)
    when 'pub' then coalesce(data->>'status', '') <> 'scheduled' or (data->>'goLive')::timestamptz <= now() or (select public.is_staff())
    when 'items' then (select public.is_staff())
    when 'replies' then (select auth.uid()) is not null
    when 'qa' then (select auth.uid()) is not null
    when 'students' then split_part(path, '/', 2) = (select auth.uid())::text or (select public.is_staff())
    when 'grading' then split_part(path, '/', 2) = (select auth.uid())::text or (select public.is_staff())
    when 'data' then split_part(path, '/', 2) = 'users' and split_part(path, '/', 3) = (select auth.uid())::text
    else false end);

create function public.can_write(p text) returns boolean language sql stable set search_path = '' as $$
  select coalesce(case split_part(p, '/', 1)
    when 'pub' then public.is_staff()
    when 'items' then public.is_staff()
    when 'replies' then public.is_staff()
    when 'grading' then public.is_staff()
    when 'students' then split_part(p, '/', 2) = auth.uid()::text or public.is_staff()
    when 'qa' then split_part(p, '/', 2) = auth.uid()::text or public.is_staff()
    when 'data' then split_part(p, '/', 2) = 'users' and split_part(p, '/', 3) = auth.uid()::text
    else false end, false) $$;
create policy docs_insert on public.docs for insert to authenticated with check (public.can_write(path));
create policy docs_update on public.docs for update to authenticated using (public.can_write(path)) with check (public.can_write(path));
create policy docs_delete on public.docs for delete to authenticated using (public.can_write(path));
create policy staff_read on public.staff for select to authenticated using (user_id = (select auth.uid()) or (select public.is_staff()));

create function public.jsonb_merge(a jsonb, b jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
    (select coalesce(jsonb_object_agg(k, case when a ? k and b ? k then public.jsonb_merge(a->k, b->k) when b ? k then b->k else a->k end), '{}'::jsonb)
     from (select jsonb_object_keys(a) k union select jsonb_object_keys(b)) x) else b end $$;
create function public.doc_set(p text, d jsonb) returns void language sql set search_path = '' as $$
  insert into public.docs (path, data) values (p, d) on conflict (path) do update set data = excluded.data, updated_at = now() $$;
create function public.doc_merge(p text, d jsonb) returns jsonb language plpgsql set search_path = '' as $$
  declare r jsonb; begin
    update public.docs set data = public.jsonb_merge(data, d), updated_at = now() where path = p returning data into r;
    if r is null then raise exception 'This record could not be updated.'; end if; return r; end $$;
create function public.doc_delete(p text) returns void language plpgsql set search_path = '' as $$
  begin if not public.can_write(p) then raise exception 'not allowed' using errcode = '42501'; end if; delete from public.docs where path = p; end $$;

-- Owners add instructors who already have an account. Owners can't be removed from the website.
create function public.add_staff(e text) returns void language plpgsql security definer set search_path = '' as $$
  declare u auth.users; begin
    if not public.is_owner() then raise exception 'Only an owner can add instructors.'; end if;
    select * into u from auth.users where lower(email) = lower(trim(e)) and email_confirmed_at is not null;
    if u.id is null then raise exception 'No confirmed account uses that email. Ask them to sign up first.'; end if;
    insert into public.staff (user_id, email) values (u.id, lower(u.email)) on conflict do nothing; end $$;
create function public.remove_staff(e text) returns void language plpgsql security definer set search_path = '' as $$
  begin if not public.is_owner() then raise exception 'Only an owner can remove instructors.'; end if;
    delete from public.staff where email = lower(trim(e)) and role <> 'owner'; end $$;

revoke all on public.docs, public.staff from anon, authenticated;
grant select on public.docs to anon;
grant select, insert, update, delete on public.docs to authenticated;
grant select on public.staff to authenticated;
revoke execute on function public.is_staff(), public.is_owner(), public.can_write(text), public.jsonb_merge(jsonb, jsonb), public.doc_set(text, jsonb), public.doc_merge(text, jsonb), public.doc_delete(text), public.add_staff(text), public.remove_staff(text) from public, anon;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_owner(), public.can_write(text), public.jsonb_merge(jsonb, jsonb), public.doc_set(text, jsonb), public.doc_merge(text, jsonb), public.doc_delete(text), public.add_staff(text), public.remove_staff(text) to authenticated;

-- Course files. Anyone with a file's long random link can open it. Only staff can add or remove files.
insert into storage.buckets (id, name, public, file_size_limit) values ('files', 'files', true, 50000000) on conflict (id) do nothing;
create policy apex_files_read on storage.objects for select to authenticated using (bucket_id = 'files' and (select public.is_staff()));
create policy apex_files_add on storage.objects for insert to authenticated with check (bucket_id = 'files' and (select public.is_staff()));
create policy apex_files_del on storage.objects for delete to authenticated using (bucket_id = 'files' and (select public.is_staff()));

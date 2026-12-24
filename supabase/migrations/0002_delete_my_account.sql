-- Lets a signed-in person delete their own account and everything saved with it. Owners are protected.
create function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
  declare u uuid := auth.uid(); begin
    if u is null then raise exception 'Log in first.'; end if;
    if public.is_owner() then raise exception 'Owner accounts can''t be deleted here, because the site would lose its admin.'; end if;
    delete from public.docs where path in (select 'replies/' || (t->>'id') from public.docs q, jsonb_array_elements(case when jsonb_typeof(q.data->'threads') = 'array' then q.data->'threads' else '[]'::jsonb end) t where q.path = 'qa/' || u::text);
    delete from public.docs where path in ('students/' || u::text, 'qa/' || u::text)
      or starts_with(path, 'students/' || u::text || '/') or starts_with(path, 'grading/' || u::text || '/') or starts_with(path, 'data/users/' || u::text || '/');
    delete from auth.users where id = u; end $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

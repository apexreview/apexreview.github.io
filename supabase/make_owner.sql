-- Run once, after a founder has signed up on the website and confirmed the account is theirs.
insert into public.staff (user_id, email, role)
select id, lower(email), 'owner' from auth.users
where lower(email) = lower('FOUNDER_EMAIL') and email_confirmed_at is not null
on conflict (user_id) do update set role = 'owner';

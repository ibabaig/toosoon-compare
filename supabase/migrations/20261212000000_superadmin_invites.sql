-- Reviewer access for the toosoon compare project.
-- matrix_admin_invites (created earlier in the dashboard) pre-approves an
-- email: when that person's profile row is first created by Google sign-in, a
-- BEFORE INSERT trigger marks them matrix admin. This adds a superadmin flag
-- to the same invite list, so reviewers who have not signed in yet are made
-- superadmins on first sign-in, and promotes reviewers who already have a
-- profile.

create table if not exists public.matrix_admin_invites (
  email text primary key,
  created_datetime_utc timestamptz not null default now()
);
alter table public.matrix_admin_invites enable row level security;
revoke all on public.matrix_admin_invites from anon, authenticated;

alter table public.matrix_admin_invites
  add column if not exists make_superadmin boolean not null default false;

create or replace function public.apply_matrix_admin_invite()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  inv public.matrix_admin_invites%rowtype;
begin
  if new.email is not null then
    select * into inv from public.matrix_admin_invites i where lower(i.email) = lower(new.email);
    if found then
      new.is_matrix_admin := true;
      if inv.make_superadmin then
        new.is_superadmin := true;
      end if;
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.apply_matrix_admin_invite() from public, anon, authenticated;

drop trigger if exists apply_matrix_admin_invite_before_insert on public.profiles;
create trigger apply_matrix_admin_invite_before_insert
  before insert on public.profiles
  for each row execute function public.apply_matrix_admin_invite();

insert into public.matrix_admin_invites (email, make_superadmin) values
  ('michael.roger@columbia.edu', true),
  ('ni2302@columbia.edu', true),
  ('lc3251@columbia.edu', true)
on conflict (email) do update set make_superadmin = true;

update public.profiles
set is_matrix_admin = true, is_superadmin = true
where lower(email) in ('michael.roger@columbia.edu', 'ni2302@columbia.edu', 'lc3251@columbia.edu');

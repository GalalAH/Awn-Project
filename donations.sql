begin;
create function public.is_awn_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users
    where id = auth.uid() and email_confirmed_at is not null
    and encode(sha256(convert_to(lower(email), 'UTF8')), 'hex') = '0df715f74ec652e34acbf0229fc42565099878f9cb220682393fa380166ecd32'
    and raw_app_meta_data->>'awn_role' = 'admin')
$$;
revoke all on function public.is_awn_admin() from public, anon;
grant execute on function public.is_awn_admin() to authenticated;

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  owner text not null default (auth.jwt()->>'email'),
  created_at timestamptz not null default now(),
  title varchar(100) not null check (trim(title) <> ''),
  quantity varchar(50) not null check (trim(quantity) <> ''),
  food varchar(60) not null,
  expiry date not null,
  description varchar(600),
  donor text not null,
  area text not null,
  phone text not null,
  point text,
  status text not null default 'pending' check (status in ('pending','pickedup'))
);
create index donations_by_owner on public.donations(owner_id, created_at desc);
alter table public.donations enable row level security;
revoke all on public.donations from public, anon, authenticated;
grant select, insert(title, quantity, food, expiry, description, donor, area, phone, point),
  update(status) on public.donations to authenticated;
create policy read_donations on public.donations for select to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_awn_admin()));
create policy submit_donation on public.donations for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'pending');
create policy manage_pickups on public.donations for update to authenticated
  using ((select public.is_awn_admin())) with check ((select public.is_awn_admin()));

update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"awn_role":"admin"}'::jsonb
where encode(sha256(convert_to(lower(email), 'UTF8')), 'hex') = '0df715f74ec652e34acbf0229fc42565099878f9cb220682393fa380166ecd32' and email_confirmed_at is not null;
commit;

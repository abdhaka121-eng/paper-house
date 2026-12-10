-- Paper House customer profile lookup (run once in Supabase SQL Editor)
create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone text not null unique,
  created_at timestamptz not null default now()
);
alter table public.customer_profiles enable row level security;
revoke all on public.customer_profiles from anon, authenticated;
grant select, insert, update on public.customer_profiles to service_role;

create or replace function public.paper_house_sync_customer_profile()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_phone text;
begin
  if coalesce(new.raw_user_meta_data->>'account_type','') <> 'customer' then return new; end if;
  v_phone := regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''), '[^0-9+]', '', 'g');
  if v_phone like '01%' then v_phone := '+88' || v_phone; end if;
  if v_phone like '8801%' then v_phone := '+' || v_phone; end if;
  if v_phone !~ '^\\+8801[3-9][0-9]{8}$' then raise exception 'A valid Bangladesh mobile number is required'; end if;
  insert into public.customer_profiles(user_id,full_name,email,phone)
  values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),lower(new.email),v_phone)
  on conflict(user_id) do update set full_name=excluded.full_name,email=excluded.email,phone=excluded.phone;
  return new;
end; $$;
drop trigger if exists paper_house_customer_profile_sync on auth.users;
create trigger paper_house_customer_profile_sync after insert or update of email, raw_user_meta_data on auth.users
for each row execute function public.paper_house_sync_customer_profile();

insert into public.customer_profiles(user_id,full_name,email,phone)
select id,coalesce(raw_user_meta_data->>'full_name',''),lower(email),
case
 when regexp_replace(coalesce(raw_user_meta_data->>'phone',''), '[^0-9+]', '', 'g') like '01%'
 then '+88'||regexp_replace(raw_user_meta_data->>'phone','[^0-9]','','g')
 when regexp_replace(coalesce(raw_user_meta_data->>'phone',''), '[^0-9+]', '', 'g') like '8801%'
 then '+'||regexp_replace(raw_user_meta_data->>'phone','[^0-9]','','g')
 else regexp_replace(coalesce(raw_user_meta_data->>'phone',''), '[^0-9+]', '', 'g')
end
from auth.users
where coalesce(raw_user_meta_data->>'account_type','')='customer' and coalesce(raw_user_meta_data->>'phone','')<>''
on conflict(user_id) do nothing;

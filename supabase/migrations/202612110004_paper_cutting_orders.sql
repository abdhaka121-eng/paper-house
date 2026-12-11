-- Paper House custom paper cutting request workflow
create table if not exists public.paper_cut_requests (
 id bigint generated always as identity primary key,
 paper_type text not null check(length(trim(paper_type)) between 1 and 100),
 size_preset text not null default 'custom',
 width_cm numeric(10,2) not null check(width_cm > 0),
 length_cm numeric(10,2) not null check(length_cm > 0),
 quantity integer not null check(quantity > 0),
 customer_name text not null check(length(trim(customer_name)) between 2 and 120),
 phone text not null check(length(trim(phone)) between 6 and 24),
 address text not null check(length(trim(address)) between 5 and 600),
 note text not null default '',
 status text not null default 'pending' check(status in ('pending','confirmed','in_production','completed','cancelled')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.paper_cut_requests enable row level security;
drop policy if exists "public submit paper cutting requests" on public.paper_cut_requests;
create policy "public submit paper cutting requests" on public.paper_cut_requests for insert to anon, authenticated with check (
 length(trim(customer_name)) between 2 and 120
 and length(trim(phone)) between 6 and 24
 and width_cm > 0 and length_cm > 0 and quantity > 0
);
drop policy if exists "admins manage paper cutting requests" on public.paper_cut_requests;
create policy "admins manage paper cutting requests" on public.paper_cut_requests for all to authenticated using (public.is_paper_house_admin()) with check (public.is_paper_house_admin());
grant insert on public.paper_cut_requests to anon, authenticated;
grant select, update on public.paper_cut_requests to authenticated;
grant usage, select on sequence public.paper_cut_requests_id_seq to anon, authenticated;
create index if not exists paper_cut_requests_created_at_idx on public.paper_cut_requests(created_at desc);

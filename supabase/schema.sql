-- Paper House database schema (run in Supabase SQL Editor)
create extension if not exists pgcrypto;
create table if not exists public.admin_users(user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz default now());
create table if not exists public.categories(id uuid primary key default gen_random_uuid(),name text not null unique,emoji text default '📦',stock_unit text not null default 'পিস',sort_order int default 0,created_at timestamptz default now());
alter table public.categories add column if not exists stock_unit text not null default 'পিস';
create table if not exists public.products(id uuid primary key default gen_random_uuid(),name text not null,category_name text not null,price numeric(12,2) not null check(price>=0),emoji text default '📦',description text default '',image_url text default '',active boolean default true,created_at timestamptz default now(),updated_at timestamptz default now());
create table if not exists public.site_settings(id int primary key check(id=1),site_name text not null default 'Paper House',logo_url text default '',whatsapp_enabled boolean not null default false,whatsapp_number text default '',updated_at timestamptz default now());
alter table public.site_settings add column if not exists whatsapp_enabled boolean not null default false;
alter table public.site_settings add column if not exists whatsapp_number text default '';
create table if not exists public.orders(id bigint generated always as identity primary key,customer_name text not null,phone text not null,address text not null,note text default '',items jsonb not null,total numeric(12,2) not null check(total>=0),status text not null default 'pending' check(status in('pending','confirmed','shipped','delivered','cancelled')),created_at timestamptz default now());
insert into public.site_settings(id,site_name) values(1,'Paper House') on conflict(id) do nothing;
insert into public.categories(name,emoji,stock_unit,sort_order) values ('কাগজ ও বোর্ড','📄','রিম',1),('খাতা ও নোটবুক','📒','পিস',2),('কলম ও পেন্সিল','🖊️','পিস',3),('আর্ট ও ক্রাফট','🎨','পিস',4),('স্কুল সামগ্রী','🎒','পিস',5),('অফিস স্টেশনারি','📎','পিস',6),('ফাইল ও ফোল্ডার','🗂️','পিস',7),('অন্যান্য','✨','পিস',8) on conflict(name) do nothing;
alter table public.admin_users enable row level security;
drop policy if exists "admin can read own membership" on public.admin_users;
create policy "admin can read own membership" on public.admin_users for select using(auth.uid()=user_id);
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;
create or replace function public.is_paper_house_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.admin_users where user_id=auth.uid()); $$;
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using(true);
drop policy if exists "admin manage categories" on public.categories;
create policy "admin manage categories" on public.categories for all using(public.is_paper_house_admin()) with check(public.is_paper_house_admin());
drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products for select using(active=true or public.is_paper_house_admin());
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all using(public.is_paper_house_admin()) with check(public.is_paper_house_admin());
drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings for select using(true);
drop policy if exists "admin update settings" on public.site_settings;
create policy "admin update settings" on public.site_settings for all using(public.is_paper_house_admin()) with check(public.is_paper_house_admin());
drop policy if exists "customer create orders" on public.orders;
drop policy if exists "public order insert via function only" on public.orders;
create or replace function public.place_paper_house_order(p_customer_name text,p_phone text,p_address text,p_note text,p_items jsonb)
returns bigint language plpgsql security definer set search_path=public as $
declare item jsonb; product_row public.products%rowtype; safe_items jsonb:='[]'::jsonb; order_total numeric(12,2):=0; qty integer; new_order_id bigint;
begin
 if length(trim(coalesce(p_customer_name,'')))<2 or length(trim(coalesce(p_phone,'')))<6 or length(trim(coalesce(p_address,'')))<8 then raise exception 'নাম, ফোন ও পূর্ণ ঠিকানা সঠিকভাবে দিন'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>30 then raise exception 'অর্ডারের পণ্য তালিকা সঠিক নয়'; end if;
 for item in select * from jsonb_array_elements(p_items) loop
  qty:=greatest(1,least(50,coalesce((item->>'quantity')::integer,1)));
  select * into product_row from public.products where id=(item->>'product_id')::uuid and active=true;
  if not found then raise exception 'একটি পণ্য আর পাওয়া যাচ্ছে না'; end if;
  order_total:=order_total+(product_row.price*qty);
  safe_items:=safe_items||jsonb_build_array(jsonb_build_object('product_id',product_row.id,'name',product_row.name,'price',product_row.price,'quantity',qty));
 end loop;
 insert into public.orders(customer_name,phone,address,note,items,total,status) values(trim(p_customer_name),trim(p_phone),trim(p_address),left(coalesce(p_note,''),1000),safe_items,order_total,'pending') returning id into new_order_id;
 return new_order_id;
end; $;
revoke all on function public.place_paper_house_order(text,text,text,text,jsonb) from public;
grant execute on function public.place_paper_house_order(text,text,text,text,jsonb) to anon,authenticated;
drop policy if exists "admin read and update orders" on public.orders;
create policy "admin read and update orders" on public.orders for all using(public.is_paper_house_admin()) with check(public.is_paper_house_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp','image/gif']) on conflict(id) do nothing;
drop policy if exists "public view product images" on storage.objects;
create policy "public view product images" on storage.objects for select using(bucket_id='product-images');
drop policy if exists "admin upload product images" on storage.objects;
create policy "admin upload product images" on storage.objects for insert with check(bucket_id='product-images' and public.is_paper_house_admin());
drop policy if exists "admin update product images" on storage.objects;
create policy "admin update product images" on storage.objects for update using(bucket_id='product-images' and public.is_paper_house_admin());
drop policy if exists "admin delete product images" on storage.objects;
create policy "admin delete product images" on storage.objects for delete using(bucket_id='product-images' and public.is_paper_house_admin());


-- Inventory extension (migration 202612110003_inventory_stock.sql)
-- Paper House inventory units and delivery-based stock deduction
alter table public.categories add column if not exists stock_unit text not null default 'পিস';
alter table public.products add column if not exists stock_quantity numeric(12,2) not null default 0;
alter table public.products drop constraint if exists products_stock_quantity_check;
alter table public.products add constraint products_stock_quantity_check check(stock_quantity >= 0);
update public.categories set stock_unit='রিম' where name ilike '%কাগজ%';
alter table public.categories drop constraint if exists categories_stock_unit_check;
alter table public.categories add constraint categories_stock_unit_check check(stock_unit in ('রিম','পিস','ডজন','বক্স','প্যাকেট','কেজি','মিটার'));
create or replace function public.paper_house_force_paper_ream() returns trigger language plpgsql set search_path=public as $$
begin if new.name ilike '%কাগজ%' then new.stock_unit:='রিম'; end if; return new; end; $$;
drop trigger if exists paper_house_category_unit_guard on public.categories;
create trigger paper_house_category_unit_guard before insert or update of name,stock_unit on public.categories for each row execute function public.paper_house_force_paper_ream();
create or replace function public.paper_house_apply_delivery_stock() returns trigger language plpgsql security definer set search_path=public as $$
declare item jsonb; pid uuid; qty numeric(12,2); current_stock numeric(12,2);
begin
 if new.status='delivered' and old.status is distinct from 'delivered' then
  for item in select * from jsonb_array_elements(coalesce(new.items,'[]'::jsonb)) loop
   pid:=(item->>'product_id')::uuid; qty:=greatest(0,coalesce((item->>'quantity')::numeric,0));
   select stock_quantity into current_stock from public.products where id=pid for update;
   if not found then raise exception 'অর্ডারের একটি পণ্য আর পাওয়া যাচ্ছে না'; end if;
   if qty<=0 then raise exception 'অর্ডারের পরিমাণ সঠিক নয়'; end if;
   if current_stock<qty then raise exception 'স্টক পর্যাপ্ত নয়। পণ্য ID: %, বর্তমান স্টক: %, প্রয়োজন: %',pid,current_stock,qty; end if;
   update public.products set stock_quantity=stock_quantity-qty,updated_at=now() where id=pid;
  end loop;
 elsif old.status='delivered' and new.status is distinct from 'delivered' then
  for item in select * from jsonb_array_elements(coalesce(old.items,'[]'::jsonb)) loop
   pid:=(item->>'product_id')::uuid; qty:=greatest(0,coalesce((item->>'quantity')::numeric,0));
   update public.products set stock_quantity=stock_quantity+qty,updated_at=now() where id=pid;
  end loop;
 end if; return new;
end; $$;
drop trigger if exists paper_house_delivery_stock_trigger on public.orders;
create trigger paper_house_delivery_stock_trigger after update of status on public.orders for each row when(old.status is distinct from new.status) execute function public.paper_house_apply_delivery_stock();
create or replace function public.adjust_paper_house_stock(p_product_id uuid,p_delta numeric) returns numeric language plpgsql security definer set search_path=public as $$
declare updated_stock numeric(12,2);
begin
 if not public.is_paper_house_admin() then raise exception 'শুধু অ্যাডমিন স্টক পরিবর্তন করতে পারবেন'; end if;
 if p_delta is null or p_delta=0 then raise exception 'স্টক পরিবর্তনের পরিমাণ দিন'; end if;
 update public.products set stock_quantity=stock_quantity+p_delta,updated_at=now() where id=p_product_id and stock_quantity+p_delta>=0 returning stock_quantity into updated_stock;
 if not found then raise exception 'পণ্য পাওয়া যায়নি অথবা স্টক ঋণাত্মক হয়ে যাবে'; end if; return updated_stock;
end; $$;
revoke all on function public.adjust_paper_house_stock(uuid,numeric) from public;
grant execute on function public.adjust_paper_house_stock(uuid,numeric) to authenticated;

-- Ensure the paper category exists and always uses ream.
insert into public.categories(name,emoji,sort_order,stock_unit) values('কাগজ','📄',0,'রিম') on conflict(name) do update set stock_unit='রিম';


-- Custom paper cutting request workflow (migration 202612110004_paper_cutting_orders.sql)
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


-- Printing services configuration (safe additive migration)
alter table public.site_settings add column if not exists printing_services jsonb not null default '[]'::jsonb;

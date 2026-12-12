-- New customer order tracking. Existing orders are preserved and remain unlinked.
alter table public.orders add column if not exists customer_user_id uuid references auth.users(id) on delete set null;
alter table public.orders add column if not exists cancel_reason text;
alter table public.orders add column if not exists updated_at timestamptz not null default now();
create index if not exists orders_customer_user_created_idx on public.orders(customer_user_id,created_at desc);
drop policy if exists "customers read own orders" on public.orders;
create policy "customers read own orders" on public.orders for select to authenticated using (customer_user_id=auth.uid());
create or replace function public.place_paper_house_order(p_customer_name text,p_phone text,p_address text,p_note text,p_items jsonb)
returns bigint language plpgsql security definer set search_path=public as $$
declare item jsonb; product_row public.products%rowtype; safe_items jsonb:='[]'::jsonb; order_total numeric(12,2):=0; qty integer; new_order_id bigint;
begin
 if auth.uid() is null then raise exception 'অর্ডার দিতে আগে আপনার অ্যাকাউন্টে লগইন করুন'; end if;
 if length(trim(coalesce(p_customer_name,'')))<2 or length(trim(coalesce(p_phone,'')))<6 or length(trim(coalesce(p_address,'')))<8 then raise exception 'নাম, ফোন ও পূর্ণ ঠিকানা সঠিকভাবে দিন'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>30 then raise exception 'অর্ডারের পণ্য তালিকা সঠিক নয়'; end if;
 for item in select * from jsonb_array_elements(p_items) loop
  qty:=greatest(1,least(50,coalesce((item->>'quantity')::integer,1)));
  select * into product_row from public.products where id=(item->>'product_id')::uuid and active=true;
  if not found then raise exception 'একটি পণ্য আর পাওয়া যাচ্ছে না'; end if;
  order_total:=order_total+(product_row.price*qty);
  safe_items:=safe_items||jsonb_build_array(jsonb_build_object('product_id',product_row.id,'name',product_row.name,'price',product_row.price,'quantity',qty));
 end loop;
 insert into public.orders(customer_name,phone,address,note,items,total,status,customer_user_id,updated_at)
 values(trim(p_customer_name),trim(p_phone),trim(p_address),left(coalesce(p_note,''),1000),safe_items,order_total,'pending',auth.uid(),now())
 returning id into new_order_id;
 return new_order_id;
end; $$;
revoke all on function public.place_paper_house_order(text,text,text,text,jsonb) from public,anon;
grant execute on function public.place_paper_house_order(text,text,text,text,jsonb) to authenticated;
create or replace function public.cancel_my_paper_house_order(p_order_id bigint)
returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'লগইন প্রয়োজন'; end if;
 update public.orders set status='cancelled',cancel_reason='কাস্টমার কর্তৃক বাতিল',updated_at=now()
 where id=p_order_id and customer_user_id=auth.uid() and status='pending' and created_at>=now()-interval '30 minutes';
 if not found then raise exception '৩০ মিনিট পার হয়েছে অথবা অর্ডারটি আর বাতিল করা যাবে না'; end if;
end; $$;
revoke all on function public.cancel_my_paper_house_order(bigint) from public,anon;
grant execute on function public.cancel_my_paper_house_order(bigint) to authenticated;

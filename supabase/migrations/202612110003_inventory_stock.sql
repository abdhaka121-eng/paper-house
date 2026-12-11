-- Paper House inventory units and delivery-based stock deduction
alter table public.categories add column if not exists stock_unit text not null default 'পিস';
alter table public.products add column if not exists stock_quantity numeric(12,2) not null default 0;
alter table public.products drop constraint if exists products_stock_quantity_check;
alter table public.products add constraint products_stock_quantity_check check(stock_quantity >= 0);
update public.categories set stock_unit='রিম' where name ilike '%কাগজ%';
insert into public.categories(name,emoji,sort_order,stock_unit) values('কাগজ','📄',0,'রিম') on conflict(name) do update set stock_unit='রিম';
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

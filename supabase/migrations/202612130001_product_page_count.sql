-- Optional fixed page count for notebook and paper products.
-- If page_count is NULL, the customer chooses the page count when ordering.
alter table public.products add column if not exists page_count integer;
alter table public.products drop constraint if exists products_page_count_check;
alter table public.products add constraint products_page_count_check check (page_count is null or page_count > 0);

create or replace function public.place_paper_house_order(p_customer_name text,p_phone text,p_address text,p_note text,p_items jsonb)
returns bigint language plpgsql security definer set search_path=public as $$
declare
 item jsonb;
 product_row public.products%rowtype;
 safe_items jsonb:='[]'::jsonb;
 order_total numeric(12,2):=0;
 qty integer;
 pages integer;
 new_order_id bigint;
begin
 if length(trim(coalesce(p_customer_name,'')))<2 or length(trim(coalesce(p_phone,'')))<6 or length(trim(coalesce(p_address,'')))<8 then
  raise exception 'নাম, ফোন ও পূর্ণ ঠিকানা সঠিকভাবে দিন';
 end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>30 then
  raise exception 'অর্ডারের পণ্য তালিকা সঠিক নয়';
 end if;
 for item in select * from jsonb_array_elements(p_items) loop
  qty:=greatest(1,least(50,coalesce((item->>'quantity')::integer,1)));
  select * into product_row from public.products where id=(item->>'product_id')::uuid and active=true;
  if not found then raise exception 'একটি পণ্য আর পাওয়া যাচ্ছে না'; end if;
  pages:=coalesce(product_row.page_count,nullif(item->>'page_count','')::integer);
  if (product_row.category_name ilike '%খাতা%' or product_row.category_name ilike '%নোটবুক%' or product_row.category_name ilike '%কাগজ%' or product_row.category_name ilike '%notebook%' or product_row.category_name ilike '%paper%') and (pages is null or pages<1) then
   raise exception 'খাতা/কাগজের পৃষ্ঠা সংখ্যা লিখুন';
  end if;
  order_total:=order_total+(product_row.price*qty);
  safe_items:=safe_items||jsonb_build_array(jsonb_build_object('product_id',product_row.id,'name',product_row.name,'price',product_row.price,'quantity',qty,'page_count',pages));
 end loop;
 insert into public.orders(customer_name,phone,address,note,items,total,status)
 values(trim(p_customer_name),trim(p_phone),trim(p_address),left(coalesce(p_note,''),1000),safe_items,order_total,'pending')
 returning id into new_order_id;
 return new_order_id;
end; $$;
revoke all on function public.place_paper_house_order(text,text,text,text,jsonb) from public;
grant execute on function public.place_paper_house_order(text,text,text,text,jsonb) to anon,authenticated;

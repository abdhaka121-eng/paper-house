-- Paper House guest checkout and customer order lookup (OTP intentionally not enabled).
-- Existing customer accounts and historical orders remain intact.

CREATE OR REPLACE FUNCTION public.place_paper_house_order(
 p_customer_name text,p_phone text,p_address text,p_note text,p_items jsonb
) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
 item jsonb; product_row public.products%rowtype;
 safe_items jsonb:='[]'::jsonb; order_total numeric(12,2):=0;
 qty integer; pages integer; new_order_id bigint;
BEGIN
 IF length(trim(coalesce(p_customer_name,'')))<2 OR length(trim(coalesce(p_phone,'')))<10 OR length(trim(coalesce(p_address,'')))<8 THEN
  RAISE EXCEPTION 'নাম, ফোন ও পূর্ণ ঠিকানা সঠিকভাবে দিন';
 END IF;
 IF jsonb_typeof(p_items)<>'array' OR jsonb_array_length(p_items)=0 OR jsonb_array_length(p_items)>30 THEN
  RAISE EXCEPTION 'অর্ডারের পণ্য তালিকা সঠিক নয়';
 END IF;
 FOR item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
  qty:=greatest(1,least(50,coalesce((item->>'quantity')::integer,1)));
  SELECT * INTO product_row FROM public.products WHERE id=(item->>'product_id')::uuid AND active=true;
  IF NOT FOUND THEN RAISE EXCEPTION 'একটি পণ্য আর পাওয়া যাচ্ছে না'; END IF;
  pages:=coalesce(product_row.page_count,nullif(item->>'page_count','')::integer);
  IF (product_row.category_name ILIKE '%খাতা%' OR product_row.category_name ILIKE '%নোটবুক%' OR product_row.category_name ILIKE '%কাগজ%' OR product_row.category_name ILIKE '%notebook%' OR product_row.category_name ILIKE '%paper%') AND (pages IS NULL OR pages<1) THEN
   RAISE EXCEPTION 'খাতা/কাগজের পৃষ্ঠা সংখ্যা লিখুন';
  END IF;
  order_total:=order_total+(product_row.price*qty);
  safe_items:=safe_items||jsonb_build_array(jsonb_build_object(
   'product_id',product_row.id,'name',product_row.name,'price',product_row.price,'quantity',qty,'page_count',pages
  ));
 END LOOP;
 INSERT INTO public.orders(customer_name,phone,address,note,items,total,status,customer_user_id,updated_at)
 VALUES(trim(p_customer_name),trim(p_phone),trim(p_address),left(coalesce(p_note,''),1000),
  safe_items,order_total,'pending',auth.uid(),now())
 RETURNING id INTO new_order_id;
 RETURN new_order_id;
END; $$;

REVOKE ALL ON FUNCTION public.place_paper_house_order(text,text,text,text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_paper_house_order(text,text,text,text,jsonb) TO anon,authenticated;

-- Lookup requires both the order name and phone. Address and private note are never returned.
CREATE OR REPLACE FUNCTION public.get_paper_house_customer_orders(
 p_customer_name text,p_phone text
) RETURNS TABLE(
 id bigint,customer_name text,items jsonb,total numeric,status text,
 fulfillment_stage smallint,cancel_reason text,created_at timestamptz
)
LANGUAGE sql SECURITY DEFINER SET search_path=public STABLE AS $$
 SELECT o.id,o.customer_name,o.items,o.total,o.status,
        coalesce(o.fulfillment_stage,1)::smallint,o.cancel_reason,o.created_at
 FROM public.orders o
 WHERE lower(trim(o.customer_name))=lower(trim(coalesce(p_customer_name,'')))
   AND right(regexp_replace(o.phone,'[^0-9]','','g'),10)=right(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'),10)
 ORDER BY o.created_at DESC
 LIMIT 50;
$$;
REVOKE ALL ON FUNCTION public.get_paper_house_customer_orders(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_paper_house_customer_orders(text,text) TO anon,authenticated;

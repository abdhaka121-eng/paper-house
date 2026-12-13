-- Paper House: phone-only guest order lookup with remembered browser number.
-- OTP remains disabled as requested. Existing order records are not changed.

DROP FUNCTION IF EXISTS public.get_paper_house_customer_orders(text,text);

CREATE OR REPLACE FUNCTION public.get_paper_house_customer_orders(
 p_phone text
) RETURNS TABLE(
 id bigint,customer_name text,items jsonb,total numeric,status text,
 fulfillment_stage smallint,cancel_reason text,created_at timestamptz
)
LANGUAGE sql SECURITY DEFINER SET search_path=public STABLE AS $$
 SELECT o.id,o.customer_name,o.items,o.total,o.status,
        coalesce(o.fulfillment_stage,1)::smallint,o.cancel_reason,o.created_at
 FROM public.orders o
 WHERE length(right(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'),10))=10
   AND right(regexp_replace(o.phone,'[^0-9]','','g'),10)=right(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'),10)
 ORDER BY o.created_at DESC
 LIMIT 50;
$$;

REVOKE ALL ON FUNCTION public.get_paper_house_customer_orders(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_paper_house_customer_orders(text) TO anon,authenticated;

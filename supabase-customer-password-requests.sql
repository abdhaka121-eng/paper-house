-- Paper House: customer password-change requests (additive; does not alter accounts or passwords)
CREATE TABLE IF NOT EXISTS public.customer_password_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.customer_password_requests ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.customer_password_requests TO anon, authenticated;
GRANT SELECT, UPDATE ON public.customer_password_requests TO authenticated;
DROP POLICY IF EXISTS "Anyone can submit password requests" ON public.customer_password_requests;
CREATE POLICY "Anyone can submit password requests" ON public.customer_password_requests
  FOR INSERT TO anon, authenticated WITH CHECK (char_length(customer_name) >= 2 AND char_length(phone) >= 10);
DROP POLICY IF EXISTS "Admins can view password requests" ON public.customer_password_requests;
CREATE POLICY "Admins can view password requests" ON public.customer_password_requests
  FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
DROP POLICY IF EXISTS "Admins can update password requests" ON public.customer_password_requests;
CREATE POLICY "Admins can update password requests" ON public.customer_password_requests
  FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));

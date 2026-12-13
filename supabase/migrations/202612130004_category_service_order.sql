-- Persist the order of the two additional service cards in the admin Categories tab.
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS category_service_order jsonb
NOT NULL DEFAULT '["cutting","printing"]'::jsonb;

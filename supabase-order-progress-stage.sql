-- Paper House: add customer-visible order fulfillment progress stage.
-- Safe additive migration: existing orders are retained and default to stage 1.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS fulfillment_stage smallint NOT NULL DEFAULT 1;

-- Paper House: separate wholesale and retail prices
alter table public.products add column if not exists wholesale_price numeric(12,2) not null default 0;
alter table public.products add column if not exists retail_price numeric(12,2);
alter table public.products add column if not exists wholesale_enabled boolean not null default false;
alter table public.products add column if not exists retail_enabled boolean not null default true;
update public.products set retail_price = coalesce(retail_price, price, 0) where retail_price is null;
update public.products set retail_enabled = true where retail_enabled is null;

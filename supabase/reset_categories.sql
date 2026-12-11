-- Paper House: reset and rebuild the category list.
-- Run this ONCE in Supabase Dashboard > SQL Editor.
-- Product rows are not deleted. Existing product category names are retained as extra categories.

alter table public.categories
  add column if not exists stock_unit text not null default 'পিস';

delete from public.categories;

insert into public.categories (name, emoji, stock_unit, sort_order) values
  ('কাগজ ও বোর্ড', '📄', 'রিম', 1),
  ('খাতা ও নোটবুক', '📒', 'পিস', 2),
  ('কলম ও পেন্সিল', '🖊️', 'পিস', 3),
  ('আর্ট ও ক্রাফট', '🎨', 'পিস', 4),
  ('স্কুল সামগ্রী', '🎒', 'পিস', 5),
  ('অফিস স্টেশনারি', '📎', 'পিস', 6),
  ('ফাইল ও ফোল্ডার', '🗂️', 'পিস', 7),
  ('অন্যান্য', '✨', 'পিস', 8);

insert into public.categories (name, emoji, stock_unit, sort_order)
select distinct trim(p.category_name), '📦',
       case when trim(p.category_name) like '%কাগজ%' then 'রিম' else 'পিস' end,
       100
from public.products p
where nullif(trim(coalesce(p.category_name, '')), '') is not null
  and not exists (
    select 1 from public.categories c where c.name = trim(p.category_name)
  );

-- Paper House printing services settings
-- Safe additive migration: preserves all existing site settings and customer data.
alter table public.site_settings
  add column if not exists printing_services jsonb not null default '[]'::jsonb;

update public.site_settings
set printing_services = '[
 {"id":"cover","title":"খাতার মলাট প্রিন্টিং","description":"স্কুল-কলেজের খাতার কভার, প্রতিষ্ঠানের নাম ও প্রয়োজনীয় তথ্যসহ প্রিন্টিং।","image":"assets/printing-cover.svg","enabled":true,"sort_order":1},
 {"id":"exam","title":"পরীক্ষার খাতা প্রিন্টিং","description":"স্কুল-কলেজের পরীক্ষার খাতার ভেতরের/পরের অংশ নির্ধারিত ফরম্যাটে প্রিন্টিং।","image":"assets/printing-exam.svg","enabled":true,"sort_order":2},
 {"id":"poster","title":"পোস্টার প্রিন্টিং","description":"শিক্ষামূলক, প্রচারমূলক ও প্রতিষ্ঠানের প্রয়োজনীয় পোস্টার প্রিন্টিং।","image":"assets/printing-poster.svg","enabled":true,"sort_order":3},
 {"id":"other","title":"অন্যান্য প্রিন্টিং","description":"বিভিন্ন প্রয়োজনীয় কাগজ ও ডকুমেন্টের সাদা-কালো অথবা রঙিন প্রিন্টিং।","image":"assets/printing-bw.svg","enabled":true,"sort_order":4}
]'::jsonb
where id=1 and (printing_services is null or printing_services='[]'::jsonb);

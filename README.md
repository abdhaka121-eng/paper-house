# Paper House — Online Stationery Store

বাংলা, মোবাইল-ফ্রেন্ডলি স্টেশনারি ই-কমার্স ওয়েবসাইট। Frontend GitHub Pages/Netlify-এ এবং ডেটাবেস, অথেনটিকেশন ও ছবি Supabase-এ চলে।

## ফিচার
- পণ্য ও ক্যাটাগরি ব্রাউজ, সার্চ ও ফিল্টার
- কার্ট এবং গ্রাহকের নাম, ফোন, ঠিকানাসহ অর্ডার
- Supabase Auth-ভিত্তিক অ্যাডমিন লগইন
- অ্যাডমিন পণ্য যোগ/সম্পাদনা/মুছে ফেলা, ক্যাটাগরি ও সাইটের নাম/লোগো নিয়ন্ত্রণ
- অর্ডার দেখা এবং স্ট্যাটাস পরিবর্তন
- Supabase Storage-এ ছবি; ডেটা সব ডিভাইসে একই

## 1. Supabase সেটআপ (প্রয়োজনীয়)
1. https://supabase.com এ একটি project তৈরি করুন।
2. SQL Editor খুলে supabase/schema.sql-এর সম্পূর্ণ SQL রান করুন।
3. Authentication → Users থেকে অ্যাডমিনের ইমেইল ও পাসওয়ার্ড দিয়ে একটি user তৈরি করুন।
4. ওই user-এর UUID কপি করে SQL Editor-এ চালান:
   insert into public.admin_users(user_id) values ('YOUR_AUTH_USER_UUID');
5. Project Settings → API থেকে Project URL ও anon/public key কপি করুন।
6. supabase-config.js-এ YOUR_SUPABASE_PROJECT_URL এবং YOUR_SUPABASE_ANON_PUBLIC_KEY বদলে দিন। এখানে কখনো service_role/secret key দেবেন না।

## 2. ওয়েবসাইট চালু
- GitHub Pages: Repository → Settings → Pages → Deploy from a branch → main → /(root) → Save।
- অথবা Netlify-তে repository import করে publish directory হিসেবে root দিন।
- config ফাইল পরিবর্তনের পর site reload করুন। file:// থেকে নয়, localhost বা hosted URL দিয়ে পরীক্ষা করুন।

## 3. অ্যাডমিন
সাইটের নিচের অ্যাডমিন লগইন দিয়ে Supabase Auth user-এর ইমেইল/পাসওয়ার্ড দিন। অ্যাডমিন অনুমতি কেবল admin_users টেবিলে UUID যোগ করা user-কে দেওয়া হয়।

## গুরুত্বপূর্ণ নিরাপত্তা ও সীমাবদ্ধতা
- Supabase anon/public key frontend-এ থাকা স্বাভাবিক; Row Level Security (RLS) ডেটা সুরক্ষা দেয়।
- service_role key কখনো browser বা GitHub repository-তে প্রকাশ করবেন না।
- অর্ডার তৈরি করতে customer form ব্যবহার করুন। অনলাইন পেমেন্ট gateway এই সংস্করণে সংযুক্ত নয়; আপাতত Cash on Delivery/ফোনে নিশ্চিতকরণ ব্যবহার করুন।
- অর্ডার ফর্মে গ্রাহকের তথ্য ডেটাবেসে যাবে; সাইট প্রকাশের আগে যোগাযোগ, ডেলিভারি চার্জ, রিটার্ন নীতি ও privacy notice যোগ করুন।
- Supabase project-এ production billing, backups, email verification ও rate limits নিজের প্রয়োজন অনুযায়ী সেট করুন।

## লাইভ করার আগে
Supabase project URL/key বসানো, schema SQL চালানো, প্রথম অ্যাডমিন তৈরি, GitHub Pages/Netlify প্রকাশ—এই কাজগুলো সম্পন্ন না হলে ডেটাবেস, অ্যাডমিন লগইন ও অর্ডার কাজ করবে না। এই repository-তে কোনো secret key রাখা হয়নি.

## 4. কাস্টমার ম্যানেজমেন্ট Edge Function deploy
অ্যাডমিন প্যানেলের 👥 কাস্টমার ম্যানেজমেন্ট ট্যাব Auth user তালিকা নিরাপদে পড়তে Supabase Edge Function ব্যবহার করে। GitHub-এ থাকা `supabase/functions/customer-management/index.ts` ফাইলটি Supabase project-এ deploy করুন:
1. Supabase Dashboard → Edge Functions → Deploy a new function → function name `customer-management`।
2. উপরের `index.ts` কোড দিয়ে function তৈরি করে Deploy করুন।
3. Function-এর environment-এ `SUPABASE_URL`, `SUPABASE_ANON_KEY` এবং `SUPABASE_SERVICE_ROLE_KEY` থাকতে হবে। Supabase-এর project secrets-এ service role key রাখুন; কখনো GitHub বা frontend-এ দেবেন না।
4. Function deploy হওয়ার পর অ্যাডমিন হিসেবে ওয়েবসাইটে লগইন করে নতুন ট্যাব খুলুন।

নতুন অ্যাকাউন্টে নামের ঘর বাধ্যতামূলক। আগের অ্যাকাউন্টের লগইন পদ্ধতি ও পাসওয়ার্ড এই পরিবর্তনে বদলায় না। পুরোনো অ্যাকাউন্টে নাম/ফোন metadata না থাকলে তালিকায় “নাম দেওয়া নেই” বা “—” দেখা যেতে পারে।

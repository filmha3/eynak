# فروشگاه عینک — Next.js + Supabase (RTL, Mobile First)

## راه‌اندازی
1. `npm install`
2. در Supabase، فایل `supabase/schema.sql` را در SQL Editor اجرا کنید.
3. فایل `.env.example` را به `.env.local` کپی و مقادیر را پر کنید (`SUPABASE_SERVICE_ROLE_KEY` فقط سمت سرور).
4. فونت Lalezar از قبل در `public/fonts/Lalezar-Regular.ttf` قرار گرفته است.
5. در Supabase Auth یک کاربر بسازید و با دستور آخر `schema.sql` او را مدیر کنید.
6. `npm run dev` سپس `/admin/login`

## نکات
- قیمت‌ها عدد صحیح (تومان) هستند و همه‌جا با `components/PriceDisplay.tsx` نمایش داده می‌شوند.
- قیمت و موجودی هنگام ثبت سفارش از دیتابیس خوانده می‌شود (`create_order`)، نه از مرورگر.
- پرداخت: زیبال. تأیید تراکنش سمت سرور در `/api/payment/callback`؛ کسر موجودی اتمیک در `finalize_payment`.
  بدون `ZIBAL_MERCHANT_ID` فقط در حالت development یک درگاه آزمایشی محلی فعال است.
- اگر پرداخت موفق بود ولی موجودی در این فاصله تمام شد، سفارش با وضعیت «نیازمند بررسی» علامت می‌خورد.
- اتصال اینستاگرام پیاده‌سازی نشده؛ محصولات فقط از پنل اضافه می‌شوند.

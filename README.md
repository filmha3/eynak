# PARTS RADAR
CRM مستقل بازاریابی تلفنی قطعات خودرو.

## انتشار
فایل index.html را در ریشه مخزن GitHub قرار دهید. Settings → Pages → Deploy from a branch → main / root. یا مخزن را در Vercel وارد کنید (Framework: Other، بدون build).

## امکانات
انتخاب شهر، کشف آنلاین OSM، ورود CSV، تماس، ثبت نتیجه و تاریخچه، پیگیری، صف تماس، درخواست قطعه، موجودی دستی و کمپین برند، پشتیبان JSON.

## محدودیت‌ها
نسخه تک‌کاربره و localStorage؛ اطلاعات در GitHub ذخیره نمی‌شود. پشتیبان منظم بگیرید. شماره‌گیر فقط اقدام به تماس را ثبت می‌کند. موجودی دستی است و سفارش از آن کم نمی‌شود. کمپین براساس برند است نه تطبیق دقیق OEM. Google/Neshan/Balad فقط لینک جستجو هستند؛ اتصال خودکار نیازمند مجوز و API مناسب است. OSM پوشش محدود دارد؛ سیاست استفاده Nominatim/Overpass و ODbL را رعایت کنید. برای استفاده سنگین سرویس اختصاصی لازم است. شماره‌های واقعی از پیش درج نشده‌اند.


V5: Mobile-first RTL redesign, five navigation tabs. Existing localStorage keys retained. Live map coverage and iPhone dialing require device testing.

V6: Apple HIG-inspired RTL, Vazirmatn via Google Fonts with system fallback, standalone PWA and offline shell. Publish via HTTPS GitHub Pages.


## V7 typography
Create a fonts folder beside index.html and copy your own three supplied files: Vazir-FD-WOL.ttf, Vazir-Medium-FD-WOL.ttf, Vazir-Bold-FD-WOL.ttf. Include their applicable license notices. Until then the existing Vazirmatn online fallback is used.


## V8 Design System
12-column responsive layout, 8px spacing tokens, type scale, semantic colors, focus rings, reduced motion, 600/1024px breakpoints. Local font files are not bundled; place your licensed Vazir files in fonts/ as in V7. Browser/device and full WCAG audit pending.

## V9
Original CSS redesign inspired by Astryx, Hallmark, Hairline, 21st and Unslop; no third-party library code imported. Desktop sidebar, restrained surfaces, responsive radar illustration, reduced-motion support. Existing CRM JavaScript preserved. Browser and accessibility audit pending.

V10: mobile viewport shell, internal content scrolling, server-side /api/discover (Vercel), online Vazirmatn fallback. No font binaries included. Upload all files including api/ and vercel.json. Live API and iPhone layout not verified.

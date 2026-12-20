# راهنمای استقرار Atlas Studio PWA v2

این بسته نسخه بازطراحی‌شده و مهندسی‌شده **Atlas Studio v2** است (وب‌اپلیکیشن پیش‌رونده کاملاً ایستا با HTML / CSS / JS خالص، راست‌به‌چپ فارسی و بدون نیاز به build step).

## تغییرات کلیدی نسبت به v1
- **حذف کامل بخش تولیدکننده پرامپت و هرگونه دکمه شبیه‌سازی اجرای ایجنت‌ها** (رعایت دقیق محدودیت‌های محصول v2).
- **تمرکز انحصاری روی دو ستون اصلی:**
  1. **دفتر کل تاریخی، تحلیل و گزارش‌گیری:** خواندن/درون‌ریزی/برون‌ریزی `Atlas_Studio/atlas_studio_state.json`، نقشه تعاملی D3 + TopoJSON، تفکیک کشور/تعداد ویدیو/مدت کل/دوره تاریخی و پروفایل ASMR، ردیاب ۶ مرحله‌ای (`Research -> Prototype -> Codex -> Colab Render -> Audio Sync -> Published`)، لینک‌های `.blend` و ویدیوی نهایی، و دروازه اعتبارسنجی اجباری `60–180s (1,800–5,400 frames @ 30fps, 9:16 vertical)`. هیچ کشوری به‌عنوان اپیزود ۱ قفل نمی‌شود.
  2. **درخت مهندسی‌شده ابزارها و پایپ‌لاین ۰ تا ۱۰۰:** مستندسازی تعاملی تمام گره‌ها (`SSOT`، `N1` تا `N7`، `Backup Hunyuan` و `Core Free Stack`) شامل سهمیه/اشتراک، ورودی‌ها، نقش اصلی، خروجی‌ها، قرارداد تحویل، راهکارهای جایگزین در خطا (Fallbacks)، هشدار لایسنس تجاری Google Flow Music / Lyria 4، و ۶ دروازه کنترل کیفیت و حفاظت از سهمیه.
- **افزودن فایل‌های رسمی خواندنی توسط ایجنت‌ها:**
  - `pipeline_spec.json` — مشخصات ماشینی کامل پایپ‌لاین ۰ تا ۱۰۰.
  - `atlas_studio_state.schema.json` — اسکیما رسمی JSON Schema برای `atlas_studio_state.json`.
- **سازگاری عقب‌رو در درون‌ریزی:** اگر فایل JSON نسخه v1 (`tiles`) درون‌ریزی شود، به‌صورت خودکار به ساختار `episodes` نسخه v2 تبدیل می‌شود.

## روش‌های دیپلوی رایگان
- **GitHub Pages:** تمام فایل‌های داخل `AtlasStudio_PWA_v2.zip` (همراه پوشه `icons/`) را در ریشه مخزن قرار دهید و در `Settings → Pages` شاخه `main / root` را فعال کنید.
- **Netlify Drop:** فایل ZIP را استخراج کرده و پوشه آن را روی `app.netlify.com/drop` رها کنید.
- **Vercel:** پوشه پروژه را بدون هیچ Build Command (حالت Static) دیپلوی کنید.

## اتصال واقعی به Google Drive (`Atlas_Studio/atlas_studio_state.json`)
1. در Google Cloud Console سرویس **Google Drive API** را فعال کنید.
2. یک **OAuth Web Application Client ID** بسازید و دامنه HTTPS محل دیپلوی را در `Authorized JavaScript origins` ثبت کنید.
3. Client ID را در بخش «منبع حقیقت واحد» اپ ذخیره کنید و روی **اتصال به Google Drive** بزنید.
4. اسکوپ استفاده شده صرفاً `https://www.googleapis.com/auth/drive.file` است.

## ساختار فایل‌های بسته v2
- `index.html` — پوسته RTL فارسی با ۲ ستون اصلی
- `styles.css` — تم مهندسی گردویی تیره و کهربایی (واکنش‌گرا در دسکتاپ و موبایل)
- `pipeline-data.js` — نسخه جاسازی‌شده `pipeline_spec.json` و `atlas_studio_state.schema.json`
- `app.js` — منطق دفتر کل، اعتبارسنجی ۶۰–۱۸۰ ثانیه، نقشه D3 و درخت تعاملی پایپ‌لاین
- `drive-sync.js` — همگام‌سازی واقعی با Google Drive REST API v3
- `pipeline_spec.json` — مشخصات کامل پایپ‌لاین برای خواندن مستقیم ایجنت‌ها
- `atlas_studio_state.schema.json` — اسکیما رسمی دفتر کل
- `manifest.json` و `sw.js` — تنظیمات نصب PWA و کش آفلاین نسخه `v2.0.0`
- `icons/` — آیکون‌های رسمی `icon.svg`، `icon-192.png` و `icon-512.png`

# راهنمای استقرار و راه‌اندازی Atlas Studio («اطلس زنده مینیاتوری»)

این بسته یک وب‌اپلیکیشن پیش‌رونده (PWA) کاملاً ایستا (**HTML / CSS / JS خالص، بدون نیاز به build step**) با همگام‌سازی واقعی با گوگل درایو است.

---

## ۱) دیپلوی رایگان در کمتر از ۲ دقیقه

### روش A: GitHub Pages
1. یک مخزن (Repository) جدید در GitHub بسازید (مثلاً `atlas-studio-pwa`).
2. تمام فایل‌های داخل `AtlasStudio_PWA.zip` را (شامل `index.html`، `manifest.json`، `sw.js`، `app.js`، `styles.css`، `drive-sync.js` و پوشه `icons/`) در ریشه مخزن آپلود کنید.
3. وارد **Settings → Pages** شوید، منبع را روی **Deploy from a branch** و شاخه را روی `main` / `/ (root)` قرار دهید و **Save** بزنید.
4. پس از حدود ۱ دقیقه آدرس HTTPS شما آماده است: `https://<username>.github.io/atlas-studio-pwa/`

### روش B: Netlify (Drop)
1. فایل ZIP را استخراج کنید.
2. به [app.netlify.com/drop](https://app.netlify.com/drop) بروید و پوشه استخراج‌شده را روی صفحه بکشید و رها کنید.
3. بلافاصله یک آدرس HTTPS آماده دریافت می‌کنید.

### روش C: Vercel
1. پوشه پروژه را به یک مخزن GitHub متصل کنید یا با `vercel` CLI در همان پوشه دیپلوی کنید.
2. نیازی به هیچ تنظیم Build Command یا Output Directory نیست (Static).

---

## ۲) ساخت رایگان Google OAuth Web Client ID برای همگام‌سازی با درایو

1. وارد [Google Cloud Console](https://console.cloud.google.com/) شوید و یک پروژه جدید بسازید (مثلاً `Atlas Studio Sync`).
2. از مسیر **APIs & Services → Library** سرویس **Google Drive API** را جستجو و **Enable** کنید.
3. در بخش **OAuth consent screen**:
   - نوع را روی **External** بگذارید.
   - نام اپ را `Atlas Studio` وارد کنید و ایمیل پشتیبانی را بنویسید.
   - ایمیل خودتان را در بخش **Test users** اضافه کنید.
4. در بخش **Credentials → Create Credentials → OAuth client ID**:
   - گزینه **Web application** را انتخاب کنید.
   - در **Authorized JavaScript origins** دقیقاً دامنه محل دیپلوی را **بدون اسلش انتهایی** اضافه کنید:
     - مثال GitHub Pages: `https://<username>.github.io`
     - مثال Netlify: `https://<your-site>.netlify.app`
     - مثال تست محلی: `http://localhost:8000`
5. مقدار **Client ID** (شبیه `12345-abc.apps.googleusercontent.com`) را کپی کنید.
6. در تب **درایو** اپلیکیشن قرار دهید، روی **ذخیره Client ID** و سپس **اتصال به Google Drive** بزنید.

> **امنیت و دسترسی:** این اپ فقط از اسکوپ محدود `https://www.googleapis.com/auth/drive.file` استفاده می‌کند؛ یعنی تنها به فایل‌هایی دسترسی دارد که خودش در پوشه `Atlas_Studio/atlas_studio_state.json` می‌سازد.

---

## ۳) نصب روی گوشی اندروید (Chrome)

1. آدرس HTTPS اپ دیپلوی‌شده را در **Google Chrome** روی اندروید باز کنید.
2. منوی سه‌نقطه بالا را بزنید و گزینه **Add to Home screen / Install app** را انتخاب کنید.
3. آیکون `Atlas Studio` به صفحه اصلی گوشی اضافه می‌شود و مانند یک اپلیکیشن مستقل (Standalone) بدون نوار مرورگر و با پشتیبانی آفلاین باز می‌شود.

---

## ۴) استفاده از `atlas_studio_state.json` بین موبایل، لپ‌تاپ و ایجنت‌های کدنویسی

- **ذخیره‌سازی خودکار محلی:** تمام تغییرات شما حتی بدون اینترنت در `localStorage` گوشی/مرورگر ذخیره می‌شود.
- **همگام‌سازی درایو:** با زدن **ذخیره / همگام‌سازی همین حالا** فایل در پوشه `Atlas_Studio/atlas_studio_state.json` آپدیت می‌شود. روی دستگاه دوم کافی است روی **دریافت از Drive** بزنید.
- **تشخیص تعارض (Conflict Warning):** اگر فایل درایو جدیدتر از آخرین نسخه همگام‌شده دستگاه شما باشد، برنامه هشدار می‌دهد و انتخاب حفظ نسخه درایو یا بازنویسی را به شما می‌سپارد.
- **استفاده در ایجنت‌ها (Gemini Neon / Codex):** در تب **درایو** می‌توانید فایل JSON را دانلود و مستقیم در اختیار ایجنت قرار دهید، یا از دکمه **کپی تک‌ضربه‌ای پرامپت** داخل شیت هر کشور استفاده کنید که قوانین دائمی **Asset-First**، رندر **Colab T4 Cycles**، مدت **۶۰–۱۸۰ ثانیه @ 30fps** و سینک صدای **Python `pedalboard` + `FFmpeg`** را به‌صورت آماده شامل می‌شود.

---

## ۵) ساختار فایل‌های بسته

- `index.html` — پوسته اصلی راست‌به‌چپ فارسی با ۵ تب موبایل‌محور و Bottom Sheet
- `styles.css` — تم معماری گردویی تیره و کهربایی با فونت `Vazirmatn`
- `app.js` — نقشه تعاملی D3 + `world-atlas`، مدیریت تایل‌ها، سازنده `timeline_events.json` و مانیفست ویدیوی بلند
- `drive-sync.js` — همگام‌سازی واقعی با Google Identity Services و Drive REST API v3
- `manifest.json` — مانیفست نصب PWA
- `sw.js` — Service Worker برای کش آفلاین App Shell
- `icons/` — آیکون‌های `icon.svg`، `icon-192.png` و `icon-512.png`

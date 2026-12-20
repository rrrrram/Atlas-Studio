/* Atlas Studio v2 — Embedded Machine-Readable Pipeline Spec & State Schema */
(function(global){
  global.ATLAS_PIPELINE_SPEC = {
  "schemaVersion": "2.0.0",
  "project": "Atlas Studio",
  "projectFa": "اطلس زنده مینیاتوری",
  "documentType": "pipeline_spec",
  "updatedAt": "2026-12-20T00:00:00Z",
  "productConstraints": {
    "noPromptGeneratorInPwa": true,
    "noAgentDispatchUiInPwa": true,
    "neverLockCountryAsEpisodeOne": true,
    "durationSeconds": {
      "min": 60,
      "max": 180
    },
    "fps": 30,
    "frameCount": {
      "min": 1800,
      "max": 5400
    },
    "aspectRatio": "9:16",
    "orientation": "vertical"
  },
  "episodeStatuses": [
    {
      "id": "research",
      "labelFa": "پژوهش",
      "labelEn": "Research",
      "order": 1
    },
    {
      "id": "prototype",
      "labelFa": "نمونه اولیه",
      "labelEn": "Prototype",
      "order": 2
    },
    {
      "id": "codex",
      "labelFa": "کودکس / انیمیشن",
      "labelEn": "Codex",
      "order": 3
    },
    {
      "id": "colab_render",
      "labelFa": "رندر کولب T4",
      "labelEn": "Colab Render",
      "order": 4
    },
    {
      "id": "audio_sync",
      "labelFa": "سینک صدا",
      "labelEn": "Audio Sync",
      "order": 5
    },
    {
      "id": "published",
      "labelFa": "منتشر شده",
      "labelEn": "Published",
      "order": 6
    }
  ],
  "nodes": [
    {
      "id": "ssot-drive",
      "code": "SSOT",
      "layer": "infrastructure",
      "order": 0,
      "titleFa": "منبع حقیقت واحد — Google Drive",
      "titleEn": "Google Drive (Single Source of Truth)",
      "roleFa": "نگهداری مرکزی وضعیت تمام اپیزودها، پوشه‌های هر اپیزود، فایل‌های .blend، تکسچرها، صدای خشک و ویدیوی نهایی.",
      "subscriptionQuota": "فضای رایگان/اشتراکی Google Drive + محدودیت API استاندارد (scope: drive.file برای PWA)",
      "inputs": [
        "atlas_studio_state.json",
        "خروجی‌های متنی، JSON، PBR، .blend و صوتی هر گره"
      ],
      "outputs": [
        "Atlas_Studio/atlas_studio_state.json (دفتر کل مشترک کاربر و ایجنت‌ها)",
        "Atlas_Studio/episodes/<episode_id>/ (پوشه اختصاصی هر اپیزود)"
      ],
      "handoffContract": "هر ایجنت پیش از شروع باید نسخه فعلی atlas_studio_state.json را بخواند تا کشورها، دوره‌ها و پروفایل‌های ASMR تکراری نشوند و پس از اتمام مرحله خود، وضعیت و لینک‌ها را به‌روزرسانی کند.",
      "fallbacks": [
        "نگهداری کپی محلی در localStorage مرورگر و خروجی/ورودی دستی فایل JSON در صورت قطع اتصال OAuth یا آفلاین بودن."
      ],
      "guardrails": [
        "هیچ کشوری به‌عنوان اپیزود ۱ قفل نمی‌شود.",
        "به‌روزرسانی دفتر کل پس از اتمام هر اپیزود الزامی است."
      ],
      "dependsOn": [],
      "nextNodes": [
        "node-1",
        "node-2",
        "node-4",
        "node-5",
        "node-7"
      ]
    },
    {
      "id": "node-1",
      "code": "N1",
      "layer": "core",
      "order": 1,
      "titleFa": "Gemini App — حساب ۱ + Deep Research",
      "titleEn": "Gemini App (Account 1 + Deep Research)",
      "roleFa": "پژوهش عمیق تاریخی و معماری، ایده‌پردازی، عنوان‌گذاری، سناریوی اپیزود، روانشناسی ASMR و تعریف ۵ ستون رضایت مخاطب (5 Satisfaction Pillars).",
      "subscriptionQuota": "حساب ۱ Gemini + سهمیه روزانه/ماهانه Deep Research (جداسازی کامل از حساب ۲ برای حفظ سهمیه)",
      "inputs": [
        "قالب ثابت و قابل استفاده مجدد پرامپت مستر (Fixed Reusable Master Prompt Template)",
        "خلاصه کشورها و پروفایل‌های ASMR پوشش‌داده‌شده از atlas_studio_state.json"
      ],
      "outputs": [
        "research_dossier.json / research_dossier.md شامل عنوان، دوره تاریخی، جزئیات معماری، ۵ ستون رضایت و روانشناسی ASMR"
      ],
      "handoffContract": "خروجی ساختاریافته dossier را مستقیم تحویل Node 2 می‌دهد؛ بدون تکرار کشور یا دوره/پروفایل ASMR ثبت‌شده در دفتر کل.",
      "fallbacks": [
        "در صورت اتمام موقت سهمیه Deep Research، استفاده از جستجوی وب استاندارد Gemini روی حساب ۱ با همان ساختار dossier و ارجاعات تاییدشده."
      ],
      "guardrails": [
        "الزام به استفاده از قالب ثابت پرامپت مستر در هر اپیزود.",
        "بررسی عدم تکرار دوره و پروفایل ASMR از دفتر کل پیش از پژوهش."
      ],
      "dependsOn": [
        "ssot-drive"
      ],
      "nextNodes": [
        "node-2"
      ]
    },
    {
      "id": "node-2",
      "code": "N2",
      "layer": "core",
      "order": 2,
      "titleFa": "Gemini Agent — مدیر پروژه و هماهنگ‌کننده",
      "titleEn": "Gemini Agent (PM / Orchestrator / Handoff Writer)",
      "roleFa": "تبدیل پرونده پژوهش Deep Research به بسته‌های تحویل دقیق بین‌ابزاری (cross-tool handoffs)، نوشتن پرامپت‌های دقیق Nano Banana 3 و به‌روزرسانی زمینه دفتر کل.",
      "subscriptionQuota": "سهمیه استاندارد Gemini Agent / Workspace (سبک و متنی؛ بدون مصرف سهمیه Codex)",
      "inputs": [
        "research_dossier.json / .md از Node 1",
        "atlas_studio_state.json فعلی از Google Drive"
      ],
      "outputs": [
        "بسته تحویل مشخصات فنی برای Node 3، Node 4، Node 6a و Node 6b",
        "پرامپت‌های دقیق مرجع بصری و تکسچر PBR برای Nano Banana 3",
        "پیش‌نویس به‌روزرسانی وضعیت در atlas_studio_state.json"
      ],
      "handoffContract": "هر خروجی باید زمان هدف (۶۰ تا ۱۸۰ ثانیه / ۱٬۸۰۰ تا ۵٬۴۰۰ فریم @ 30fps عمودی ۹:۱۶)، فهرست متریال‌ها، نیازهای صوتی و چک‌لیست دارایی‌های CC0 را به‌صراحت مشخص کند.",
      "fallbacks": [
        "در صورت عدم دسترسی به فایل‌های درایو، بارگذاری دستی dossier و state JSON توسط کاربر برای تولید بسته‌های تحویل."
      ],
      "guardrails": [
        "حفاظت از سهمیه Codex با تفکیک دقیق وظایف آزمایشی برای Neon Tasks.",
        "تطابق الزامی مدت هدف با دروازه ۶۰ تا ۱۸۰ ثانیه."
      ],
      "dependsOn": [
        "node-1",
        "ssot-drive"
      ],
      "nextNodes": [
        "node-3",
        "node-4",
        "node-6a",
        "node-6b"
      ]
    },
    {
      "id": "node-3",
      "code": "N3",
      "layer": "core",
      "order": 3,
      "titleFa": "Google Flow / Nano Banana 3",
      "titleEn": "Google Flow / Nano Banana 3",
      "roleFa": "تولید مراجع بصری و کانسپت‌آرت معماری مینیاتوری به‌همراه تکسچرهای سفارشی PBR با رزولوشن 2K تا 8K برای متریال‌های بلندر.",
      "subscriptionQuota": "سهمیه تولید تصویر Google Flow / Nano Banana 3 (مصرف هدفمند فقط برای متریال‌های کلیدی و مرجع نهایی)",
      "inputs": [
        "پرامپت‌های دقیق بصری و فهرست تکسچرهای PBR از Node 2"
      ],
      "outputs": [
        "تصاویر مرجع و کانسپت نمای عمودی ۹:۱۶",
        "نقشه‌های PBR سفارشی 2K–8K (Base Color / Roughness / Normal و...) برای Blender"
      ],
      "handoffContract": "نام‌گذاری استاندارد بر اساس متریال و اپیزود، ذخیره در پوشه اپیزود روی Google Drive جهت اتصال در Node 5.",
      "fallbacks": [
        "استفاده از تکسچرهای رایگان CC0 در Poly Haven یا تولید رویه‌ای (Procedural) داخل Blender در صورت اتمام سهمیه یا افت کیفیت tileability."
      ],
      "guardrails": [
        "اولویت با تکسچرهای CC0 آماده برای متریال‌های عمومی؛ Nano Banana 3 فقط برای تکسچرهای امضادار و مرجع بصری."
      ],
      "dependsOn": [
        "node-2"
      ],
      "nextNodes": [
        "node-5"
      ]
    },
    {
      "id": "node-4",
      "code": "N4",
      "layer": "core",
      "order": 4,
      "titleFa": "Gemini App — حساب ۲ / Neon Tasks",
      "titleEn": "Gemini App (Account 2 / Neon Tasks)",
      "roleFa": "آزمایش‌های ارزان و اولیه، جستجو و جمع‌آوری دارایی‌های CC0/GLB از وب (قانون Asset-First) و ساخت بلاک‌اوت ساختاری اولیه در بلندر.",
      "subscriptionQuota": "حساب ۲ Gemini / Neon Tasks (مصرف آزادتر برای آزمون‌وخطا، جهت محافظت کامل از سهمیه محدود Codex)",
      "inputs": [
        "بسته مشخصات فنی و چک‌لیست دارایی از Node 2",
        "منابع CC0 وب (Poly Haven، Quaternius و...)"
      ],
      "outputs": [
        "فایل اولیه early_blockout.blend",
        "خلاصه پرامپت آزمایش‌شده و لیست دارایی‌های تاییدشده برای Codex"
      ],
      "handoffContract": "تحویل بلاک‌اوت تمیز با مقیاس صحیح، نام‌گذاری منظم آبجکت‌ها و خلاصه تست‌شده به Node 5 تا Codex مستقیم روی کیفیت نهایی تمرکز کند.",
      "fallbacks": [
        "برای آبجکت‌های نادر و تک‌نسخه که به‌صورت CC0 پیدا نمی‌شوند، ارجاع کنترل‌شده به Backup Node (3x Hunyuan Free Accounts)."
      ],
      "guardrails": [
        "قانون Asset-First پیش از رفتن به سراغ Hunyuan.",
        "جذب تمام آزمون‌وخطای اولیه در Neon Tasks برای محافظت از سهمیه Codex."
      ],
      "dependsOn": [
        "node-2",
        "ssot-drive"
      ],
      "nextNodes": [
        "node-5",
        "backup-hunyuan"
      ]
    },
    {
      "id": "backup-hunyuan",
      "code": "BK",
      "layer": "backup",
      "order": 4.5,
      "titleFa": "گره پشتیبان — ۳ حساب رایگان Hunyuan",
      "titleEn": "Backup Node — 3x Hunyuan Free Accounts",
      "roleFa": "تولید مدل سه‌بعدی پشتیبان صرفاً برای آیتم‌های نادر و منحصر‌به‌فرد که نسخه CC0 آماده آن‌ها در وب یافت نمی‌شود.",
      "subscriptionQuota": "مجموعاً ۳ حساب رایگان Hunyuan = ۱۵ تولید مدل سه‌بعدی در روز (۵ تولید/حساب)",
      "inputs": [
        "تصویر مرجع یا شرح دقیق تک‌پراپ از Node 3 / Node 4 پس از رد شدن جستجوی CC0"
      ],
      "outputs": [
        "فایل GLB/OBJ خام نیازمند پاکسازی مش و UV در Blender"
      ],
      "handoffContract": "بررسی توپولوژی، مقیاس و متریال پیش از ورود به early_blockout.blend یا صحنه نهایی Codex.",
      "fallbacks": [
        "مدل‌سازی ساده حجمی/رویه‌ای در Blender در صورت اتمام سهمیه روزانه ۱۵ مدل یا کیفیت مش نامناسب."
      ],
      "guardrails": [
        "فقط به‌عنوان پشتیبان برای پراپ‌های نادر — اجرای قانون Asset-First پیش از مصرف سهمیه الزامی است."
      ],
      "dependsOn": [
        "node-4"
      ],
      "nextNodes": [
        "node-5"
      ]
    },
    {
      "id": "node-5",
      "code": "N5",
      "layer": "core",
      "order": 5,
      "titleFa": "ChatGPT Plus / Codex (GPT-6.3 Astra)",
      "titleEn": "ChatGPT Plus / Codex (GPT-6.3 Astra)",
      "roleFa": "انیمیشن نهایی، کارگردانی دوربین عمودی ۹:۱۶، ترکیب تکسچرهای PBR و متریال‌ها با دارایی‌ها، نورپردازی نهایی و استخراج تایم‌لاین دقیق رویدادهای صوتی.",
      "subscriptionQuota": "سهمیه اشتراکی ۵ ساعته و هفتگی ChatGPT Plus / Codex — ظرفیت واقعی تقریباً ۳ تا ۴ اپیزود در هفته",
      "inputs": [
        "early_blockout.blend و خلاصه تست‌شده از Node 4",
        "تکسچرهای 2K–8K PBR و مراجع بصری از Node 3",
        "مدل‌های نادر (در صورت نیاز) از Backup Node"
      ],
      "outputs": [
        "final_scene.blend (صحنه آماده رندر Cycles در کولب)",
        "timeline_events.json (شامل frame، material، intensity و pan برای هر strike/snap/slide)"
      ],
      "handoffContract": "خروجی باید شامل تعداد فریم بین ۱٬۸۰۰ تا ۵٬۴۰۰ (۶۰ تا ۱۸۰ ثانیه @ 30fps عمودی ۹:۱۶) و فایل timeline_events.json معتبر بدون فریم خارج از محدوده باشد.",
      "fallbacks": [
        "اگر سهمیه ۵ ساعته یا هفتگی پر شد، انتظار تا بازنشانی پنجره سهمیه و انجام پیش‌پردازش، پاکسازی دارایی‌ها و آماده‌سازی اسکریپت‌ها در Node 4 (Neon Tasks)."
      ],
      "guardrails": [
        "ورود به Codex فقط با بلاک‌اوت تاییدشده از Neon Tasks.",
        "دروازه حداقل مدت زمان: حداقل ۶۰ ثانیه (۱٬۸۰۰ فریم).",
        "ثبت دقیق frame/material/intensity/pan در timeline_events.json."
      ],
      "dependsOn": [
        "node-3",
        "node-4",
        "backup-hunyuan"
      ],
      "nextNodes": [
        "node-7"
      ]
    },
    {
      "id": "node-6a",
      "code": "N6a",
      "layer": "audio",
      "order": 6,
      "titleFa": "Google Flow Music — Lyria 4",
      "titleEn": "Google Flow Music (Lyria 4, 48 kHz Stereo)",
      "roleFa": "تولید موسیقی زمینه/امبینت زمان‌بندی‌شده و سانداسکیپ‌های تکامل‌یابنده (نه ضربات خشک و دقیق‌فریم ASMR).",
      "subscriptionQuota": "48 kHz stereo، مدت هر خروجی بین ۴۵ ثانیه تا ۵ دقیقه — تحت شرایط پیش‌نمایش Google Labs",
      "inputs": [
        "بریف حال‌وهوای تاریخی، مدت زمان هدف (۶۰–۱۸۰ ثانیه) و نقاط اوج احساسی از Node 2"
      ],
      "outputs": [
        "فایل صوتی امبینت/موسیقی زمینه 48 kHz استریو (WAV/FLAC) برش‌خورده و هماهنگ با بازه اپیزود"
      ],
      "handoffContract": "تحویل به Node 7 فقط به‌عنوان لایه پس‌زمینه (bed/atmosphere) با تراز صدای پایین‌تر از لایه ASMR فولی.",
      "fallbacks": [
        "استفاده از کتابخانه‌های موسیقی امبینت بدون حق کپی‌رایت تاییدشده برای یوتیوب (مانند YouTube Audio Library) در صورت ابهام لایسنس تجاری."
      ],
      "guardrails": [
        "هرگز به‌جای ضربات خشک فریم‌دقیق ASMR استفاده نشود.",
        "هشدار لایسنس: پیش از مانیتایز یوتیوب، شرایط استفاده تجاری Google Labs preview بررسی و تایید شود."
      ],
      "caveat": "بررسی لایسنس استفاده تجاری برای مانیتایز یوتیوب (شرایط پیش‌نمایش Google Labs)",
      "dependsOn": [
        "node-2"
      ],
      "nextNodes": [
        "node-7"
      ]
    },
    {
      "id": "node-6b",
      "code": "N6b",
      "layer": "audio",
      "order": 6.1,
      "titleFa": "Antigravity / Gemini Helium — یابنده دارایی ASMR",
      "titleEn": "Antigravity / Gemini Helium (ASMR Asset Finder)",
      "roleFa": "شناسایی، دانلود و سازمان‌دهی مجموعه‌ها و کتابخانه‌های قوی صدای خشک و واقعی ASMR فولی متناسب با متریال‌های هر اپیزود.",
      "subscriptionQuota": "سهمیه ابزار جستجو/اتوماسیون Antigravity / Gemini Helium + منابع فولی رایگان (CC0 / CC-BY)",
      "inputs": [
        "پروفایل متریال‌ها و فهرست صداهای موردنیاز اپیزود از Node 2 و Node 5"
      ],
      "outputs": [
        "پوشه سازمان‌دهی‌شده فولی خشک واقعی (چوب، سنگ، سفال، پارچه، فلز و...) با متادیتای لایسنس"
      ],
      "handoffContract": "دسته‌بندی‌شده بر اساس material و action (strike/snap/slide) تا اسکریپت Python در Node 7 مستقیم روی timeline_events.json نگاشت کند.",
      "fallbacks": [
        "تکمیل صداهای مفقود از بانک‌های Freesound / BigSoundBank با ثبت دقیق منبع و لایسنس."
      ],
      "guardrails": [
        "اولویت با صدای خشک (dry) و واقعی بدون ریورب اضافی جهت پردازش دقیق با pedalboard.",
        "پرهیز از تکرار پروفایل صوتی یکسان در اپیزودهای متوالی."
      ],
      "dependsOn": [
        "node-2"
      ],
      "nextNodes": [
        "node-7"
      ]
    },
    {
      "id": "node-7",
      "code": "N7",
      "layer": "core",
      "order": 7,
      "titleFa": "Antigravity / Gemini Helium — مدیر رندر کولب T4 و خروجی نهایی",
      "titleEn": "Antigravity / Gemini Helium (Colab T4 Manager & Render Lead)",
      "roleFa": "بسته‌بندی final_scene.blend، مدیریت نوت‌بوک رایگان Google Colab T4، اجرای رندر Cycles و سینک خودکار ASMR با Python (pedalboard + FFmpeg) بر اساس timeline_events.json.",
      "subscriptionQuota": "۲ حساب رایگان Google Colab T4 (توجه: پلن Jio دارای ۰ واحد CCU است و برای T4 تضمینی استفاده نمی‌شود)",
      "inputs": [
        "final_scene.blend و timeline_events.json از Node 5",
        "لایه موسیقی امبینت از Node 6a",
        "کتابخانه فولی خشک ASMR از Node 6b"
      ],
      "outputs": [
        "ویدیوی نهایی عمودی ۹:۱۶ با نرخ 30fps و مدت ۶۰–۱۸۰ ثانیه (۱٬۸۰۰–۵٬۴۰۰ فریم)",
        "گزارش QA پس از رندر (متریال و نورپردازی) و آپدیت وضعیت Published در atlas_studio_state.json"
      ],
      "handoffContract": "ذخیره خروجی نهایی و لینک‌های درایو در atlas_studio_state.json و عبور از چک‌لیست کنترل کیفیت Helium پیش از انتشار.",
      "fallbacks": [
        "چک‌پوینت فریم‌به‌فریم روی Google Drive و جابه‌جایی به حساب دوم Colab در صورت قطع نشست یا سقف مصرف T4.",
        "رندر رزولوشن/نمونه‌برداری بهینه‌تر همراه با denoising در Cycles در صورت محدودیت زمان جلسه."
      ],
      "guardrails": [
        "اجرای QA پس از رندر برای متریال و نورپردازی توسط Helium.",
        "اعتبارسنجی نهایی مدت ۶۰ تا ۱۸۰ ثانیه (۱٬۸۰۰ تا ۵٬۴۰۰ فریم @ 30fps، ۹:۱۶).",
        "ثبت اجباری در دفتر کل atlas_studio_state.json پس از تکمیل اپیزود."
      ],
      "dependsOn": [
        "node-5",
        "node-6a",
        "node-6b",
        "ssot-drive"
      ],
      "nextNodes": [
        "ssot-drive"
      ]
    },
    {
      "id": "core-stack",
      "code": "STK",
      "layer": "infrastructure",
      "order": 8,
      "titleFa": "پشته سخت‌افزار و هسته رایگان",
      "titleEn": "Hardware / Core Free Stack",
      "roleFa": "زیرساخت رایگان و استاندارد اجرا در سراسر پایپ‌لاین تولید و پردازش صدا/تصویر.",
      "subscriptionQuota": "۱۰۰٪ رایگان و متن‌باز (به‌جز فضای ذخیره‌سازی انتخابی Drive)",
      "inputs": [
        "فایل‌های صحنه .blend، نقشه‌های PBR، timeline_events.json و فایل‌های صوتی خام"
      ],
      "outputs": [
        "رندر Cycles، صداپردازی و میکس دیجیتال، ماکس ویدیوی نهایی و ذخیره‌سازی مشترک"
      ],
      "handoffContract": "نسخه‌گذاری یکسان در نوت‌بوک‌های Colab و محیط اجرای محلی/ایجنت‌ها برای جلوگیری از ناسازگاری فایل.",
      "fallbacks": [
        "فریز کردن نسخه Blender 5.x و کتابخانه‌های pedalboard/FFmpeg در اسکریپت راه‌اندازی Colab."
      ],
      "guardrails": [
        "Blender 5.x + Cycles",
        "Python (pedalboard + FFmpeg)",
        "Google Drive (SSOT)"
      ],
      "dependsOn": [],
      "nextNodes": [
        "node-4",
        "node-5",
        "node-7"
      ]
    }
  ],
  "qaGates": [
    {
      "id": "qa-neon-before-codex",
      "titleFa": "جذب آزمون‌وخطا در Neon Tasks پیش از Codex",
      "targetNode": "node-4 -> node-5",
      "severity": "critical",
      "rule": "هیچ تسک آزمایشی یا بلاک‌اوت تأییدنشده‌ای نباید وارد Codex شود تا سهمیه مشترک ۵ ساعته/هفتگی (حدود ۳–۴ اپیزود در هفته) حفظ شود."
    },
    {
      "id": "qa-asset-first",
      "titleFa": "قانون Asset-First پیش از Hunyuan",
      "targetNode": "node-4 -> backup-hunyuan",
      "severity": "high",
      "rule": "ابتدا باید منابع CC0/GLB وب بررسی شوند؛ ۳ حساب رایگان Hunyuan (۱۵ تولید/روز) فقط برای پراپ‌های نادر است."
    },
    {
      "id": "qa-duration-gate",
      "titleFa": "دروازه حداقل و حداکثر مدت زمان (۶۰ تا ۱۸۰ ثانیه)",
      "targetNode": "node-5 & node-7 & ledger",
      "severity": "critical",
      "rule": "هر اپیزود باید دقیقاً بین ۶۰ تا ۱۸۰ ثانیه (۱٬۸۰۰ تا ۵٬۴۰۰ فریم @ 30fps، عمودی ۹:۱۶) باشد."
    },
    {
      "id": "qa-lyria-license",
      "titleFa": "هشدار لایسنس تجاری Google Flow Music",
      "targetNode": "node-6a",
      "severity": "warning",
      "rule": "Lyria 4 برای موسیقی امبینت است (نه ASMR خشک). پیش از مانیتایز یوتیوب، شرایط پیش‌نمایش Google Labs بررسی شود."
    },
    {
      "id": "qa-helium-render",
      "titleFa": "کنترل کیفیت متریال و نورپردازی پس از رندر",
      "targetNode": "node-7",
      "severity": "high",
      "rule": "پیش از علامت‌گذاری به‌عنوان Published، فریم‌های رندر‌شده از نظر صحت متریال PBR، نورپردازی و همزمانی ASMR توسط Helium بررسی می‌شوند."
    },
    {
      "id": "qa-ledger-sync",
      "titleFa": "به‌روزرسانی دفتر کل پس از هر اپیزود",
      "targetNode": "ssot-drive",
      "severity": "critical",
      "rule": "پس از اتمام هر اپیزود، کشور، مدت، تعداد فریم، دوره تاریخی، پروفایل ASMR و لینک‌های .blend و ویدیوی نهایی باید در atlas_studio_state.json ثبت شوند."
    }
  ]
};
  global.ATLAS_STATE_SCHEMA = {
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://atlas-studio.local/schemas/atlas_studio_state.schema.json",
  "title": "Atlas Studio Ledger State Schema (v2)",
  "description": "Shared single source of truth schema between user and AI agents for Atlas_Studio/atlas_studio_state.json. Strictly enforces 60-180s (1,800-5,400 frames @ 30fps, 9:16 vertical) and never locks any country as Episode 1.",
  "type": "object",
  "required": [
    "schemaVersion",
    "updatedAt",
    "constraints",
    "episodes"
  ],
  "properties": {
    "schemaVersion": {
      "type": "string",
      "const": "2.0.0"
    },
    "updatedAt": {
      "type": "string",
      "format": "date-time"
    },
    "constraints": {
      "type": "object",
      "required": [
        "minDurationSec",
        "maxDurationSec",
        "fps",
        "aspectRatio",
        "lockedEpisodeOne"
      ],
      "properties": {
        "minDurationSec": {
          "type": "integer",
          "const": 60
        },
        "maxDurationSec": {
          "type": "integer",
          "const": 180
        },
        "minFrames": {
          "type": "integer",
          "const": 1800
        },
        "maxFrames": {
          "type": "integer",
          "const": 5400
        },
        "fps": {
          "type": "integer",
          "const": 30
        },
        "aspectRatio": {
          "type": "string",
          "const": "9:16"
        },
        "lockedEpisodeOne": {
          "type": "null"
        }
      }
    },
    "episodes": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "id",
          "countryCode",
          "countryNameEn",
          "countryNameFa",
          "title",
          "status",
          "durationSec",
          "frames",
          "fps",
          "aspectRatio"
        ],
        "properties": {
          "id": {
            "type": "string",
            "minLength": 1
          },
          "episodeNumber": {
            "type": [
              "integer",
              "null"
            ],
            "minimum": 1
          },
          "countryCode": {
            "type": "string",
            "description": "ISO 3166-1 numeric 3-digit code matching world-atlas TopoJSON (e.g. '364', '380', '392')"
          },
          "countryNameEn": {
            "type": "string"
          },
          "countryNameFa": {
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "era": {
            "type": "string",
            "description": "Historical era / architectural period covered"
          },
          "asmrProfile": {
            "type": "string",
            "description": "Primary dry foley / ASMR sound profile covered (avoid repeating)"
          },
          "status": {
            "type": "string",
            "enum": [
              "research",
              "prototype",
              "codex",
              "colab_render",
              "audio_sync",
              "published"
            ]
          },
          "durationSec": {
            "type": "integer",
            "minimum": 60,
            "maximum": 180
          },
          "frames": {
            "type": "integer",
            "minimum": 1800,
            "maximum": 5400
          },
          "fps": {
            "type": "integer",
            "const": 30
          },
          "aspectRatio": {
            "type": "string",
            "const": "9:16"
          },
          "blendUrl": {
            "type": "string",
            "description": "Google Drive link to .blend file"
          },
          "videoUrl": {
            "type": "string",
            "description": "Google Drive or YouTube link to final rendered video"
          },
          "dossierUrl": {
            "type": "string",
            "description": "Optional link to Deep Research dossier"
          },
          "notes": {
            "type": "string"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      }
    }
  }
};
})(window);

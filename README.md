# ملوفینو پلتفرم موسیقی و ویدیو تجربه لذت بخش موسیقی

پوسته نیتیو سایت <https://melofino.com/> با Tauri v2. هر پوش به شاخه `main` فایل‌های نصبی را می‌سازد.

## هر پلتفرم چه چیزی می‌دهد

| پلتفرم | فایل نصب | آماده انتشار |
| --- | --- | --- |
| اندروید | `app-release.apk` (نصب مستقیم) | `.aab` برای گوگل‌پلی |
| iOS | `.ipa` امضاشده (ad-hoc) | نصب مستقیم روی آی‌فون ثبت‌شده |
| ویندوز | `.msi` / `.exe` | نسخه پرتابل |
| مک | `.dmg` | بسته `.app` |
| لینوکس | `.deb`، `.rpm`، `.AppImage` | همان فایل‌ها |

هر بیلد یک Release با نام `build-<شماره>` می‌سازد که فایل همه سیستم‌ها با نام ثابت داخل آن است.
آدرس مستقیم هر فایل `https://github.com/<user>/<repo>/releases/latest/download/<file-name>` است:
`app-release.apk`، `app-ios.ipa`، `app-windows.msi`، `app-macos.dmg`، `app-linux.deb`،
`app-linux.AppImage`، `app-release.aab`. بقیه فایل‌ها در **Actions → Artifacts** هستند.

## شروع

1. این پوشه را در یک ریپوی گیت‌هاب (شاخه `main`) بریز.
2. تب **Actions** → workflow «Build apps» → **Run workflow**.
3. بعد از پایان بیلد، APK را از **Releases** بگیر: آدرس مستقیم آن
   `https://github.com/<user>/<repo>/releases/latest/download/app-release.apk` است.

## کلیدهای امضا (Secrets)

**Settings → Secrets and variables → Actions → New repository secret**

| نام | مقدار |
| --- | --- |
| `KEYSTORE_BASE64` | فایل keystore به صورت base64 |
| `KEYSTORE_PASSWORD` | رمز keystore |
| `KEY_ALIAS` | `upload` |
| `KEY_PASSWORD` | رمز کلید |
| `APPLE_CERTIFICATE_BASE64` | گواهی p12 اپل (base64) |
| `APPLE_CERTIFICATE_PASSWORD` | رمز گواهی |
| `APPLE_TEAM_ID` | شناسه تیم اپل |
| `APPLE_PROVISIONING_PROFILE_BASE64` | پروفایل پروویژنینگ (base64) |

ساخت keystore:

    keytool -genkey -v -keystore android-release.keystore -alias upload \
      -keyalg RSA -keysize 2048 -validity 10000
    base64 -w 0 android-release.keystore > keystore.b64

بدون این کلیدها، بیلد یک کلید می‌سازد و در کش اکشن‌ها نگه می‌دارد تا نسخه‌های بعدی روی همان نصب شوند.
کلید را نگه دار: هر آپدیت باید با همان کلید امضا شود.

## نصب روی اندروید

1. فایل APK را از Releases دانلود و روی گوشی باز کن.
2. اگر اندروید اجازه نصب از این منبع را خواست، اجازه بده.
3. اگر پیام «App not installed» آمد، نسخه قبلی اپ را پاک کن (امضای متفاوت).

## iOS

بدون گواهی اپل، نسخه شبیه‌ساز ساخته می‌شود (یعنی پروژه سالم است). با اضافه کردن چهار Secret
اپل، فایل `.ipa` امضاشده با روش ad-hoc ساخته و آپلود می‌شود؛ همین فایل مستقیم روی آی‌فون نصب
می‌شود و به App Store نیازی نیست، به شرطی که UDID دستگاه در حساب Apple Developer ثبت شده باشد
(هر سال حداکثر ۱۰۰ دستگاه). صفحه نصب اپ در اپ‌ساز، لینک نصب مستقیم (OTA) را خودش می‌سازد.

## آیکون و رنگ

آیکون، رنگ و نام از تنظیمات اپ در اپ‌ساز می‌آید و در هر بیلد از نو ساخته می‌شود:

| فایل | کار |
| --- | --- |
| `scripts/make-icons.mjs` | آیکون را دانلود و برای همه پلتفرم‌ها می‌سازد |
| `scripts/make-splash.mjs` | تصویر اسپلش را در صفحه راه‌اندازی می‌گذارد |
| `scripts/android-safe-area.mjs` | حاشیه امن اندروید: محتوا زیر نوتیف و دکمه‌های پایین نمی‌رود |
| `src-tauri/scripts/splash-init.js` | صفحه راه‌اندازی: رنگ پس‌زمینه، تصویر و متن |
| `src-tauri/scripts/media-notification.js` | نوتیف پخش: اسم آهنگ خط اول، هنرمند خط دوم |

آیکون باید PNG مربع و حداقل ۱۰۲۴×۱۰۲۴ باشد.

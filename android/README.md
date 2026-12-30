# بستهٔ اندروید دوراتو

تنظیمات ساخت TWA در `twa-manifest.json` نگهداری می‌شوند. دامنهٔ برنامه `dorato.fpna.ir` است. پیش از اولین انتشار، شناسهٔ پیشنهادی `ir.fpna.dorato` را با شناسهٔ ثبت‌شده در استورها تطبیق دهید. برای هر انتشار اندروید، `appVersionCode` را افزایش دهید.

برای بررسی نصب و حالت آفلاین PWA روی کامپیوتر، از ریشهٔ ریپو `npm run build` و بعد `npm run preview` را اجرا کنید. پس از باز کردن صفحه روی localhost، اجازه دهید Service Worker فعال شود و سپس اتصال را قطع و همان صفحه را دوباره بارگذاری کنید.

وب‌اپ نصب‌شده و TWA از `/app/` شروع می‌کنند. معرفی برای کاربر واردشده رد می‌شود. Service Worker فقط تصویرهای نسخه‌بندی‌شدهٔ معرفی را در Cache Storage خودش ذخیره می‌کند. بعد از نمایش اولین تصویر، تصویرهای مرحله‌های بعدی در پس‌زمینه آماده می‌شوند. در حالت صرفه‌جویی داده، تصویرها هنگام رسیدن به هر مرحله درخواست می‌شوند. با فعال‌شدن نسخهٔ جدید، کش قدیمی معرفی پاک می‌شود.

پس از فعال‌شدن Service Worker، صفحهٔ عمومی قطع اتصال دکمهٔ تلاش دوباره را نمایش می‌دهد. پروفایل آفلاین در مسیر پروفایل و چک‌لیست‌های ذخیره‌شده در مسیر اکیپ‌ها یا چک‌لیست همان اکیپ در دسترس‌اند. از چک‌لیست‌هایی که آنلاین دریافت شده‌اند، فقط عنوان و وضعیت حداکثر ۱۰۰ مورد از هر کدام از پنج اکیپ اخیر، تا ۲۴ ساعت در حافظهٔ محلی همان مرورگر می‌ماند. این نسخه با زمان آخرین دریافت و به‌صورت فقط‌خواندنی برای همان حساب نمایش داده می‌شود. خروج یا تعویض حساب آن را پاک می‌کند. محتوای مالی، پاسخ‌های API، صفحه‌ها و پیوست‌ها در کش Service Worker ذخیره نمی‌شوند.

اگر استقرار PWA باید برگردانده شود، در همان آدرس `/sw.js` یک Service Worker جایگزین منتشر کنید که هنگام نصب `skipWaiting()` و هنگام فعال‌شدن `registration.unregister()` را اجرا کند. حذف فایل از سرور، Worker موجود در مرورگر کاربران را غیرفعال نمی‌کند.

## ساخت APK و AAB

ابتدا نسخهٔ وب این شاخه را روی دامنهٔ اصلی مستقر کنید تا manifest و هر دو آیکون PNG در دسترس Bubblewrap باشند. ساخت اندروید به JDK 17 و Android SDK نیاز دارد. پروژهٔ تولیدی و فایل‌های خروجی در `android/build.local` قرار می‌گیرند.

از ریشهٔ ریپو اجرا کنید.

```sh
mkdir android/build.local
cd android/build.local
npx --yes --package @bubblewrap/cli@1.28.1 -- bubblewrap update --manifest=../twa-manifest.json --skipVersionUpgrade
node ../../scripts/prepare-twa-splash.mjs
npx --yes --package @bubblewrap/cli@1.28.1 -- bubblewrap build --manifest=../twa-manifest.json
```

دستور ساخت به‌صورت پیش‌فرض از `dorato-release.jks` در پوشهٔ جاری و alias برابر `dorato` استفاده می‌کند. برای کلید موجود می‌توانید `--signingKeyPath` و `--signingKeyAlias` را به دستور ساخت بدهید. Bubblewrap رمزها را هنگام ساخت درخواست می‌کند. خروجی امضاشده شامل `app-release-signed.apk` و `app-release-bundle.aab` است. فایل keystore را خارج از کنترل نسخه نگه دارید.

## اتصال دامنه به اپ

از گواهی امضای APK نصب‌شده، اثر انگشت SHA-256 را بردارید. برای نسخهٔ Google Play که با Play App Signing توزیع می‌شود، اثر انگشت **App signing key certificate** را از Play Console بگیرید. اگر استورها با گواهی‌های متفاوت توزیع می‌کنند، همهٔ اثر انگشت‌های مورد تأیید را در یک اجرا وارد کنید.

از ریشهٔ ریپو اجرا کنید و مقدار نمونه را با اثر انگشت واقعی جایگزین کنید.

```sh
npm run twa:assetlinks -- "<SHA-256 certificate fingerprint>"
```

دستور فایل `public/.well-known/assetlinks.json` را می‌سازد. آن را همراه نسخهٔ وب منتشر کنید و بررسی کنید که آدرس زیر مستقیم با وضعیت `200` و نوع `application/json` پاسخ دهد.

```sh
curl -i https://dorato.fpna.ir/.well-known/assetlinks.json
adb shell pm verify-app-links --re-verify ir.fpna.dorato
adb shell pm get-app-links ir.fpna.dorato
```

برای تأیید App Links روی دامنهٔ اصلی، APK انتشار را نصب کنید. فایل Asset Links دامنه با شناسه و گواهی نسخهٔ انتشار تطابق دارد. اجرای بدون نوار مرورگر، ورود گوگل و بازگشت از آن، لینک دعوت `/join/…`، دکمهٔ بازگشت، و نمایش صفحهٔ آفلاین را روی گوشی بررسی کنید.

- [مستندات ساخت Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap/tree/v1.28.1/packages/cli)
- [مستندات تأیید دامنه برای Android App Links](https://developer.android.com/training/app-links/configure-assetlinks)

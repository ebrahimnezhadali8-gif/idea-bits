# IdeaBits

**[Live gallery](https://ebrahimnezhadali8-gif.github.io/idea-bits/)** · **[Try Toman Stack](https://ebrahimnezhadali8-gif.github.io/idea-bits/#/toman-stack)**

A collection of interactive React components. Each folder under `ideas/` contains the source, local assets and usage instructions for one component.

## Toman Stack

[Component and copy guide](./ideas/toman-stack/README.md) · [Source](./ideas/toman-stack/)

Type a Toman amount using Persian, Arabic or Latin digits. Increasing the amount scatters notes across the card. They drift out of view while the stack stays beside the input. Try sending during the animation to clear the card.

## اجرای دمو

با Node.js نسخه‌ی ۲۲٫۱۲ یا جدیدتر، در ریشه‌ی پروژه اجرا کنید.

```sh
npm ci
npm run dev
```

آدرس محلی چاپ‌شده در ترمینال را باز کنید. از منوی کنار IdeaBits کامپوننت را انتخاب کنید. مسیر مستقیم اولین دمو `#/toman-stack` است. در بخش «راهنمای استفاده» می‌توانید فقط پوشه‌ی همان کامپوننت را به صورت ZIP بگیرید.

برای ساخت و بررسی نسخه‌ی نهایی از دستورهای زیر استفاده کنید.

```sh
npm run build
npm run preview
```

برای استفاده در پروژه‌ی خودتان [راهنمای فارسی Toman Stack](./ideas/toman-stack/README.md) را ببینید. دکمه‌ی ارسال در دمو صرفاً انیمیشن را اجرا می‌کند.

## افزودن کامپوننت

سورس، استایل، تصاویر و راهنما را در پوشه‌ی `ideas/<slug>/` قرار دهید. در [فهرست گالری](./src/gallery.tsx) مشخصات، پیش‌نمایش، دستور نصب و مثال استفاده را اضافه کنید. مقدار `slug` باید دقیقاً نام پوشه باشد. گالری از این نام برای مسیر دمو و ساخت فایل ZIP استفاده می‌کند.

## انتشار گالری در GitHub Pages

۱. پس از ایجاد مخزن، در بخش **Settings → Pages → Build and deployment** گزینه‌ی **GitHub Actions** را برای Source انتخاب کنید.

۲. با پوش روی شاخه‌ی `main` یا اجرای دستی **Deploy IdeaBits gallery** در تب Actions، [گردش کار انتشار](./.github/workflows/pages.yml) نسخه‌ی نهایی را می‌سازد و پوشه‌ی `dist` را منتشر می‌کند.

۳. لینک خروجی مرحله‌ی Deploy را در بخش Website مخزن قرار دهید. برای لینک مستقیم به دمو، `#/toman-stack` را به انتهای آدرس گالری بعد از اسلش اضافه کنید. با باز کردن مستقیم این لینک یا رفرش صفحه، همان کامپوننت نمایش داده می‌شود.

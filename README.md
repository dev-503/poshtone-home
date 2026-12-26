# پشتوان (poshtone.ir) — Cloudflare Workers

`worker.js` فرم تماس (`POST /api/contact`) را جواب می‌دهد و بقیه از `dist` سرو می‌شود.

## فرم تماس
`npx wrangler kv namespace create LEADS` و سپس فعال کردن `kv_namespaces` در `wrangler.toml`.

## انتشار
`npx wrangler deploy`

## ساخت دوباره از `src`
مخزن Kashi را کلون و پکیج‌های tokens و icons را بسازید، سپس:
`python3 src/gen.py && KASHI_DIR=/path/to/kashi node src/build.mjs`

`build.mjs` فایل‌های `dist` را بازنویسی می‌کند.

## منابع
کامپوننت‌ها و آیکون‌ها: Kashi UI (MIT) · فونت: Vazirmatn (OFL)

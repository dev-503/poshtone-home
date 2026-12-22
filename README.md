# پشتوان (poshtone.ir) — Cloudflare Workers

`worker.js` مسیرهای `/api/*` را جواب می‌دهد و بقیه از `dist` سرو می‌شود.

## راه‌اندازی فروش
1. ساخت دیتابیس: `npx wrangler d1 create poshtone-shop`
2. ساخت جدول: `npx wrangler d1 execute poshtone-shop --remote --file=schema.sql`
3. در `wrangler.toml` چهار خط `d1_databases` را فعال کنید و `database_id` را بگذارید.
4. قیمت‌ها (تومان) را در `src/catalog.js` وارد کنید.
5. انتشار: `npx wrangler deploy`
6. پرداخت آنلاین: `npx wrangler secret put ZARINPAL_MERCHANT_ID`

تا وقتی مرچنت کد ثبت نشده یا محصولی در سبد قیمت ندارد، سفارش بدون پرداخت ثبت می‌شود.
برای آزمایش درگاه، secret با نام `ZARINPAL_SANDBOX` و مقدار `1` بسازید و پیش از فروش واقعی حذفش کنید.

## دیدن سفارش‌ها
`npx wrangler d1 execute poshtone-shop --remote --command "SELECT code,status,total,name,phone,items,ref_id,created_at FROM orders ORDER BY created_at DESC LIMIT 50"`

فقط سفارش‌های `paid` پرداخت‌شده‌اند. تحویل محصول دستی است.

## API
| مسیر | کار |
|---|---|
| `GET /api/catalog` | محصولات، قیمت‌ها و فعال بودن پرداخت |
| `POST /api/checkout` | ثبت سفارش و ساخت تراکنش |
| `GET /api/pay/callback` | بازگشت از زرین‌پال و تأیید |
| `GET /api/order?code=&key=` | وضعیت یک سفارش |
| `POST /api/contact` | فرم تماس (نیازمند KV با نام `LEADS`) |

## فرم تماس
`npx wrangler kv namespace create LEADS` و سپس فعال کردن `kv_namespaces` در `wrangler.toml`.

## تست
`node --test test/*.test.mjs`

## ساخت دوباره از `src`
مخزن Kashi را کلون و پکیج‌های tokens و icons را بسازید، سپس:
`python3 src/gen.py && KASHI_DIR=/path/to/kashi node src/build.mjs`

`build.mjs` فایل‌های `dist` را بازنویسی می‌کند.

## منابع
کامپوننت‌ها و آیکون‌ها: Kashi UI (MIT) · فونت: Vazirmatn (OFL)

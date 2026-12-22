// API فروش: کاتالوگ، ثبت سفارش، درگاه زرین‌پال (v4) و وضعیت سفارش
import { CATALOG } from "./catalog.js";

const json = (status, body) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
export const digits = (v) => v.replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 1776).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632);
const gateway = (env) => (env.ZARINPAL_SANDBOX === "1" ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com");
const priced = (p) => Number.isSafeInteger(p.price) && p.price > 0;

async function zarinpal(env, path, body) {
  const r = await fetch(`${gateway(env)}/pg/v4/payment/${path}.json`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ merchant_id: env.ZARINPAL_MERCHANT_ID, ...body }),
    signal: AbortSignal.timeout(15000),
  });
  return r.json();
}

function catalog(env) {
  const items = Object.entries(CATALOG).map(([id, p]) => ({ id, name: p.name, price: priced(p) ? p.price : null }));
  return json(200, { ok: true, items, online: !!env.ZARINPAL_MERCHANT_ID });
}

async function checkout(request, env, url) {
  if (!env.DB) return json(503, { ok: false, error: "unavailable" });
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return json(403, { ok: false, error: "origin" });
  const raw = await request.text();
  if (raw.length > 8000) return json(413, { ok: false, error: "too_large" });
  let d;
  try { d = JSON.parse(raw); } catch { return json(400, { ok: false, error: "bad_json" }); }

  const name = str(d?.name, 80), email = str(d?.email, 120), note = str(d?.note, 1000);
  const phone = digits(str(d?.phone, 20)).replace(/[\s-]/g, "").replace(/^(\+98|0098)/, "0");
  if (name.length < 2) return json(422, { ok: false, error: "name" });
  if (!/^09\d{9}$/.test(phone)) return json(422, { ok: false, error: "phone" });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(422, { ok: false, error: "email" });

  const ids = Array.isArray(d?.items) ? [...new Set(d.items)] : [];
  if (!ids.length || !ids.every((id) => typeof id === "string" && Object.hasOwn(CATALOG, id))) return json(422, { ok: false, error: "items" });
  const lines = ids.map((id) => ({ id, name: CATALOG[id].name, price: priced(CATALOG[id]) ? CATALOG[id].price : null }));
  const allPriced = lines.every((l) => l.price !== null);
  const total = lines.reduce((s, l) => s + (l.price ?? 0), 0);
  // اگر قیمت‌ها بین نمایش و پرداخت تغییر کرده باشد، مشتری باید دوباره تأیید کند
  if (d.total !== total) return json(409, { ok: false, error: "price_changed" });

  const online = allPriced && !!env.ZARINPAL_MERCHANT_ID;
  const code = "PT-" + crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
  const key = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO orders (code, access_key, name, phone, email, note, items, total, status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
  ).bind(code, key, name, phone, email, note, JSON.stringify(lines), total, online ? "pending" : "requested", new Date().toISOString()).run();

  const orderUrl = `/checkout?order=${code}&key=${key}`;
  if (!online) return json(200, { ok: true, redirect: orderUrl });

  let res;
  try {
    res = await zarinpal(env, "request", {
      amount: total * 10, // ریال
      currency: "IRR",
      callback_url: `${url.origin}/api/pay/callback`,
      description: `سفارش ${code} — ${lines.map((l) => l.name).join("، ")}`.slice(0, 250),
      metadata: { mobile: phone, ...(email && { email }) },
    });
  } catch { res = null; }
  const authority = res?.data?.code === 100 ? res.data.authority : "";
  if (!authority) {
    console.log("zarinpal request failed", code, JSON.stringify(res?.errors ?? null));
    await env.DB.prepare("UPDATE orders SET status='failed' WHERE code=?").bind(code).run();
    return json(502, { ok: false, error: "gateway" });
  }
  await env.DB.prepare("UPDATE orders SET authority=? WHERE code=?").bind(authority, code).run();
  return json(200, { ok: true, redirect: `${gateway(env)}/pg/StartPay/${encodeURIComponent(authority)}` });
}

async function callback(env, url) {
  const go = (to) => new Response(null, { status: 303, headers: { location: to, "cache-control": "no-store" } });
  const authority = url.searchParams.get("Authority") || "";
  if (!env.DB || !authority) return go("/checkout?error=notfound");
  const o = await env.DB.prepare("SELECT code, access_key, total, status FROM orders WHERE authority=?").bind(authority).first();
  if (!o) return go("/checkout?error=notfound");
  const back = `/checkout?order=${o.code}&key=${o.access_key}`;
  if (o.status === "paid") return go(back);
  if (url.searchParams.get("Status") !== "OK") {
    await env.DB.prepare("UPDATE orders SET status='canceled' WHERE code=? AND status<>'paid'").bind(o.code).run();
    return go(back);
  }
  let res;
  try { res = await zarinpal(env, "verify", { amount: o.total * 10, authority }); } catch { res = null; }
  const c = res?.data?.code;
  if (c === 100 || c === 101) {
    await env.DB.prepare("UPDATE orders SET status='paid', ref_id=COALESCE(?, ref_id), card_pan=COALESCE(?, card_pan), paid_at=? WHERE code=? AND status<>'paid'")
      .bind(res.data.ref_id != null ? String(res.data.ref_id) : null, res.data.card_pan ?? null, new Date().toISOString(), o.code).run();
    return go(back);
  }
  console.log("zarinpal verify failed", o.code, JSON.stringify(res?.errors ?? null));
  // پاسخ روشن درگاه یعنی ناموفق؛ قطعی شبکه یعنی نامشخص و قابل بررسی دوباره
  if (res?.errors?.code) {
    await env.DB.prepare("UPDATE orders SET status='failed' WHERE code=? AND status<>'paid'").bind(o.code).run();
    return go(back);
  }
  return go(`${back}&retry=${encodeURIComponent(authority)}`);
}

async function order(env, url) {
  if (!env.DB) return json(503, { ok: false });
  const o = await env.DB.prepare("SELECT code, items, total, status, ref_id FROM orders WHERE code=? AND access_key=?")
    .bind(url.searchParams.get("code") || "", url.searchParams.get("key") || "").first();
  if (!o) return json(404, { ok: false });
  return json(200, { ok: true, order: { ...o, items: JSON.parse(o.items) } });
}

export async function shop(request, env, url) {
  const route = `${request.method} ${url.pathname}`;
  if (route === "GET /api/catalog") return catalog(env);
  if (route === "POST /api/checkout") return checkout(request, env, url);
  if (route === "GET /api/pay/callback") return callback(env, url);
  if (route === "GET /api/order") return order(env, url);
  return json(404, { ok: false });
}

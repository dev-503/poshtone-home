// اجرا: node --test test/   (Node 22.13+)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../worker.js";
import { CATALOG } from "../src/catalog.js";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
const DB = { prepare: (sql) => ({ bind: (...a) => ({ run: async () => db.prepare(sql).run(...a), first: async () => db.prepare(sql).get(...a) ?? null }) }) };
const env = { DB, ZARINPAL_MERCHANT_ID: "test-merchant", ASSETS: { fetch: async () => new Response("asset") } };

let calls = [], reply;
globalThis.fetch = async (url, init) => { calls.push({ url, body: JSON.parse(init.body) }); if (reply instanceof Error) throw reply; return Response.json(reply); };

const call = (path, init, e = env) => worker.fetch(new Request("https://poshtone.ir" + path, init), e);
const post = (body, e, headers = {}) => call("/api/checkout", { method: "POST", headers, body: JSON.stringify(body) }, e);
const buyer = { name: "علی رضایی", phone: "۰۹۱۲۳۴۵۶۷۸۹", items: ["hesabyar", "payman"], total: 3000 };
const row = () => db.prepare("SELECT * FROM orders ORDER BY rowid DESC").get();
CATALOG.hesabyar.price = 1000; CATALOG.payman.price = 2000;
const start = async (authority) => { reply = { data: { code: 100, authority }, errors: [] }; return (await post(buyer)).json(); };
const cb = (authority, status = "OK") => call(`/api/pay/callback?Authority=${authority}&Status=${status}`);

test("validation and tampering", async () => {
  assert.equal((await post({ ...buyer, total: 1 })).status, 409);
  assert.equal((await post({ ...buyer, items: ["__proto__"] })).status, 422);
  assert.equal((await post({ ...buyer, items: [] })).status, 422);
  assert.equal((await post({ ...buyer, phone: "123" })).status, 422);
  assert.equal((await post(buyer, env, { origin: "https://evil.example" })).status, 403);
  assert.equal((await post(buyer, { ASSETS: env.ASSETS })).status, 503);
});

test("pay: rial amount, verify, idempotent", async () => {
  calls = [];
  const d = await start("A1");
  assert.equal(d.redirect, "https://payment.zarinpal.com/pg/StartPay/A1");
  assert.equal(calls[0].body.amount, 30000);
  assert.equal(calls[0].body.callback_url, "https://poshtone.ir/api/pay/callback");
  assert.equal(row().phone, "09123456789");
  reply = { data: { code: 100, ref_id: 555 }, errors: [] };
  const r = await cb("A1");
  assert.equal(r.status, 303);
  assert.equal(calls[1].body.amount, 30000);
  assert.equal(row().status, "paid");
  assert.equal(row().ref_id, "555");
  await cb("A1", "NOK"); await cb("A1");
  assert.equal(row().status, "paid");
  assert.equal(calls.length, 2);
  const q = r.headers.get("location").split("?")[1].replace("order=", "code=");
  const o = await (await call("/api/order?" + q)).json();
  assert.equal(o.order.status, "paid");
  assert.equal(o.order.phone, undefined);
  assert.equal((await call(`/api/order?code=${row().code}&key=wrong`)).status, 404);
});

test("cancel, rejected, network error then retry", async () => {
  await start("A2"); await cb("A2", "NOK"); assert.equal(row().status, "canceled");
  await start("A3"); reply = { data: [], errors: { code: -51 } }; await cb("A3"); assert.equal(row().status, "failed");
  await start("A4"); reply = new Error("timeout");
  assert.match((await cb("A4")).headers.get("location"), /retry=A4/);
  assert.equal(row().status, "pending");
  reply = { data: { code: 101, ref_id: 9 }, errors: [] }; await cb("A4"); assert.equal(row().status, "paid");
});

test("gateway down, unpriced item, no merchant", async () => {
  reply = new Error("down");
  assert.equal((await post(buyer)).status, 502);
  calls = [];
  const a = await (await post({ ...buyer, items: ["erp", "payman"], total: 2000 })).json();
  assert.match(a.redirect, /^\/checkout\?order=PT-/);
  await post(buyer, { ...env, ZARINPAL_MERCHANT_ID: "" });
  assert.equal(row().status, "requested");
  assert.equal(calls.length, 0);
});

test("contact and assets still work", async () => {
  assert.equal(await (await call("/")).text(), "asset");
  const saved = [];
  const r = await call("/api/contact", { method: "POST", body: JSON.stringify({ name: "علی", phone: "09123456789" }) }, { ...env, LEADS: { put: async (k) => saved.push(k) } });
  assert.equal(r.status, 200); assert.equal(saved.length, 1);
});

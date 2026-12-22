(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const toman = (v) => (v === null ? "قیمت پس از هماهنگی" : v.toLocaleString("fa-IR") + " تومان");
  const KEY = "pt-cart";
  let memory = [], catalog = null, online = false;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : memory; } catch { return memory; } };
  const write = (ids) => { memory = ids; try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch {} render(); };
  const cart = () => [...new Set(read())].filter((id) => catalog?.has(id));
  const total = (ids) => ids.reduce((s, id) => s + (catalog.get(id).price ?? 0), 0);
  const btn = (cls, text, onclick) => el("button", { type: "button", className: "k-btn " + cls, textContent: text, onclick });

  let dialog, count;
  const checkoutPage = !!$("#checkout");

  function lines(ids, removable) {
    return el("ul", { className: "cart-lines" }, ...ids.map((id) => {
      const p = catalog.get(id);
      const li = el("li", {}, el("b", { textContent: p.name }), el("span", { textContent: toman(p.price) }));
      if (removable) li.append(btn("k-btn--tertiary k-btn--sm", "حذف", () => write(cart().filter((x) => x !== id))));
      return li;
    }));
  }

  function summary(ids) {
    const unpriced = ids.some((id) => catalog.get(id).price === null);
    const sum = total(ids);
    return el("p", { className: "cart-total" }, el("span", { textContent: "جمع کل" }),
      el("b", { textContent: unpriced ? (sum ? toman(sum) + " + موارد بدون قیمت" : "پس از هماهنگی") : toman(sum) }));
  }

  function render() {
    if (!catalog) return;
    const ids = cart();
    if (count) { count.textContent = ids.length.toLocaleString("fa-IR"); count.hidden = !ids.length; }
    document.querySelectorAll("[data-add]").forEach((b) => {
      const has = ids.includes(b.dataset.add);
      b.textContent = has ? "در سبد است ✓" : "افزودن به سبد خرید";
      b.classList.toggle("added", has);
    });
    if (dialog) {
      const body = $(".cart-body", dialog);
      body.replaceChildren(...(ids.length
        ? [lines(ids, true), summary(ids), el("a", { className: "k-btn k-btn--primary k-btn--lg", href: "/checkout", textContent: "ادامه و تسویه حساب" })]
        : [el("p", { textContent: "سبد خرید شما خالی است." })]));
    }
    if (checkoutPage) renderCheckout(ids);
  }

  // ---------- صفحهٔ اصلی ----------
  function mount() {
    const bar = $(".k-navbar__inner");
    if (bar) {
      count = el("span", { className: "cart-count", hidden: true });
      const open = btn("k-btn--secondary k-btn--md cart-open", "سبد خرید", () => dialog.showModal());
      open.append(count);
      bar.insertBefore(open, $(".cta", bar));
      dialog = el("dialog", { className: "cart", ariaLabel: "سبد خرید" },
        el("header", {}, el("h2", { textContent: "سبد خرید" }), btn("k-btn--tertiary k-btn--sm", "بستن", () => dialog.close())),
        el("div", { className: "cart-body" }));
      dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
      document.body.append(dialog);
    }
    for (const [id, p] of catalog) {
      const host = id === "homa" ? $("#homa .homa-text") : $(`#p-${id} .text`);
      if (!host) continue;
      const add = btn("k-btn--primary k-btn--sm add", "", () => { const ids = cart(); if (!ids.includes(id)) write([...ids, id]); dialog.showModal(); });
      add.dataset.add = id;
      const row = el("div", { className: "buy" }, el("span", { className: "price", textContent: toman(p.price) }), add);
      const link = $(":scope > a.k-btn", host);
      if (link) { link.classList.replace("k-btn--primary", "k-btn--secondary"); row.append(link); }
      host.append(row);
    }
  }

  // ---------- تسویه حساب ----------
  const ERRORS = {
    name: "نام خود را وارد کنید.", phone: "شمارهٔ موبایل را مانند 09123456789 وارد کنید.", email: "نشانی ایمیل درست نیست.",
    items: "سبد خرید را بررسی کنید.", price_changed: "قیمت‌ها تغییر کرده است. مبلغ جدید را ببینید و دوباره ثبت کنید.",
    gateway: "اتصال به درگاه پرداخت برقرار نشد. چند دقیقه بعد دوباره امتحان کنید.",
    unavailable: "ثبت سفارش هنوز فعال نشده است. از فرم تماس صفحهٔ اصلی استفاده کنید.",
  };

  function renderCheckout(ids) {
    const form = $("#order-form");
    if (!form) return;
    form.hidden = !ids.length;
    $("#empty").hidden = !!ids.length;
    if (!ids.length) return $("#summary").replaceChildren();
    $("#summary").replaceChildren(lines(ids, true), summary(ids));
    const pay = online && ids.every((id) => catalog.get(id).price !== null);
    $("#submit").textContent = pay ? "پرداخت آنلاین" : "ثبت سفارش";
    $("#hint").textContent = pay ? "به درگاه زرین‌پال منتقل می‌شوید." : "پرداختی انجام نمی‌شود؛ برای اعلام قیمت و هماهنگی با شما تماس می‌گیریم.";
  }

  function bindForm() {
    const form = $("#order-form"), status = $("#status"), submit = $("#submit");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const ids = cart();
      submit.disabled = true; status.removeAttribute("data-error"); status.textContent = "در حال ثبت…";
      try {
        const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), items: ids, total: total(ids) }) });
        const d = await r.json();
        if (d.ok) return void location.assign(d.redirect);
        if (d.error === "price_changed") await load();
        throw new Error(ERRORS[d.error] || "");
      } catch (err) {
        status.setAttribute("data-error", ""); status.textContent = /[آ-ی]/.test(err.message) ? err.message : "ثبت انجام نشد. اتصال را بررسی کنید و دوباره بزنید.";
        submit.disabled = false;
      }
    });
  }

  async function showOrder(q) {
    const box = $("#result");
    $("#cart-view").hidden = true; box.hidden = false;
    const r = await fetch("/api/order?" + new URLSearchParams({ code: q.get("order") || "", key: q.get("key") || "" })).catch(() => null);
    const o = r?.ok ? (await r.json()).order : null;
    if (!o) return box.replaceChildren(el("h2", { textContent: "سفارش پیدا نشد" }), el("p", { textContent: "اگر مبلغی از حساب شما کم شده، با پشتیبانی تماس بگیرید." }));
    const retry = o.status === "pending" && q.get("retry");
    const [title, text] = {
      paid: ["پرداخت موفق بود", "سفارش شما ثبت شد. برای تحویل با شما تماس می‌گیریم."],
      requested: ["سفارش شما ثبت شد", "برای اعلام قیمت و هماهنگی با شما تماس می‌گیریم."],
      canceled: ["پرداخت لغو شد", "سبد خرید شما باقی است و می‌توانید دوباره پرداخت کنید."],
      failed: ["پرداخت ناموفق بود", "اگر مبلغی کم شده، طبق روال بانکی به حساب شما برمی‌گردد."],
      pending: ["پرداخت هنوز تأیید نشده", "کمی بعد دوباره بررسی کنید و دوباره پرداخت نکنید."],
    }[o.status];
    // فقط بعد از ثبت یا پرداخت موفق سبد خالی می‌شود
    if (o.status === "paid" || o.status === "requested") write(cart().filter((id) => !o.items.some((l) => l.id === id)));
    box.replaceChildren(el("h2", { textContent: title }), el("p", { textContent: text }),
      el("p", {}, "کد سفارش: ", el("b", { dir: "ltr", textContent: o.code })),
      ...(o.ref_id ? [el("p", {}, "شمارهٔ پیگیری: ", el("b", { dir: "ltr", textContent: o.ref_id }))] : []),
      el("ul", { className: "cart-lines" }, ...o.items.map((l) => el("li", {}, el("b", { textContent: l.name }), el("span", { textContent: toman(l.price) })))),
      ...(retry ? [el("a", { className: "k-btn k-btn--primary k-btn--lg", href: "/api/pay/callback?" + new URLSearchParams({ Authority: retry, Status: "OK" }), textContent: "بررسی دوبارهٔ پرداخت" })] : []),
      el("a", { className: "k-btn k-btn--secondary k-btn--lg", href: "/", textContent: "بازگشت به صفحهٔ اصلی" }));
  }

  async function load() {
    const d = await (await fetch("/api/catalog")).json();
    catalog = new Map(d.items.map((p) => [p.id, p])); online = d.online;
    render();
  }

  (async () => {
    const q = new URLSearchParams(location.search);
    try { await load(); } catch {
      if (checkoutPage) $("#summary").textContent = "دریافت سبد خرید انجام نشد. صفحه را دوباره باز کنید.";
      return;
    }
    if (!checkoutPage) mount();
    else if (q.get("error")) { $("#cart-view").hidden = true; const b = $("#result"); b.hidden = false; b.textContent = "تراکنش پیدا نشد. اگر مبلغی کم شده، با پشتیبانی تماس بگیرید."; return; }
    else if (q.get("order")) { await showOrder(q); return; }
    else bindForm();
    render();
    addEventListener("storage", (e) => e.key === KEY && render());
  })();
})();

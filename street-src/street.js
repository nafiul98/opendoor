// Reads OpenDoor sites by address and compares them. It has no page code, so Node tests use it too.
import { Facts } from "./facts.js";

const text = (value, max) => String(value ?? "").trim().slice(0, max);
const words = (value) => (String(value ?? "").toLowerCase().normalize("NFKD").match(/[\p{L}\p{N}]+/gu) ?? [])
  .filter((w) => !["a", "an", "and", "the", "for", "my", "of", "or", "to"].includes(w));

/** Keep only well-formed facts. Another site wrote them, so nothing is taken on trust. */
export function cleanFacts(raw) {
  const services = (Array.isArray(raw?.services) ? raw.services : []).slice(0, 20)
    .filter((s) => /^[a-z0-9-]{1,90}$/.test(s?.id ?? "") && text(s.name, 80) && Number.isFinite(s.price) && s.price >= 0
      && Number.isInteger(s.minutes) && s.minutes > 0)
    .map((s) => ({ id: s.id, name: text(s.name, 80), detail: text(s.detail, 120), price: s.price, minutes: s.minutes }));
  const name = text(raw?.name, 80);
  if (!name || !services.length || !/^[A-Z]{3}$/.test(raw.currency ?? "")) throw new Error("That site has no OpenDoor price list.");
  return { name, services, currency: raw.currency,
    summary: text(raw.summary, 200), address: text(raw.address, 160), phone: text(raw.phone, 40),
    email: text(raw.email, 120), rules: text(raw.rules, 600), updated: text(raw.updated, 10),
    color: /^#[0-9a-f]{6}$/i.test(raw.color ?? "") ? raw.color : "#123c36",
    hours: (Array.isArray(raw.hours) ? raw.hours : []).slice(0, 14).map((h) => ({ days: text(h?.days, 60), time: text(h?.time, 60) })) };
}

export class Street {
  constructor() { this.shops = new Map(); }

  /** Read one shop's own price list from its own site. */
  async load(address, base, get = fetch) {
    let url;
    try { url = new URL(address, base); } catch { throw new Error("Enter the shop's full web address."); }
    if (!["https:", "http:"].includes(url.protocol)) throw new Error("Enter an address that starts with https://.");
    url.search = ""; url.hash = "";
    if (/\.html?$/i.test(url.pathname)) url.pathname = url.pathname.replace(/[^/]*$/, "");
    if (!url.pathname.endsWith("/")) url.pathname += "/";
    let raw;
    try {
      const response = await get(new URL("business.json", url), { credentials: "omit" });
      if (!response.ok) throw new Error(String(response.status));
      raw = await response.json();
    } catch { throw new Error("Could not read a price list at that address."); }
    return this.add(url.href, raw);
  }

  add(url, raw) {
    for (const shop of this.shops.values()) if (shop.url === url) return shop;
    const facts = new Facts(cleanFacts(raw));
    const base = facts.data.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "shop";
    let id = base;
    for (let n = 2; this.shops.has(id); n += 1) id = `${base}-${n}`;
    const shop = { id, url, facts };
    this.shops.set(id, shop);
    return shop;
  }

  list() {
    return [...this.shops.values()].map(({ id, url, facts: { data: d } }) => ({ shop: id, name: d.name, summary: d.summary,
      hours: d.hours, address: d.address, phone: d.phone, email: d.email, rules: d.rules, updated: d.updated, url }));
  }

  /** Services that match every limit, cheapest first. With words, the best matches come first. */
  find({ query = "", maxPrice, maxMinutes } = {}) {
    const wanted = words(query);
    const rows = [];
    for (const { id, facts: { data: d } } of this.shops.values()) for (const s of d.services) {
      if (maxPrice != null && s.price > maxPrice) continue;
      if (maxMinutes != null && s.minutes > maxMinutes) continue;
      const own = words(`${s.name} ${s.detail}`);
      const shop = words(`${d.name} ${d.summary}`);
      const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 3 && (a.startsWith(b) || b.startsWith(a)));
      const score = wanted.reduce((sum, w) => sum + (own.some((o) => same(o, w)) ? 2 : shop.some((o) => same(o, w)) ? 1 : 0), 0);
      if (wanted.length && !score) continue;
      rows.push({ score, shop: id, shopName: d.name, serviceId: s.id, service: s.name, detail: s.detail,
        price: s.price, currency: d.currency, minutes: s.minutes });
    }
    rows.sort((a, b) => b.score - a.score || a.currency.localeCompare(b.currency) || a.price - b.price);
    return rows.map(({ score, ...row }) => row);
  }

  /** Exact totals for services at several shops. Each shop's own quote function adds up its part. */
  plan(items) {
    const byShop = new Map();
    for (const { shop, serviceId } of items ?? []) byShop.set(shop, [...(byShop.get(shop) ?? []), serviceId]);
    if (!byShop.size) return { ok: false, reason: "Choose at least one service." };
    const shops = [];
    for (const [id, ids] of byShop) {
      const shop = this.shops.get(id);
      if (!shop) return { ok: false, reason: `No shop called ${id} is on this street.` };
      const quote = shop.facts.quote(ids);
      if (!quote.ok) return { ok: false, reason: `${shop.facts.data.name} has no service with that id.` };
      const link = new URL(shop.url);
      link.searchParams.set("services", [...new Set(ids)].join(","));
      shops.push({ shop: id, name: shop.facts.data.name, services: quote.services, total: quote.total,
        currency: quote.currency, minutes: quote.minutes, requestAt: link.href });
    }
    const totals = {};
    for (const s of shops) totals[s.currency] = (Math.round((totals[s.currency] ?? 0) * 100) + Math.round(s.total * 100)) / 100;
    return { ok: true, shops, totals: Object.entries(totals).map(([currency, total]) => ({ currency, total })),
      minutes: shops.reduce((sum, s) => sum + s.minutes, 0) };
  }
}

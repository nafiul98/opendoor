import { Street } from "./street.js";
import { el } from "./view.js";

const money = (amount, currency) => new Intl.NumberFormat("en", { style: "currency", currency,
  minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount);

/** The street page. The assistant changes it through the same functions the visitor uses. */
class StreetPage {
  constructor(street) {
    this.street = street;
    this.chosen = new Set();
    this.rows = document.querySelector("#rows");
    this.filter = document.querySelector("#filter");
    this.list = document.querySelector("#list");
    this.filter.addEventListener("input", () => this.draw());
    this.filter.addEventListener("submit", (event) => event.preventDefault());
    document.querySelector("#join").addEventListener("submit", (event) => { event.preventDefault(); this.join(event.target); });
    this.draw();
  }

  limits() {
    const { query, maxPrice, maxMinutes } = this.filter.elements;
    return { query: query.value, maxPrice: maxPrice.value === "" ? undefined : Number(maxPrice.value),
      maxMinutes: maxMinutes.value === "" ? undefined : Number(maxMinutes.value) };
  }

  draw() {
    const found = this.street.find(this.limits());
    const byShop = Map.groupBy ? Map.groupBy(found, (r) => r.shop)
      : found.reduce((m, r) => m.set(r.shop, [...(m.get(r.shop) ?? []), r]), new Map());
    this.rows.replaceChildren(...[...byShop].map(([id, rows]) => this.shop(id, rows)));
    document.querySelector("#count").textContent = found.length
      ? `${found.length} ${found.length === 1 ? "service" : "services"} at ${byShop.size} ${byShop.size === 1 ? "shop" : "shops"}`
      : "Nothing matches. Try fewer words or a higher limit.";
    this.drawList();
  }

  shop(id, rows) {
    const { url, facts: { data } } = this.street.shops.get(id);
    const box = el("section", { className: "shopfront" },
      el("h3", {}, el("a", { href: url, textContent: data.name })), el("p", { textContent: data.summary }));
    box.style.setProperty("--shop", data.color);
    for (const r of rows) {
      const key = `${r.shop}/${r.serviceId}`;
      const check = el("input", { type: "checkbox", checked: this.chosen.has(key) });
      check.addEventListener("change", () => { this.chosen[check.checked ? "add" : "delete"](key); this.drawList(); });
      box.append(el("label", { className: "service" }, check,
        el("span", {}, el("b", { textContent: r.service }), el("small", { textContent: `${r.detail ? r.detail + ", " : ""}${r.minutes} min` })),
        el("strong", { textContent: money(r.price, r.currency) })));
    }
    return box;
  }

  items() { return [...this.chosen].map((key) => { const [shop, serviceId] = key.split("/"); return { shop, serviceId }; }); }

  drawList() {
    const plan = this.street.plan(this.items());
    if (!plan.ok) {
      this.list.replaceChildren(el("p", { textContent: "Tick services at any shops to add them up here." }));
      return;
    }
    this.list.replaceChildren(
      el("p", { className: "total", textContent: `${plan.totals.map((t) => money(t.total, t.currency)).join(" + ")}, about ${plan.minutes} minutes of work` }),
      ...plan.shops.map((s) => el("div", { className: "stop" },
        el("div", {}, el("b", { textContent: s.name }), el("span", { textContent: `${s.services.join(", ")}: ${money(s.total, s.currency)}` })),
        el("a", { href: s.requestAt, textContent: `Request at ${s.name}` }))),
      el("p", { className: "hint", textContent: "Each link opens the shop's own site with your choices ticked. Nothing is sent until you send it there." }));
  }

  /** Tick these services in the visible list. It sends nothing. */
  choose({ items }) {
    const plan = this.street.plan(items);
    if (!plan.ok) return plan;
    this.chosen = new Set(items.map((i) => `${i.shop}/${i.serviceId}`));
    this.filter.reset();
    this.draw();
    return { ...plan, sent: false, next: "The list on the page shows these choices. The visitor opens each shop's link and sends the request there. Each owner confirms." };
  }

  async join(form) {
    const status = document.querySelector("#join-status");
    status.textContent = "Reading the shop's price list…";
    try {
      const shop = await this.street.load(form.elements.address.value.trim());
      form.reset();
      this.draw();
      const link = new URL(document.URL);
      link.hash = "";
      if (!link.searchParams.getAll("shop").includes(shop.url)) link.searchParams.append("shop", shop.url);
      history.replaceState(null, "", link);
      status.textContent = `${shop.facts.data.name} is on your street. This page's address now includes it, so you can share it.`;
    } catch (error) { status.textContent = error.message; }
  }
}

export class App { static page = null; }
const street = new Street();
const known = await (await fetch(new URL("./shops.json", import.meta.url))).json();
const extra = new URL(document.URL).searchParams.getAll("shop").slice(0, 20).filter((s) => /^https?:\/\//i.test(s));
const loaded = await Promise.allSettled([...known, ...extra].map(async (address) => {
  // Fetch together, add in order.
  const scratch = new Street();
  return scratch.load(address, import.meta.url);
}));
const failed = [];
loaded.forEach((r, i) => (r.status === "fulfilled" ? street.add(r.value.url, r.value.facts.data) : failed.push([...known, ...extra][i])));
App.page = new StreetPage(street);
if (failed.length) document.querySelector("#join-status").textContent = `Could not read ${failed.length === 1 ? "this shop" : "these shops"}: ${failed.join(", ")}`;

import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
// The street is served from one folder with the template's files, so "./facts.js" is the template's copy.
registerHooks({ resolve: (name, context, next) => next(name === "./facts.js" && context.parentURL?.includes("/street-src/") ? "../template/facts.js" : name, context) });
const { Street, cleanFacts } = await import("../street-src/street.js");
const { streetFiles } = await import("../street-src/network.js");
const { normalize } = await import("../generate.js");
const { SHOPS } = await import("../shops.js");

const street = () => {
  const s = new Street();
  for (const [folder, input] of Object.entries(SHOPS)) s.add(`https://example.test/${folder}/`, normalize(input).business);
  return s;
};

test("finds the right service first across shops", () => {
  const s = street();
  assert.equal(s.find({ query: "dog nails" })[0].service, "Nail trim");
  assert.equal(s.find({ query: "hem trousers" })[0].service, "Trouser hem");
  assert.equal(s.find({ query: "zebra" }).length, 0);
  assert.ok(s.find({ maxPrice: 20 }).every((r) => r.price <= 20));
  assert.ok(s.find({ maxMinutes: 20 }).every((r) => r.minutes <= 20));
});

test("adds cents across shops exactly and links to each shop with the choices", () => {
  const plan = street().plan([{ shop: "tidewell-cycles", serviceId: "gear-tune" }, { shop: "pin-hem", serviceId: "zip-replacement" }, { shop: "pin-hem", serviceId: "trouser-hem" }]);
  assert.deepEqual(plan.totals, [{ currency: "USD", total: 83 }]);
  assert.equal(plan.shops[1].requestAt, "https://example.test/pinandhem/?services=zip-replacement%2Ctrouser-hem");
});

test("never adds different currencies together", () => {
  const s = street();
  s.add("https://example.test/eu/", { ...normalize({ ...SHOPS.marlow, name: "Euro", currency: "EUR" }).business });
  assert.equal(s.plan([{ shop: "euro", serviceId: "spray-tan" }, { shop: "pin-hem", serviceId: "trouser-hem" }]).totals.length, 2);
});

test("refuses unknown shops, unknown services and an empty list", () => {
  const s = street();
  for (const items of [[], undefined, [{ shop: "x", serviceId: "y" }], [{ shop: "pin-hem", serviceId: "y" }]]) assert.equal(s.plan(items).ok, false);
});

test("another site's facts are checked before use", () => {
  assert.throws(() => cleanFacts({ name: "X", currency: "USD", services: [] }));
  assert.throws(() => cleanFacts(null));
  const ok = { id: "a", name: "A", price: 1, minutes: 5 };
  const facts = cleanFacts({ name: "X", currency: "USD", color: "red;}", services: [ok, { ...ok, id: "b", price: "free" }, { ...ok, id: "c", price: -4 }] });
  assert.deepEqual(facts.services.map((x) => x.id), ["a"]);
  assert.equal(facts.color, "#123c36");
});

test("a shop can be added by its address", async () => {
  const s = new Street();
  const asked = [];
  const get = async (url) => { asked.push(String(url)); return { ok: true, json: async () => normalize(SHOPS.biscuit).business }; };
  await s.load("https://dogs.test/shop/index.html?x=1", undefined, get);
  await s.load("https://dogs.test/shop", undefined, get);
  assert.deepEqual([...new Set(asked)], ["https://dogs.test/shop/business.json"]);
  assert.equal(s.shops.size, 1);
  await assert.rejects(s.load("nonsense", undefined, get));
  await assert.rejects(s.load("https://x.test/", undefined, async () => ({ ok: false, status: 404 })));
});

test("every tool the street's agent lists is defined or is a shop", () => {
  const files = streetFiles([{ folder: "marlow", network: "marlow_beauty_room", name: "Marlow" }], "https://example.test/od");
  const { tools, link_labels } = JSON.parse(files["sample_street.network.json"]);
  const names = new Set([...tools.map((t) => t.name), ...Object.keys(link_labels)]);
  for (const t of tools[0].tools) assert.ok(names.has(t), t);
});

import assert from "node:assert/strict";
import test from "node:test";
import { dataFiles, normalize, readableColor } from "../generate.js";
import { SAMPLE } from "../sample.js";
import { Facts } from "../template/facts.js";

test("the sample is valid and every agent tool exists", () => {
  const { business, errors } = normalize(SAMPLE);
  assert.deepEqual(errors, []);
  const { network, files } = dataFiles(business);
  const manifest = JSON.parse(files["agent-manifest.json"]);
  const definition = JSON.parse(files[`${network}.network.json`]);
  assert.equal(manifest.networks[0].front_man, definition.tools[0].name);
  const names = definition.tools.map((t) => t.name);
  for (const tool of definition.tools[0].tools) assert.ok(names.includes(tool));
});

test("quotes add cents exactly, ignore repeats and refuse unknown ids", () => {
  const { business } = normalize({ ...SAMPLE, services: [{ name: "A", price: 0.1, minutes: 5 }, { name: "B", price: 0.2, minutes: 5 }] });
  const facts = new Facts(business);
  assert.equal(facts.quote(["a", "b", "a"]).total, 0.3);
  assert.equal(facts.quote(["nope"]).ok, false);
  assert.equal(facts.quote([]).ok, false);
});

test("bad input gives reasons the owner can act on", () => {
  const { errors } = normalize({ name: "", services: [{ name: "Cut", price: "", minutes: "x" }] });
  for (const word of ["business name", "price for Cut", "minutes for Cut", "opening hours", "phone number"]) {
    assert.ok(errors.some((e) => e.includes(word)), word);
  }
});

test("other scripts and repeated names still get valid, unique names", () => {
  const { business, errors } = normalize({ ...SAMPLE, name: "রূপসী", services: [{ name: "চুল", price: 5, minutes: 10 }, { name: "নখ", price: 5, minutes: 10 }] });
  assert.deepEqual(errors, []);
  assert.deepEqual(business.services.map((s) => s.id), ["service", "service-2"]);
  assert.match(dataFiles(business).network, /^[a-z][a-z0-9_]*$/);
});

test("pale colours are darkened for white text", () => {
  assert.notEqual(readableColor("#ffee88"), "#ffee88");
  assert.equal(readableColor("#7a2a55"), "#7a2a55");
});

import { dataFiles, normalize } from "./generate.js";
import { SAMPLE } from "./sample.js";
import { zip } from "./zip.js";
import { Facts } from "./template/facts.js";
import { el } from "./template/view.js";
import { Page } from "./template/app-page.js";

const $ = (id) => document.getElementById(id);
const FIELDS = ["name", "summary", "currency", "color", "address", "phone", "email", "rules"];
const KEY = "opendoor-draft";
let current = null;

const field = (label, key, value, props = {}) =>
  el("label", { className: props.wrap ?? "" }, label, Object.assign(el("input", { value: value ?? "", ...props.input }), { name: key }));

function addRow(kind, values = {}) {
  const row = kind === "services"
    ? el("div", { className: "item service-row" },
      field("Service", "name", values.name, { wrap: "title", input: { maxLength: 80 } }),
      field("Price", "price", values.price, { input: { type: "number", min: 0, step: "0.01" } }),
      field("Minutes", "minutes", values.minutes, { input: { type: "number", min: 1, step: 1 } }))
    : el("div", { className: "item hours-row" },
      field("Days", "days", values.days, { input: { maxLength: 60 } }), field("Open", "time", values.time, { input: { maxLength: 60 } }));
  const remove = el("button", { type: "button", className: "remove", textContent: "×", ariaLabel: "Remove this row" });
  remove.addEventListener("click", () => { row.remove(); refresh(); });
  row.append(remove);
  if (kind === "services") row.append(field("Short detail (optional)", "detail", values.detail, { wrap: "wide", input: { maxLength: 120 } }));
  $(kind).append(row);
}

const readRows = (kind) => [...$(kind).children].map((row) =>
  Object.fromEntries([...row.querySelectorAll("input")].map((input) => [input.name, input.value])));

function read() {
  return { ...Object.fromEntries(FIELDS.map((id) => [id, $(id).value])), services: readRows("services"), hours: readRows("hours") };
}

function refresh() {
  const input = read();
  try { localStorage.setItem(KEY, JSON.stringify(input)); } catch { /* A private window may refuse storage. */ }
  const { business, errors } = normalize(input);
  $("errors").replaceChildren(...errors.map((text) => el("li", { textContent: text })));
  $("download").disabled = errors.length > 0;
  if (errors.length) return;
  current = business;
  const facts = new Facts(business);
  $("people").style.setProperty("--brand", business.color);
  new Page(facts, $("people"));
  $("agents").textContent = JSON.stringify(facts.read(), null, 2);
}

function show(agents) {
  $("people").hidden = agents;
  $("agents").hidden = !agents;
  $("show-people").setAttribute("aria-pressed", String(!agents));
  $("show-agents").setAttribute("aria-pressed", String(agents));
}

async function download() {
  $("download").disabled = true;
  try {
    const names = await (await fetch("template/files.json")).json();
    const files = new Map(await Promise.all(names.map(async (name) => {
      const response = await fetch(`template/${name}`);
      if (!response.ok) throw new Error(`${name}: ${response.status}`);
      return [name, new Uint8Array(await response.arrayBuffer())];
    })));
    const { network, files: data } = dataFiles(current);
    for (const [name, text] of Object.entries(data)) files.set(name, new TextEncoder().encode(text));
    const url = URL.createObjectURL(new Blob(zip(files), { type: "application/zip" }));
    el("a", { href: url, download: `${network}.zip` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    $("status").textContent = `Saved ${network}.zip. Unzip it and put the folder on any static web host that uses HTTPS.`;
  } catch (error) {
    console.error(error);
    $("status").textContent = "The download did not finish. Check your connection and try again.";
  }
  $("download").disabled = false;
}

let start = SAMPLE;
try { start = JSON.parse(localStorage.getItem(KEY)) ?? SAMPLE; } catch { /* Use the sample. */ }
for (const code of ["USD", "EUR", "GBP", "CAD", "AUD", "NZD", "INR", "BDT"]) $("currency").append(el("option", { textContent: code }));
for (const id of FIELDS) $(id).value = start[id] ?? "";
for (const kind of ["services", "hours"]) for (const row of start[kind] ?? []) addRow(kind, row);
$("form").addEventListener("input", refresh);
$("form").addEventListener("submit", (event) => event.preventDefault());
$("add-service").addEventListener("click", () => { addRow("services"); refresh(); });
$("add-hours").addEventListener("click", () => { addRow("hours"); refresh(); });
$("show-people").addEventListener("click", () => show(false));
$("show-agents").addEventListener("click", () => show(true));
$("download").addEventListener("click", download);
refresh();

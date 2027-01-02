// Lists the template's files for the builder, then generates the example shops and the street that compares them.
// SITE_URL is where the result will be hosted. The street's agent needs the shops' full addresses.
import { cp, readFile, readdir, rm, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { dataFiles, normalize } from "../generate.js";
import { SHOPS } from "../shops.js";
import { streetFiles } from "../street-src/network.js";

const site = (process.env.SITE_URL ?? "https://nafiul98.github.io/opendoor").replace(/\/+$/, "");
const root = path.resolve(import.meta.dirname, "..");
const template = path.join(root, "template");
const entries = await readdir(template, { recursive: true, withFileTypes: true });
const files = entries.filter((e) => e.isFile())
  .map((e) => path.relative(template, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
  .filter((f) => f !== "files.json").sort();
await writeFile(path.join(template, "files.json"), `${JSON.stringify(files, null, 2)}\n`);

async function write(out, texts) {
  for (const [name, text] of Object.entries(texts)) {
    await mkdir(path.dirname(path.join(out, name)), { recursive: true });
    await writeFile(path.join(out, name), text);
  }
}

async function copyTemplate(out, skip = () => false) {
  await rm(out, { recursive: true, force: true });
  await cp(template, out, { recursive: true, filter: (f) => !f.endsWith("files.json") && !skip(path.relative(template, f)) });
}

const shops = [];
for (const [folder, input] of Object.entries(SHOPS)) {
  const { business, errors } = normalize(input);
  if (errors.length) throw new Error(`${folder}: ${errors.join(" ")}`);
  const { network, files: texts } = dataFiles(business);
  await copyTemplate(path.join(root, folder));
  await write(path.join(root, folder), texts);
  shops.push({ folder, network, name: business.name });
}

// The street uses the shops' runtime and facts code, with its own page and actions.
const street = path.join(root, "street");
await copyTemplate(street, (f) => /^(bridge|app-page\.js|actions-shared\.js)/.test(f));
await cp(path.join(root, "street-src"), street, { recursive: true, filter: (f) => !f.endsWith("network.js") });
const mount = await readFile(path.join(street, "site.js"), "utf8");
const greeting = /static GREETING = ".*";/;
if (!greeting.test(mount)) throw new Error("site.js has no GREETING line");
await write(street, { ...streetFiles(shops, site),
  "site.js": mount.replace(greeting, 'static GREETING = "Hi! Tell me what you need done. I can compare the shops, add up the prices and fill in your list.";') });
console.log(`${shops.map((s) => s.folder).join("/, ")}/ and street/ for ${site}`);

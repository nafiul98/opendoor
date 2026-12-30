// Lists the template's files for the builder and generates the example site in marlow/.
import { cp, readdir, rm, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { dataFiles, normalize } from "../generate.js";
import { SAMPLE } from "../sample.js";

const root = path.resolve(import.meta.dirname, "..");
const template = path.join(root, "template");
const entries = await readdir(template, { recursive: true, withFileTypes: true });
const files = entries.filter((e) => e.isFile())
  .map((e) => path.relative(template, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
  .filter((f) => f !== "files.json").sort();
await writeFile(path.join(template, "files.json"), `${JSON.stringify(files, null, 2)}\n`);
const { business, errors } = normalize(SAMPLE);
if (errors.length) throw new Error(errors.join(" "));
const out = path.join(root, "marlow");
await rm(out, { recursive: true, force: true });
await cp(template, out, { recursive: true, filter: (f) => !f.endsWith("files.json") });
for (const [name, text] of Object.entries(dataFiles(business).files)) {
  await mkdir(path.dirname(path.join(out, name)), { recursive: true });
  await writeFile(path.join(out, name), text);
}
console.log(`marlow/: ${files.length} shared files and its data files`);

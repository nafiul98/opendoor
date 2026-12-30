import { Facts } from "./facts.js";
import { Page } from "./app-page.js";

export class App { static page = null; }
const facts = await Facts.load(new URL("./business.json", import.meta.url));
document.title = facts.data.name;
document.documentElement.style.setProperty("--brand", facts.data.color);
App.page = new Page(facts, document.querySelector("#business"));

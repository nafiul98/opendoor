import { App } from "./app.js";

const read = (name, description, properties, execute) => ({ name, description, effect: "read",
  inputSchema: { type: "object", additionalProperties: false, properties }, execute });

const items = { type: "array", minItems: 1, maxItems: 20, description: "Chosen services. Copy shop and serviceId from website_find_services.",
  items: { type: "object", additionalProperties: false, required: ["shop", "serviceId"],
    properties: { shop: { type: "string", maxLength: 90 }, serviceId: { type: "string", maxLength: 90 } } } };

export function registerActions(actions) {
  const { street } = App.page;
  actions.register(read("list_shops", "Read every shop on this street: name, what it does, hours, address, phone, email, rules and link. Use it for questions about hours, location or contact details.",
    {}, () => ({ shops: street.list() })));
  actions.register(read("find_services", "Search services and prices at every shop. Leave out every field to get the full list. Call it once for each different thing the visitor wants.", {
    query: { type: "string", maxLength: 80, description: "One or two words for the service, such as \"hem\" or \"nail trim\"." },
    maxPrice: { type: "number", minimum: 0, description: "Highest price for one service, only if the visitor gave a limit." },
    maxMinutes: { type: "integer", minimum: 1, description: "Longest time for one service, only if the visitor gave a limit." },
  }, (args) => ({ services: street.find(args) })));
  actions.register({ ...read("add_up_visit", "Add up exact totals for services at one or more shops. Use it for every total instead of adding yourself.",
    { items }, (args) => street.plan(args.items)),
  inputSchema: { type: "object", additionalProperties: false, required: ["items"], properties: { items } } });
  actions.register({
    name: "fill_list",
    description: "Tick the chosen services in the list on this page when the visitor wants to go ahead. It sends nothing and books nothing.",
    effect: "write",
    inputSchema: { type: "object", additionalProperties: false, required: ["items"], properties: { items } },
    execute: (args) => App.page.choose(args),
  });
}

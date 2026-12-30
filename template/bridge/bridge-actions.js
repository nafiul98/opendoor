// Lets other agent sites read this business's public facts. It shares no writes.
import { Facts } from "../facts.js";
import { readActions } from "../actions-shared.js";

const facts = await Facts.load(new URL("../business.json", import.meta.url));

export function registerActions(actions) {
  for (const action of readActions(facts, { availability: "bridge", callerOrigins: ["*"] })) actions.register(action);
}

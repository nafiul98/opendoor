import { App } from "./app.js";
import { idsSchema, readActions } from "./actions-shared.js";

export function registerActions(actions) {
  const { facts } = App.page;
  for (const action of readActions(facts)) actions.register(action);
  actions.register({
    name: "prepare_booking_request",
    description: "Fill the booking request form on this page when the visitor asks to book. It sends nothing and books nothing: the visitor sends it and the owner confirms.",
    effect: "write",
    inputSchema: idsSchema(facts, {
      name: { type: "string", maxLength: 80, description: "The visitor's name, only if they gave it." },
      time: { type: "string", maxLength: 120, description: "Times that suit the visitor, in their words." },
    }),
    execute: (args) => App.page.prepare(args),
  });
}

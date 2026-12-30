// The two reads that the page and other sites' agents share.
export function readActions(facts, extra = {}) {
  return [{
    name: "get_business_facts",
    description: "Read this business's services with prices and minutes, opening hours, address, phone, email and booking rules. Call it before answering any question about the business.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => facts.read(), ...extra,
  }, {
    name: "quote_services",
    description: "Add up the exact price and minutes for chosen services. Use it for every total instead of adding yourself. Take ids from website_get_business_facts.",
    effect: "read",
    inputSchema: idsSchema(facts),
    execute: (args) => facts.quote(args.serviceIds), ...extra,
  }];
}

export function idsSchema(facts, properties = {}) {
  return { type: "object", additionalProperties: false, required: ["serviceIds"], properties: {
    serviceIds: { type: "array", minItems: 1, maxItems: 20, items: { type: "string", enum: facts.serviceIds() },
      description: "Service ids, each once." }, ...properties } };
}

// Draws the public page. Every value is set as text, never as HTML.
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export function renderBusiness(root, facts) {
  const d = facts.data;
  const list = el("div", { className: "services" });
  for (const s of d.services) {
    const box = el("input", { type: "checkbox", value: s.id, name: "service" });
    list.append(el("label", { className: "service" }, box,
      el("span", {}, el("b", { textContent: s.name }),
        el("small", { textContent: `${s.detail ? s.detail + ", " : ""}${s.minutes} min` })),
      el("strong", { textContent: facts.money(s.price) })));
  }
  const hours = el("dl", { className: "hours" });
  for (const h of d.hours) hours.append(el("dt", { textContent: h.days }), el("dd", { textContent: h.time }));
  const contact = el("p");
  if (d.address) contact.append(d.address, el("br"));
  if (d.phone) contact.append(el("a", { href: `tel:${d.phone.replace(/[^\d+]/g, "")}`, textContent: d.phone }), el("br"));
  if (d.email) contact.append(el("a", { href: `mailto:${d.email}`, textContent: d.email }));
  const form = el("form", { className: "request" },
    el("h2", { textContent: "Request a time" }),
    list,
    el("div", { className: "fields" },
      el("label", {}, "Your name", el("input", { name: "name", autocomplete: "name", maxLength: 80 })),
      el("label", {}, "Times that suit you", el("input", { name: "time", maxLength: 120, placeholder: "Friday after 3pm" }))),
    el("p", { className: "total" }, el("output", { name: "total", textContent: "Choose a service" })),
    el("textarea", { name: "message", readOnly: true, rows: 4, ariaLabel: "Your booking request" }),
    el("div", { className: "send" },
      el("button", { type: "button", name: "copy", textContent: "Copy request" }),
      ...(d.email ? [el("a", { className: "mail", href: `mailto:${d.email}`, textContent: "Open in email" })] : [])),
    el("p", { className: "hint", role: "status",
      textContent: `Nothing is sent until you send it. ${d.name} confirms every booking.` }));
  root.replaceChildren(
    el("header", { className: "top" }, el("h1", { textContent: d.name }), el("p", { textContent: d.summary })),
    form,
    el("section", { className: "info" },
      el("div", {}, el("h2", { textContent: "Hours" }), hours),
      el("div", {}, el("h2", { textContent: "Contact" }), contact),
      el("div", {}, el("h2", { textContent: "Good to know" }), el("p", { textContent: d.rules || "Ask us anything before you book." }))));
  return form;
}

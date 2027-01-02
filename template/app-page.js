import { renderBusiness } from "./view.js";

/** The live page. The assistant changes it through the same functions the visitor uses. */
export class Page {
  constructor(facts, root) {
    this.facts = facts;
    this.form = renderBusiness(root, facts);
    this.form.addEventListener("input", () => this.refresh());
    this.form.addEventListener("submit", (event) => event.preventDefault());
    this.form.elements.copy.addEventListener("click", () => this.copy());
    // A street or another site can link here with services already ticked: ?services=id,id
    const linked = (new URL(document.URL).searchParams.get("services") ?? "").split(",");
    for (const box of this.form.querySelectorAll('[name="service"]')) if (linked.includes(box.value)) box.checked = true;
    this.refresh();
  }

  chosen() { return [...this.form.querySelectorAll('[name="service"]:checked')].map((box) => box.value); }

  refresh() {
    const { name, time, total, message, copy } = this.form.elements;
    const quote = this.facts.quote(this.chosen());
    total.value = quote.ok ? `${this.facts.money(quote.total)}, about ${quote.minutes} minutes` : "Choose a service";
    copy.disabled = !quote.ok;
    message.hidden = !quote.ok;
    message.value = quote.ok
      ? `Hi${name.value.trim() ? `, I'm ${name.value.trim()}` : ""}. I'd like to request: ${quote.services.join(", ")} (${this.facts.money(quote.total)}).${time.value.trim() ? ` Times that suit me: ${time.value.trim()}.` : ""} Please confirm if you can fit me in.`
      : "";
    const mail = this.form.querySelector(".mail");
    if (mail) {
      mail.href = `mailto:${this.facts.data.email}?subject=${encodeURIComponent("Booking request")}&body=${encodeURIComponent(message.value)}`;
      mail.hidden = !quote.ok;
    }
  }

  /** Fill the visible form. It sends nothing. */
  prepare({ serviceIds, name = "", time = "" }) {
    const quote = this.facts.quote(serviceIds);
    if (!quote.ok) return quote;
    for (const box of this.form.querySelectorAll('[name="service"]')) box.checked = serviceIds.includes(box.value);
    if (name) this.form.elements.name.value = name;
    if (time) this.form.elements.time.value = time;
    this.refresh();
    return { ...quote, sent: false, message: this.form.elements.message.value,
      next: "The visitor checks the form on the page, then copies or emails it. The owner confirms." };
  }

  async copy() {
    const hint = this.form.querySelector(".hint");
    try {
      await navigator.clipboard.writeText(this.form.elements.message.value);
      hint.textContent = "Copied. Send it to us by text or email, and we will confirm.";
    } catch {
      this.form.elements.message.select();
      hint.textContent = "Select the message above and copy it.";
    }
  }
}

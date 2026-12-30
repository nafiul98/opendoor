// The one source of truth. The page, its assistant and other sites' agents all read this.
export class Facts {
  constructor(data) { this.data = data; }

  static async load(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not read business.json (${response.status})`);
    return new Facts(await response.json());
  }

  serviceIds() { return this.data.services.map((service) => service.id); }

  /** Everything the business has published, and nothing else. */
  read() {
    const { name, summary, currency, services, hours, address, phone, email, rules, updated } = this.data;
    return { name, summary, currency, services, hours, address, phone, email, rules, updated,
      booking: "Requests only. The owner confirms every booking. This site takes no payment." };
  }

  /** Add up services exactly as the page does. */
  quote(ids) {
    const unique = [...new Set(ids)];
    const chosen = unique.map((id) => this.data.services.find((service) => service.id === id));
    if (!chosen.length || chosen.includes(undefined)) {
      return { ok: false, reason: "Choose at least one service from the list.", field: "serviceIds" };
    }
    const cents = chosen.reduce((sum, service) => sum + Math.round(service.price * 100), 0);
    return { ok: true, services: chosen.map((service) => service.name), total: cents / 100,
      currency: this.data.currency, minutes: chosen.reduce((sum, service) => sum + service.minutes, 0) };
  }

  money(amount) {
    return new Intl.NumberFormat("en", { style: "currency", currency: this.data.currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount);
  }
}

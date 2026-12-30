// A made-up studio, used as the starting point and as the live example.
export const SAMPLE = {
  name: "Marlow Beauty Room",
  summary: "Lashes, spray tans and tooth gems by appointment, with one artist and one chair. This is a made-up studio.",
  currency: "USD", color: "#7a2a55",
  services: [
    { name: "Classic lash set", detail: "Natural, one extension per lash", price: 120, minutes: 90 },
    { name: "Lash fill", detail: "For sets up to three weeks old", price: 65, minutes: 60 },
    { name: "Spray tan", detail: "Full body, shade matched to you", price: 45, minutes: 30 },
    { name: "Tooth gem", detail: "One crystal", price: 50, minutes: 30 },
  ],
  hours: [{ days: "Tuesday to Friday", time: "10am to 7pm" }, { days: "Saturday", time: "9am to 4pm" }, { days: "Sunday, Monday", time: "Closed" }],
  address: "12 Sample Street, second floor", phone: "555-0142", email: "hello@marlow.example",
  rules: "Tell us about allergies when you ask for a time, so we can arrange a patch test. Please give 24 hours' notice to change a booking.",
};

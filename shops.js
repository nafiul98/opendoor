// Made-up shops for the example street. Each one is a complete OpenDoor site of its own.
import { SAMPLE } from "./sample.js";

export const SHOPS = {
  marlow: SAMPLE,
  tidewell: {
    name: "Tidewell Cycles",
    summary: "Bike repairs while you wait or by the next day. This is a made-up workshop.",
    currency: "USD", color: "#14507a",
    services: [
      { name: "Puncture repair", detail: "One wheel, tube included", price: 18, minutes: 20 },
      { name: "Brake tune", detail: "Front and back", price: 30, minutes: 30 },
      { name: "Gear tune", detail: "Indexing and a new cable", price: 42.5, minutes: 45 },
      { name: "Full service", detail: "Strip, clean and set up the whole bike", price: 140, minutes: 180 },
    ],
    hours: [{ days: "Monday to Friday", time: "8am to 6pm" }, { days: "Saturday", time: "9am to 2pm" }, { days: "Sunday", time: "Closed" }],
    address: "14 Sample Street", phone: "555-0167", email: "bench@tidewell.example",
    rules: "Parts that are not listed cost extra. We call you before we fit anything that changes the price.",
  },
  pinandhem: {
    name: "Pin & Hem",
    summary: "Clothing repairs and alterations by one tailor. This is a made-up shop.",
    currency: "USD", color: "#3d5a1f",
    services: [
      { name: "Trouser hem", detail: "Plain or original hem", price: 16, minutes: 20 },
      { name: "Zip replacement", detail: "Zip included", price: 24.5, minutes: 40 },
      { name: "Dress fitting", detail: "Take in or let out the sides", price: 55, minutes: 60 },
      { name: "Coat lining repair", detail: "Small tears", price: 38, minutes: 45 },
    ],
    hours: [{ days: "Tuesday to Saturday", time: "10am to 5pm" }, { days: "Sunday, Monday", time: "Closed" }],
    address: "9 Sample Street", phone: "555-0119", email: "tailor@pinandhem.example",
    rules: "Please bring clothes washed. The times are for the work, and most jobs are ready the next day.",
  },
  biscuit: {
    name: "Biscuit Dog Grooming",
    summary: "Calm, one-at-a-time grooming for dogs of any size. This is a made-up salon.",
    currency: "USD", color: "#8a3b12",
    services: [
      { name: "Nail trim", detail: "All four paws", price: 15, minutes: 15 },
      { name: "Bath and brush", detail: "Small or medium dog", price: 40, minutes: 60 },
      { name: "Full groom", detail: "Bath, haircut, nails and ears", price: 75, minutes: 120 },
    ],
    hours: [{ days: "Wednesday to Sunday", time: "9am to 5pm" }, { days: "Monday, Tuesday", time: "Closed" }],
    address: "21 Sample Street", phone: "555-0188", email: "woof@biscuit.example",
    rules: "Dogs need up-to-date vaccinations. Tell us if yours is nervous and we will book extra time.",
  },
};

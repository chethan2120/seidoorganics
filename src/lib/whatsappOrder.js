import { brand } from "../data/site";
import { formatINR } from "./money";

/**
 * Orders are not sent until Seido Organics confirms which WhatsApp number
 * should receive them. Leave brand.orderWhatsapp empty until that number is known.
 */
export function orderWhatsappNumber(override) {
  const raw = override === undefined ? brand.orderWhatsapp : override;
  return String(raw || "").replace(/\D/g, "");
}

export function buildOrderMessage({ customer, items, notes = "", deliveryCharge = null, tax = 0, quote = false, reference = "" }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = typeof deliveryCharge === "number" && deliveryCharge > 0 ? deliveryCharge : 0;
  const taxAmount = typeof tax === "number" && tax > 0 ? tax : 0;
  const lines = [
    "Seido Organics — order request",
    "",
    reference ? `Reference: ${reference}` : "",
    reference ? "Status: New — awaiting confirmation. This is not a confirmed order until Seido Organics replies." : "This is a request. It is not a confirmed order until Seido Organics replies.",
    "",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Email: ${customer.email}`,
    "Delivery address:",
    customer.address,
    `${customer.city}, ${customer.state} ${customer.pin}`,
    customer.country,
    "",
    "Items:",
  ];

  items.forEach((item) => {
    const amount = quote ? "price to be quoted" : formatINR(item.price * item.qty);
    lines.push(`• ${item.name} — ${item.pack} × ${item.qty} — ${amount}`);
  });

  lines.push("", quote ? "Subtotal: to be quoted" : `Subtotal: ${formatINR(subtotal)}`);
  if (!quote) {
    lines.push(`Tax: ${formatINR(taxAmount)}`);
    lines.push(`Delivery: ${formatINR(delivery)}`);
  }
  lines.push(quote ? "Total: to be quoted" : `Total: ${formatINR(subtotal + taxAmount + delivery)}`);
  if (notes.trim()) lines.push("", `Notes: ${notes.trim()}`);
  lines.push("", "Please send this message to submit the request. Opening WhatsApp does not place or confirm the order.");
  return lines.join("\n");
}

export function whatsappHref(message, numberOverride) {
  const number = orderWhatsappNumber(numberOverride);
  if (!number || !message) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

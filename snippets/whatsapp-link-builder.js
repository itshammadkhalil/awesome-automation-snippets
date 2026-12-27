/**
 * Build a WhatsApp click-to-chat link (wa.me) with an optional prefilled
 * message, from a phone number in whatever shape a customer typed it.
 *
 * Handy for "Chat on WhatsApp" buttons, order confirmations and support
 * links generated from form or CRM data. Returns null for numbers that
 * cannot be normalized, so callers can hide the button instead of
 * linking to a broken chat.
 *
 * Usage:
 *   whatsappLink("0300 1234567");
 *   // "https://wa.me/923001234567"
 *   whatsappLink("+92-300-1234567", "Assalam-o-Alaikum, order #42 ki update chahiye");
 *   // "https://wa.me/923001234567?text=Assalam-o-Alaikum%2C%20order%20%2342%20ki%20update%20chahiye"
 */
import { normalizePhone } from "./phone-normalizer.js";

export function whatsappLink(phone, message = "", options = {}) {
  const digits = normalizePhone(phone, { ...options, plus: false });
  if (!digits) return null;

  const text = String(message ?? "").trim();
  return text
    ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${digits}`;
}

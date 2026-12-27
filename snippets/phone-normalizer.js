/**
 * Normalize a phone number to international format for WhatsApp/SMS APIs.
 *
 * Handles the shapes customers actually type: "0300 1234567", "+92-300-1234567",
 * "0092 300 1234567", "(300) 123-4567". Local numbers starting with 0 get the
 * default country code; numbers already carrying a country code are kept.
 *
 * Usage:
 *   normalizePhone("0300 1234567");                 // "+923001234567"
 *   normalizePhone("+1 (415) 555-0132");            // "+14155550132"
 *   normalizePhone("0300 1234567", { plus: false }); // "923001234567"
 */
export function normalizePhone(input, options = {}) {
  const { defaultCountryCode = "92", plus = true } = options;
  let digits = String(input ?? "").replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = defaultCountryCode + digits.slice(1);
  else if (!digits.startsWith(defaultCountryCode) && digits.length <= 10) {
    // Bare local number without trunk 0, e.g. "3001234567".
    digits = defaultCountryCode + digits;
  }

  if (digits.length < 10 || digits.length > 15) return null;
  return plus ? `+${digits}` : digits;
}

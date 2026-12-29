/**
 * Format an amount the way Pakistani customers actually read it:
 * lakh/crore grouping (1,00,000) with an optional short form (Rs 1.5 lakh).
 *
 * Useful for invoices, WhatsApp order confirmations and price lists where
 * Western thousand grouping (100,000) reads wrong to local customers.
 *
 * Usage:
 *   formatPKR(150000);              // "Rs 1,50,000"
 *   formatPKR(150000, { short: true }); // "Rs 1.5 lakh"
 *   formatPKR(25000000, { short: true }); // "Rs 2.5 crore"
 */
export function formatPKR(amount, options = {}) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return null;

  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (options.short) {
    if (abs >= 1e7) return `${sign}Rs ${trim(abs / 1e7)} crore`;
    if (abs >= 1e5) return `${sign}Rs ${trim(abs / 1e5)} lakh`;
    if (abs >= 1e3) return `${sign}Rs ${trim(abs / 1e3)} thousand`;
  }

  const [whole, fraction] = abs.toFixed(2).split(".");
  const grouped = groupLakhCrore(whole);
  const decimals = fraction === "00" ? "" : `.${fraction}`;
  return `${sign}Rs ${grouped}${decimals}`;
}

function trim(n) {
  return Number(n.toFixed(2)).toString();
}

// Indian/Pakistani digit grouping: last 3 digits, then pairs.
function groupLakhCrore(digits) {
  if (digits.length <= 3) return digits;
  const last3 = digits.slice(-3);
  let rest = digits.slice(0, -3);
  const parts = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return [...parts, last3].join(",");
}

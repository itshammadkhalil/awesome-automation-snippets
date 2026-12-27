/**
 * Verify an HMAC-SHA256 webhook signature (Node.js 18+, no dependencies).
 *
 * Works with the common `sha256=<hex>` header format used by GitHub, Stripe-
 * style custom senders, and many automation tools. Always verify against the
 * RAW request body, never a re-serialized JSON object.
 *
 * Usage (Express):
 *   app.post("/hooks", express.raw({ type: "application/json" }), (req, res) => {
 *     const ok = verifyWebhookSignature({
 *       rawBody: req.body, // Buffer
 *       signature: req.get("x-hub-signature-256"),
 *       secret: process.env.WEBHOOK_SECRET,
 *     });
 *     if (!ok) return res.status(401).send("bad signature");
 *     const event = JSON.parse(req.body.toString("utf8"));
 *     // ... handle event
 *   });
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export function signWebhookPayload(rawBody, secret) {
  const body = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody));
  return `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
}

export function verifyWebhookSignature({ rawBody, signature, secret }) {
  if (!signature || !secret || rawBody == null) return false;

  const expected = signWebhookPayload(rawBody, secret);
  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(String(signature).trim());

  // timingSafeEqual throws on length mismatch, and the length check itself
  // leaks nothing useful because valid signatures have a fixed length.
  if (expectedBuf.length !== actualBuf.length) return false;
  return timingSafeEqual(expectedBuf, actualBuf);
}

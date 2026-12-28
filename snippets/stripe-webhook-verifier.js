/**
 * Verify a Stripe webhook signature without the Stripe SDK (Node.js 18+).
 *
 * Stripe signs webhooks with the `Stripe-Signature` header:
 *   t=1492774577,v1=5257a869e7ecebeda32affa62cdca3fa51cad7e77a0e56ff536d0ce8e108d8bd,v0=...
 * The signed payload is `${timestamp}.${rawBody}`, HMAC-SHA256 with your
 * endpoint secret (whsec_...). Always verify against the RAW request body,
 * never a re-serialized JSON object, and reject old timestamps so a captured
 * request cannot be replayed later.
 *
 * Usage (Express):
 *   app.post("/stripe", express.raw({ type: "application/json" }), (req, res) => {
 *     const ok = verifyStripeWebhook({
 *       rawBody: req.body, // Buffer
 *       signatureHeader: req.get("stripe-signature"),
 *       secret: process.env.STRIPE_WEBHOOK_SECRET,
 *     });
 *     if (!ok) return res.status(400).send("bad signature");
 *     const event = JSON.parse(req.body.toString("utf8"));
 *     // ... handle event.type, e.g. "checkout.session.completed"
 *   });
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyStripeWebhook({
  rawBody,
  signatureHeader,
  secret,
  toleranceSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000),
} = {}) {
  if (!signatureHeader || !secret || rawBody == null) return false;

  let timestamp = null;
  const signatures = [];
  for (const part of String(signatureHeader).split(",")) {
    const [key, value] = part.split("=", 2).map((s) => s?.trim());
    if (key === "t") timestamp = Number(value);
    // v1 is the current scheme; v0 is legacy test-mode only, ignore it.
    if (key === "v1" && value) signatures.push(value);
  }
  if (!Number.isFinite(timestamp) || signatures.length === 0) return false;

  // Replay protection: Stripe's own default tolerance is 5 minutes.
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;

  const body = Buffer.isBuffer(rawBody) ? rawBody.toString("utf8") : String(rawBody);
  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected);

  // Stripe may send several v1 values during secret rotation; any match wins.
  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig);
    return sigBuf.length === expectedBuf.length && timingSafeEqual(sigBuf, expectedBuf);
  });
}

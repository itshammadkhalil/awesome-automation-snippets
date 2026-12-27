/**
 * Resilient webhook sender (Node.js 18+, no dependencies).
 *
 * - Times out instead of hanging forever.
 * - Retries only on 429, 5xx, and network/timeout errors.
 * - Uses exponential backoff with jitter between attempts.
 * - Sends an Idempotency-Key header so the receiver can deduplicate
 *   retries of the same event.
 *
 * Usage:
 *   import { sendWebhook } from "./resilient-webhook-sender.js";
 *
 *   const result = await sendWebhook("https://example.com/hooks/orders", {
 *     event: "order.created",
 *     orderId: "ord_123",
 *   });
 *   console.log(result.status, result.attempts);
 */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isRetryableStatus(status) {
  return status === 429 || (status >= 500 && status <= 599);
}

export async function sendWebhook(url, payload, options = {}) {
  const {
    maxAttempts = 4,
    timeoutMs = 10_000,
    baseDelayMs = 500,
    headers = {},
    idempotencyKey = globalThis.crypto?.randomUUID?.() ??
      `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    fetchImpl = globalThis.fetch,
  } = options;

  if (typeof fetchImpl !== "function") {
    throw new TypeError("sendWebhook requires a fetch implementation");
  }

  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl(url, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "content-type": "application/json",
          "idempotency-key": idempotencyKey,
          ...headers,
        },
        body: JSON.stringify(payload),
      });

      if (!isRetryableStatus(response.status) || attempt === maxAttempts) {
        return { status: response.status, attempts: attempt, idempotencyKey };
      }
      lastError = new Error(`Webhook receiver returned ${response.status}`);
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts) break;
    } finally {
      clearTimeout(timer);
    }

    const backoff = baseDelayMs * 2 ** (attempt - 1);
    const jitter = Math.random() * baseDelayMs;
    await sleep(backoff + jitter);
  }

  throw lastError ?? new Error("Webhook delivery failed");
}

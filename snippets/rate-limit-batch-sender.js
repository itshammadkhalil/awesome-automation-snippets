/**
 * Send a batch of items with bounded concurrency and a minimum interval
 * between starts, so you stay inside an API's rate limit.
 *
 * - At most `concurrency` sends run at the same time.
 * - A new send starts no sooner than `minIntervalMs` after the previous start.
 * - One failure does not stop the batch; results come back in input order
 *   as { status: "fulfilled", value } or { status: "rejected", reason }.
 *
 * Usage:
 *   const results = await sendBatch(messages, (msg) => sendWhatsApp(msg), {
 *     concurrency: 3,
 *     minIntervalMs: 250,
 *   });
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function sendBatch(items, send, options = {}) {
  const { concurrency = 3, minIntervalMs = 0 } = options;
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new TypeError("concurrency must be a positive integer");
  }

  const results = new Array(items.length);
  let nextIndex = 0;
  let lastStart = 0;
  let startChain = Promise.resolve();

  // Serialize start times so the interval holds across all workers.
  function waitForSlot() {
    startChain = startChain.then(async () => {
      const wait = lastStart + minIntervalMs - Date.now();
      if (wait > 0) await sleep(wait);
      lastStart = Date.now();
    });
    return startChain;
  }

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      await waitForSlot();
      try {
        results[index] = { status: "fulfilled", value: await send(items[index], index) };
      } catch (reason) {
        results[index] = { status: "rejected", reason };
      }
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

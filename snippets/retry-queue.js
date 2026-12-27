/**
 * A tiny in-memory retry queue with a dead-letter list.
 *
 * Jobs run one at a time. A failing job is retried with exponential backoff
 * up to `maxAttempts`; after that it lands in `deadLetters` with its error,
 * so nothing disappears silently. For durable queues use a real broker
 * (BullMQ, SQS) — this is for scripts and small automation workers.
 *
 * Usage:
 *   const queue = createRetryQueue(async (job) => sendEmail(job), {
 *     maxAttempts: 3,
 *     baseDelayMs: 1000,
 *     onDeadLetter: (job, error) => alert(job, error),
 *   });
 *   queue.push({ to: "user@example.com" });
 *   await queue.drain();
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createRetryQueue(handler, options = {}) {
  const { maxAttempts = 3, baseDelayMs = 1000, onDeadLetter } = options;
  const pending = [];
  const deadLetters = [];
  let running = false;
  let drainWaiters = [];

  async function runJob(job) {
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await handler(job, attempt);
        return;
      } catch (error) {
        lastError = error;
        if (attempt < maxAttempts) await sleep(baseDelayMs * 2 ** (attempt - 1));
      }
    }
    deadLetters.push({ job, error: lastError, attempts: maxAttempts });
    onDeadLetter?.(job, lastError);
  }

  async function pump() {
    if (running) return;
    running = true;
    while (pending.length > 0) {
      await runJob(pending.shift());
    }
    running = false;
    const waiters = drainWaiters;
    drainWaiters = [];
    waiters.forEach((resolve) => resolve());
  }

  return {
    push(job) {
      pending.push(job);
      void pump();
    },
    drain() {
      if (!running && pending.length === 0) return Promise.resolve();
      return new Promise((resolve) => drainWaiters.push(resolve));
    },
    get size() {
      return pending.length;
    },
    deadLetters,
  };
}

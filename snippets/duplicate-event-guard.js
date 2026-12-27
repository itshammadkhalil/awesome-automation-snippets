/**
 * Guard against duplicate webhook deliveries.
 *
 * Providers retry webhooks, so the same event can arrive twice. Keep the
 * event IDs you have processed for a TTL window and skip repeats:
 *
 *   const guard = createDuplicateGuard({ ttlMs: 24 * 60 * 60 * 1000 });
 *
 *   app.post("/hooks", (req, res) => {
 *     if (guard.isDuplicate(req.body.id)) return res.status(200).send("ok");
 *     // ... process the event exactly once
 *   });
 *
 * In-memory only: for multiple server instances, back this with Redis
 * (SET id 1 NX PX ttl) using the same shape.
 */
export function createDuplicateGuard(options = {}) {
  const { ttlMs = 60 * 60 * 1000, maxSize = 10_000 } = options;
  const seen = new Map(); // id -> expiresAt

  function prune(now) {
    for (const [id, expiresAt] of seen) {
      if (expiresAt <= now) seen.delete(id);
    }
    // Hard cap so a flood of unique IDs cannot grow memory forever;
    // Map preserves insertion order, so this evicts the oldest first.
    while (seen.size > maxSize) {
      seen.delete(seen.keys().next().value);
    }
  }

  return {
    /** Returns true if this ID was already seen inside the TTL window. */
    isDuplicate(id) {
      if (id == null || id === "") return false;
      const now = Date.now();
      const expiresAt = seen.get(String(id));
      if (expiresAt && expiresAt > now) return true;
      seen.set(String(id), now + ttlMs);
      prune(now);
      return false;
    },
    has(id) {
      const expiresAt = seen.get(String(id));
      return Boolean(expiresAt && expiresAt > Date.now());
    },
    get size() {
      return seen.size;
    },
  };
}

/**
 * Check whether a URL is healthy: status code, latency, and a hard timeout
 * so a hung server cannot stall your monitoring workflow. Tries HEAD first
 * and falls back to GET for servers that reject HEAD. No dependencies
 * (Node.js 18+ global fetch).
 *
 * Usage:
 *   const result = await checkUrl("https://example.com", { timeoutMs: 5000 });
 *   // { url, ok: true, status: 200, latencyMs: 123 }
 */
export async function checkUrl(url, options = {}) {
  const { timeoutMs = 10_000, fetchImpl = globalThis.fetch } = options;
  const started = Date.now();

  async function attempt(method) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetchImpl(url, {
        method,
        signal: controller.signal,
        redirect: "follow",
      });
    } finally {
      clearTimeout(timer);
    }
  }

  try {
    let response = await attempt("HEAD");
    if (response.status === 405 || response.status === 501) {
      response = await attempt("GET");
    }
    return {
      url,
      ok: response.status >= 200 && response.status < 400,
      status: response.status,
      latencyMs: Date.now() - started,
    };
  } catch (error) {
    return {
      url,
      ok: false,
      status: null,
      latencyMs: Date.now() - started,
      error: error?.name === "AbortError" ? `Timed out after ${timeoutMs}ms` : String(error?.message ?? error),
    };
  }
}

export async function checkUrls(urls, options = {}) {
  return Promise.all(urls.map((url) => checkUrl(url, options)));
}

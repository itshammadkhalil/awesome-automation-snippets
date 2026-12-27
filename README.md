# Awesome Automation Snippets

Practical, dependency-free snippets for building reliable automations with
webhooks, AI agents, and workflow tools like n8n.

## Snippets

| Snippet | What it does |
| --- | --- |
| [`snippets/resilient-webhook-sender.js`](snippets/resilient-webhook-sender.js) | Sends a webhook with a timeout, retries on `429`/`5xx`/network errors, exponential backoff with jitter, and an idempotency key so receivers can safely deduplicate retries. |
| [`snippets/verify-webhook-signature.js`](snippets/verify-webhook-signature.js) | Verifies an HMAC-SHA256 webhook signature (`sha256=<hex>`) against the raw body using a timing-safe comparison. |
| [`snippets/n8n-error-alert-formatter.js`](snippets/n8n-error-alert-formatter.js) | Formats an n8n error-workflow payload into a readable Slack/WhatsApp/Telegram alert with a link to the failed execution. |
| [`snippets/rate-limit-batch-sender.js`](snippets/rate-limit-batch-sender.js) | Sends a batch with bounded concurrency and a minimum interval between starts; one failure does not stop the batch. |
| [`snippets/env-validator.js`](snippets/env-validator.js) | Validates environment variables at startup (required, number, boolean, URL, choices) and fails with one clear error listing every problem. |
| [`snippets/retry-queue.js`](snippets/retry-queue.js) | Tiny in-memory job queue with exponential-backoff retries and a dead-letter list, so failed jobs never disappear silently. |
| [`snippets/csv-to-json.js`](snippets/csv-to-json.js) | Converts CSV text to objects, handling quoted fields, embedded commas/newlines and escaped quotes. |
| [`snippets/whatsapp-template-builder.js`](snippets/whatsapp-template-builder.js) | Builds a WhatsApp Cloud API template-message payload with normalized phone number and header/body parameters. |
| [`snippets/shopify-order-parser.js`](snippets/shopify-order-parser.js) | Normalizes a Shopify orders webhook into a flat shape for alerts, sheets and CRM sync; missing fields never throw. |
| [`snippets/openai-structured-output.js`](snippets/openai-structured-output.js) | Builds an OpenAI strict JSON-Schema structured-output request and parses the response, surfacing refusals as errors. |
| [`snippets/cron-explainer.js`](snippets/cron-explainer.js) | Explains a 5-field cron expression in plain English and computes its next run time. |
| [`snippets/url-health-checker.js`](snippets/url-health-checker.js) | Checks URL health with status, latency and a hard timeout; HEAD with GET fallback. |
| [`snippets/pdf-text-extractor.js`](snippets/pdf-text-extractor.js) | Extracts text from simple PDFs (uncompressed and FlateDecode streams, Tj/TJ operators) with no dependencies. |
| [`snippets/duplicate-event-guard.js`](snippets/duplicate-event-guard.js) | Skips duplicate webhook deliveries by remembering processed event IDs for a TTL window, with a memory cap. |
| [`snippets/phone-normalizer.js`](snippets/phone-normalizer.js) | Normalizes customer-typed phone numbers to international format for WhatsApp/SMS APIs. |
| [`snippets/whatsapp-link-builder.js`](snippets/whatsapp-link-builder.js) | Builds a WhatsApp click-to-chat (wa.me) link with an optional prefilled message from any phone number shape. |

## Why

Automation workflows usually fail at the edges: a receiver times out, a rate
limit kicks in, or a retry delivers the same event twice. These snippets are
small building blocks for handling those cases without pulling in a framework.

## Roadmap

- [x] n8n error-workflow alert formatter
- [x] Signed webhook verification (HMAC) helper
- [x] Rate-limit aware batch sender

## Author

Built by [Muhammad Hammad Khalil](https://github.com/itshammadkhalil) —
full-stack developer and automation engineer at
[NovaStack Ltd](https://novastackltd.com).

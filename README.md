# Awesome Automation Snippets

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Snippets](https://img.shields.io/badge/snippets-21-blue.svg)](#snippets)
[![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)](#why)

Practical, dependency-free JavaScript snippets for building reliable
automations with webhooks, WhatsApp, Shopify, AI agents, and workflow tools
like n8n. Every snippet is a single file using only Node.js built-ins — copy
it into your project and run it, no `npm install` needed.

## Quick start

```js
import { sendWebhook } from './snippets/resilient-webhook-sender.js';

await sendWebhook('https://example.com/hook', { orderId: 42 });
// Retries on 429/5xx/network errors with backoff + jitter, and sends an
// idempotency key so the receiver can safely deduplicate retries.
```

```js
import { whatsappLink } from './snippets/whatsapp-link-builder.js';

whatsappLink('0300 1234567', 'Hi, I want to place an order');
// => https://wa.me/923001234567?text=Hi%2C%20I%20want%20to%20place%20an%20order
```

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
| [`snippets/stripe-webhook-verifier.js`](snippets/stripe-webhook-verifier.js) | Verifies a Stripe webhook signature (`t=...,v1=...`) without the Stripe SDK, with timestamp tolerance against replay attacks. |
| [`snippets/telegram-message-formatter.js`](snippets/telegram-message-formatter.js) | Escapes Telegram MarkdownV2 correctly, formats key/value alerts, and sends them via the Bot API with readable errors. |
| [`snippets/twilio-sms-sender.js`](snippets/twilio-sms-sender.js) | Sends an SMS through Twilio's REST API without the SDK — E.164 normalization, Messaging Service support, clear error codes. |
| [`snippets/pkr-formatter.js`](snippets/pkr-formatter.js) | Formats PKR amounts with lakh/crore grouping (Rs 1,50,000) and an optional short form (Rs 1.5 lakh). |
| [`snippets/slug-generator.js`](snippets/slug-generator.js) | Turns any title into a clean URL slug, handling accents, punctuation and length limits. |

## Why

Automation workflows usually fail at the edges: a receiver times out, a rate
limit kicks in, or a retry delivers the same event twice. These snippets are
small building blocks for handling those cases without pulling in a framework.

## Roadmap

- [x] Stripe webhook signature verifier
- [x] Twilio SMS sender with delivery-status parsing
- [x] Telegram bot message formatter
- [ ] Google Sheets append helper (service-account auth)
- [ ] Supabase REST query builder

Want one of these sooner, or have a snippet idea of your own? Open an issue
or see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) — use these snippets freely in personal and commercial
projects.

## Author

Built by [Muhammad Hammad Khalil](https://github.com/itshammadkhalil) —
full-stack developer and automation engineer at
[NovaStack Ltd](https://novastackltd.com).

If a snippet here saved you time, a star helps other builders find it.

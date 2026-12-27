# Awesome Automation Snippets

Practical, dependency-free snippets for building reliable automations with
webhooks, AI agents, and workflow tools like n8n.

## Snippets

| Snippet | What it does |
| --- | --- |
| [`snippets/resilient-webhook-sender.js`](snippets/resilient-webhook-sender.js) | Sends a webhook with a timeout, retries on `429`/`5xx`/network errors, exponential backoff with jitter, and an idempotency key so receivers can safely deduplicate retries. |

## Why

Automation workflows usually fail at the edges: a receiver times out, a rate
limit kicks in, or a retry delivers the same event twice. These snippets are
small building blocks for handling those cases without pulling in a framework.

## Roadmap

- [ ] n8n error-workflow alert formatter
- [ ] Signed webhook verification (HMAC) helper
- [ ] Rate-limit aware batch sender

## Author

Built by [Muhammad Hammad Khalil](https://github.com/itshammadkhalil) —
full-stack developer and automation engineer at
[NovaStack Ltd](https://novastackltd.com).

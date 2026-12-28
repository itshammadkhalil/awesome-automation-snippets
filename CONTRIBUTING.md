# Contributing

Thanks for stopping by. This repo collects small, dependency-free JavaScript
snippets for reliable automations — webhooks, WhatsApp, Shopify, n8n, AI
agents, and the glue code between them.

## Adding a snippet

1. One snippet per file in `snippets/`, named in kebab-case
   (e.g. `stripe-webhook-verifier.js`).
2. No external dependencies — Node.js built-ins only, so anyone can copy the
   file into their project and run it.
3. Start the file with a short comment: what it does, how to call it, and one
   usage example.
4. Handle the edge cases you would hit in production (timeouts, retries,
   malformed input) and fail with a clear error instead of throwing something
   cryptic.
5. Test it locally before opening a pull request, and describe the test cases
   in the PR.
6. Add a row for your snippet to the table in `README.md`.

## Reporting a problem

Open an issue with the snippet name, what you passed in, what you expected,
and what actually happened. A minimal reproduction helps a lot.

## Ideas

Snippet requests are welcome as issues — if you keep rewriting the same
automation glue code, it probably belongs here.

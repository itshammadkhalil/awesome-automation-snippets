/**
 * Helpers for OpenAI structured outputs (JSON Schema mode) without the SDK.
 *
 * `buildStructuredRequest` creates the Chat Completions request body with a
 * strict JSON Schema response format; `parseStructuredResponse` extracts and
 * parses the model's JSON, surfacing refusals as errors instead of returning
 * half-valid data to your workflow.
 *
 * Usage:
 *   const body = buildStructuredRequest({
 *     model: "gpt-4o-mini",
 *     system: "Extract the lead details.",
 *     user: messageText,
 *     schemaName: "lead",
 *     schema: {
 *       type: "object",
 *       properties: {
 *         name: { type: "string" },
 *         budget: { type: ["number", "null"] },
 *       },
 *       required: ["name", "budget"],
 *       additionalProperties: false,
 *     },
 *   });
 *   const res = await fetch("https://api.openai.com/v1/chat/completions", {
 *     method: "POST",
 *     headers: {
 *       authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
 *       "content-type": "application/json",
 *     },
 *     body: JSON.stringify(body),
 *   });
 *   const lead = parseStructuredResponse(await res.json());
 */
export function buildStructuredRequest({ model, system, user, schemaName, schema }) {
  if (!model || !schemaName || !schema) {
    throw new TypeError("model, schemaName and schema are required");
  }
  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push({ role: "user", content: user ?? "" });

  return {
    model,
    messages,
    response_format: {
      type: "json_schema",
      json_schema: { name: schemaName, strict: true, schema },
    },
  };
}

export function parseStructuredResponse(response) {
  const message = response?.choices?.[0]?.message;
  if (!message) throw new Error("OpenAI response has no message");
  if (message.refusal) throw new Error(`Model refused: ${message.refusal}`);
  if (!message.content) throw new Error("OpenAI response content is empty");
  return JSON.parse(message.content);
}

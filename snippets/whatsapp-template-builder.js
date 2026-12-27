/**
 * Build a WhatsApp Cloud API template-message payload.
 *
 * Template messages are the only way to start a conversation outside the
 * 24-hour customer-service window. This builds the JSON body for
 * POST https://graph.facebook.com/v21.0/<PHONE_NUMBER_ID>/messages
 * (you still send it with your own access token).
 *
 * Usage:
 *   const payload = buildWhatsAppTemplateMessage({
 *     to: "+92 300 1234567",
 *     template: "order_confirmation",
 *     language: "en",
 *     bodyParams: ["Ali", "#1042", "Rs 2,500"],
 *   });
 *   await fetch(url, {
 *     method: "POST",
 *     headers: {
 *       authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
 *       "content-type": "application/json",
 *     },
 *     body: JSON.stringify(payload),
 *   });
 */
export function buildWhatsAppTemplateMessage({
  to,
  template,
  language = "en",
  bodyParams = [],
  headerParams = [],
}) {
  const phone = String(to ?? "").replace(/\D/g, "");
  if (!phone) throw new TypeError("to must contain a phone number");
  if (!template) throw new TypeError("template name is required");

  const components = [];
  if (headerParams.length > 0) {
    components.push({
      type: "header",
      parameters: headerParams.map((text) => ({ type: "text", text: String(text) })),
    });
  }
  if (bodyParams.length > 0) {
    components.push({
      type: "body",
      parameters: bodyParams.map((text) => ({ type: "text", text: String(text) })),
    });
  }

  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: phone,
    type: "template",
    template: {
      name: template,
      language: { code: language },
      ...(components.length > 0 ? { components } : {}),
    },
  };
}

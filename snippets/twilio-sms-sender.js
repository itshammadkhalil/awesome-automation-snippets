/**
 * Send an SMS with Twilio's REST API, no SDK needed (Node.js 18+).
 *
 * The Twilio SDK is heavy for one API call. This snippet posts form-encoded
 * data with HTTP Basic auth (Account SID + Auth Token), normalizes the
 * destination number to E.164 using the phone-normalizer snippet, and turns
 * Twilio's error payload into a readable Error with the numeric error code.
 *
 * Usage:
 *   const message = await sendTwilioSms({
 *     accountSid: process.env.TWILIO_ACCOUNT_SID,
 *     authToken: process.env.TWILIO_AUTH_TOKEN,
 *     from: "+15551234567",          // your Twilio number, or a Messaging Service SID
 *     to: "0300 1234567",            // local shapes are normalized to +92...
 *     body: "Your order has shipped.",
 *   });
 *   console.log(message.sid, message.status); // "SM...", "queued"
 */
import { normalizePhone } from "./phone-normalizer.js";

export async function sendTwilioSms({
  accountSid,
  authToken,
  from,
  to,
  body,
  statusCallback,
  fetchImpl = fetch,
} = {}) {
  if (!accountSid || !authToken || !from || !to || !body) {
    throw new Error("accountSid, authToken, from, to and body are required");
  }
  const destination = normalizePhone(to);
  if (!destination) throw new Error(`Cannot normalize destination number: ${to}`);

  const form = new URLSearchParams({ To: destination, Body: body });
  // A Messaging Service SID (MG...) goes in MessagingServiceSid, a phone
  // number goes in From. Mixing them up is a common Twilio 400 error.
  if (String(from).startsWith("MG")) form.set("MessagingServiceSid", from);
  else form.set("From", from);
  if (statusCallback) form.set("StatusCallback", statusCallback);

  const res = await fetchImpl(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: form,
    },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.message ?? `HTTP ${res.status}`;
    const code = data.code ? ` (Twilio error ${data.code})` : "";
    throw new Error(`Twilio SMS failed: ${detail}${code}`);
  }
  return data; // { sid, status, to, from, ... }
}

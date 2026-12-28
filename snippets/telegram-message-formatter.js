/**
 * Format and send Telegram bot messages safely (Node.js 18+, no dependencies).
 *
 * Telegram's MarkdownV2 parse mode rejects unescaped special characters, which
 * is the number one cause of "can't parse entities" errors in alert bots.
 * escapeMarkdownV2() escapes user-generated text; formatTelegramAlert() builds
 * a clean alert from a title + key/value fields; sendTelegramMessage() posts
 * it with the Bot API and surfaces Telegram's error description on failure.
 *
 * Usage:
 *   const text = formatTelegramAlert("New order", {
 *     Customer: "Ali (Lahore)",
 *     Total: "Rs 1,500",
 *     Status: "paid!",
 *   });
 *   await sendTelegramMessage({
 *     botToken: process.env.TELEGRAM_BOT_TOKEN,
 *     chatId: process.env.TELEGRAM_CHAT_ID,
 *     text,
 *   });
 */

// Every character MarkdownV2 requires to be escaped outside code blocks.
const MARKDOWN_V2_SPECIALS = /[_*[\]()~`>#+\-=|{}.!\\]/g;

export function escapeMarkdownV2(text) {
  return String(text ?? "").replace(MARKDOWN_V2_SPECIALS, "\\$&");
}

export function formatTelegramAlert(title, fields = {}) {
  const lines = [`*${escapeMarkdownV2(title)}*`];
  for (const [key, value] of Object.entries(fields)) {
    if (value == null || value === "") continue;
    lines.push(`${escapeMarkdownV2(key)}: ${escapeMarkdownV2(value)}`);
  }
  return lines.join("\n");
}

export async function sendTelegramMessage({ botToken, chatId, text, fetchImpl = fetch } = {}) {
  if (!botToken || !chatId || !text) {
    throw new Error("botToken, chatId and text are required");
  }
  const res = await fetchImpl(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "MarkdownV2",
      disable_web_page_preview: true,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    throw new Error(`Telegram sendMessage failed: ${data.description ?? res.status}`);
  }
  return data.result;
}

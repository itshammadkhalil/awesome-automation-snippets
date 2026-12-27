/**
 * Extract text from simple PDFs without dependencies (Node.js 18+).
 *
 * Handles uncompressed and FlateDecode content streams and the Tj / TJ text
 * operators that most generators emit for basic documents (invoices, reports,
 * receipts). It is NOT a full PDF parser: scanned/image PDFs, complex font
 * encodings (ToUnicode CMaps) and encrypted files need a real library such
 * as pdf-parse or pdfjs-dist. For quick automation jobs this is often enough.
 *
 * Usage:
 *   import { readFile } from "node:fs/promises";
 *   const text = extractPdfText(await readFile("invoice.pdf"));
 */
import { inflateSync } from "node:zlib";

function decodePdfString(raw) {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\([()\\])/g, "$1");
}

function textFromContentStream(content) {
  const pieces = [];
  // (text) Tj  and  [(te) 10 (xt)] TJ
  const pattern = /\((?:\\.|[^()\\])*\)\s*Tj|\[(?:[^\]])*\]\s*TJ/g;
  let match;
  while ((match = pattern.exec(content)) !== null) {
    const chunk = match[0];
    const strings = chunk.match(/\((?:\\.|[^()\\])*\)/g) ?? [];
    pieces.push(strings.map((s) => decodePdfString(s.slice(1, -1))).join(""));
  }
  return pieces.join("\n");
}

export function extractPdfText(buffer) {
  const pdf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  const latin = pdf.toString("latin1");
  const texts = [];

  let index = 0;
  while (true) {
    const streamStart = latin.indexOf("stream", index);
    if (streamStart === -1) break;
    const dataStart = streamStart + "stream".length + (latin[streamStart + 6] === "\r" ? 2 : 1);
    const streamEnd = latin.indexOf("endstream", dataStart);
    if (streamEnd === -1) break;

    const dict = latin.slice(Math.max(0, streamStart - 500), streamStart);
    const raw = pdf.subarray(dataStart, streamEnd);
    let content = null;
    if (dict.includes("FlateDecode")) {
      try {
        content = inflateSync(raw).toString("latin1");
      } catch {
        content = null; // not a text stream (image/font), skip it
      }
    } else {
      content = raw.toString("latin1");
    }

    if (content && (content.includes(" Tj") || content.includes(" TJ"))) {
      const text = textFromContentStream(content).trim();
      if (text) texts.push(text);
    }
    index = streamEnd + "endstream".length;
  }

  return texts.join("\n\n");
}

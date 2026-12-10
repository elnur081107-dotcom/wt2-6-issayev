export const MAX_BODY_BYTES = 10 * 1024;

export class PayloadTooLargeError extends Error {
  constructor() {
    super("Request body exceeds 10 KB limit");
    this.statusCode = 413;
  }
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function sendHtml(res, statusCode, html, extraHeaders = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
    ...extraHeaders
  });
  res.end(html);
}

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

export async function readFormBody(req) {
  let bytesRead = 0;
  const chunks = [];

  for await (const chunk of req) {
    const bufferChunk = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytesRead += bufferChunk.length;
    if (bytesRead > MAX_BODY_BYTES) {
      req.destroy();
      throw new PayloadTooLargeError();
    }
    chunks.push(bufferChunk);
  }

  const rawText = Buffer.concat(chunks).toString("utf8");
  const params = new URLSearchParams(rawText);
  const data = {};
  for (const [key, value] of params.entries()) {
    data[key] = value;
  }
  return data;
}

export function parseQuery(urlObj) {
  const query = {};
  for (const [key, value] of urlObj.searchParams.entries()) {
    query[key] = value;
  }
  return query;
}

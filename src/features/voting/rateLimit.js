const DEFAULT_COOLDOWN_SECONDS = 60;
const MAX_COOLDOWN_SECONDS = 300;

function readHeader(headers, name) {
  if (!headers) return null;
  if (typeof headers.get === "function") {
    const value = headers.get(name) ?? headers.get(name.toLowerCase());
    if (value != null) return value;
  }
  return headers[name] ?? headers[name.toLowerCase()] ?? null;
}

function boundedSeconds(value) {
  if (!Number.isFinite(value)) return null;
  return Math.min(MAX_COOLDOWN_SECONDS, Math.max(1, Math.ceil(value)));
}

export function retryAfterSeconds(error, nowMs = Date.now()) {
  const headers = error?.response?.headers;
  const retryAfter = readHeader(headers, "Retry-After");
  if (retryAfter != null) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return boundedSeconds(seconds);
    const retryAt = Date.parse(retryAfter);
    if (Number.isFinite(retryAt)) return boundedSeconds((retryAt - nowMs) / 1000);
  }

  const reset = Number(readHeader(headers, "X-RateLimit-Reset"));
  if (Number.isFinite(reset) && reset > 0) {
    return boundedSeconds(reset - nowMs / 1000);
  }

  return DEFAULT_COOLDOWN_SECONDS;
}

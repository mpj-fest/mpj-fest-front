import { test } from "node:test";
import assert from "node:assert/strict";
import { retryAfterSeconds } from "../src/features/voting/rateLimit.js";

const response = (headers) => ({ response: { headers } });

test("uses Retry-After seconds from Laravel throttling response", () => {
  assert.equal(retryAfterSeconds(response({ "retry-after": "37" }), 0), 37);
});

test("supports AxiosHeaders and HTTP date Retry-After values", () => {
  const headers = { get: (key) => key === "Retry-After" ? "Thu, 01 Jan 1970 00:01:00 GMT" : null };
  assert.equal(retryAfterSeconds(response(headers), 0), 60);
});

test("falls back to X-RateLimit-Reset or a bounded default", () => {
  assert.equal(retryAfterSeconds(response({ "x-ratelimit-reset": "160" }), 100_000), 60);
  assert.equal(retryAfterSeconds(response({}), 0), 60);
});

test("never reports negative or unbounded cooldown values", () => {
  assert.equal(retryAfterSeconds(response({ "retry-after": "-5" }), 0), 1);
  assert.equal(retryAfterSeconds(response({ "retry-after": "999999" }), 0), 300);
});

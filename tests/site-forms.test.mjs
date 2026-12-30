import test from "node:test";
import assert from "node:assert/strict";
import { mapSubmitResult } from "../src/lib/formResult.mjs";

test("a database error is a save failure, not a rate limit", () => {
  assert.deepEqual(mapSubmitResult(null, { message: "timeout" }), {
    status: 503,
    body: { error: "Could not save. Try again." },
  });
});

test("a real rate-limit deny stays 429", () => {
  assert.deepEqual(mapSubmitResult({ ok: false, code: "rate_limited" }, null), {
    status: 429,
    body: { error: "Too many requests. Please try again later." },
  });
});

test("a duplicate waitlist email stays 409", () => {
  assert.deepEqual(mapSubmitResult({ ok: false, code: "duplicate" }, null), {
    status: 409,
    body: { error: "This email is already on the waitlist" },
  });
});

test("a successful insert returns success", () => {
  assert.deepEqual(mapSubmitResult({ ok: true }, null), {
    status: 200,
    body: { success: true },
  });
});

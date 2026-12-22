import test from "node:test";
import assert from "node:assert/strict";
import { inviteConfig } from "../src/app/api/demo-invite/config.mjs";

const credentials = { SUPABASE_URL: "https://example.invalid", SUPABASE_SERVICE_ROLE_KEY: "private" };

test("the invite stays off even when a destination and database are configured", () => {
  const env = { ...credentials, DEMO_INVITE_APP_URL: "https://app.example.invalid" };
  for (const mode of [undefined, "", "off", "true", "WAITLIST", "other"]) {
    assert.deepEqual(inviteConfig({ ...env, DEMO_INVITE_MODE: mode }), { mode: "off" });
  }
});

test("waitlist requires the existing integration and exposes no credentials", () => {
  const mode = { DEMO_INVITE_MODE: "waitlist" };
  for (const partial of [{}, { SUPABASE_URL: "url" }, { SUPABASE_SERVICE_ROLE_KEY: "key" }]) {
    assert.deepEqual(inviteConfig({ ...mode, ...partial }), { mode: "off" });
  }
  assert.deepEqual(inviteConfig({ ...mode, ...credentials }), { mode: "waitlist" });
});

test("app mode needs a public HTTPS destination without embedded credentials", () => {
  const config = (url) => inviteConfig({ ...credentials, DEMO_INVITE_MODE: "app", DEMO_INVITE_APP_URL: url });
  for (const url of [undefined, "", "/join", "http://example.invalid", "https://user:key@example.invalid", "javascript:void(0)"]) {
    assert.deepEqual(config(url), { mode: "off" });
  }
  const url = "https://app.example.invalid/join";
  assert.deepEqual(config(url), { mode: "app", url });
});

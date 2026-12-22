// Only public fields may cross from server configuration into the demo.
export function inviteConfig(env) {
  const mode = env.DEMO_INVITE_MODE;
  if (mode === "waitlist" && env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    return { mode };
  }
  if (mode === "app" && URL.canParse(env.DEMO_INVITE_APP_URL)) {
    const url = new URL(env.DEMO_INVITE_APP_URL);
    if (url.protocol === "https:" && !url.username && !url.password) {
      return { mode, url: url.href };
    }
  }
  return { mode: "off" };
}

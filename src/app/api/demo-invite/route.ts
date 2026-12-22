import { inviteConfig } from "./config.mjs";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(inviteConfig(process.env), { headers: { "Cache-Control": "no-store" } });
}

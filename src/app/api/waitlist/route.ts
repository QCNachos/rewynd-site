import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { validateWaitlist } from "@/lib/validations";
import { getClientIp } from "@/lib/clientIp";
import { mapSubmitResult, SAVE_FAILED } from "@/lib/formResult.mjs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const result = validateWaitlist(body as Record<string, unknown>);
  if (!result.valid) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  try {
    const supabase = getSupabase();
    const ip = await getClientIp();
    const { data, error } = await supabase.rpc("submit_site_waitlist", {
      p_name: result.data.name,
      p_email: result.data.email,
      p_role: result.data.role,
      p_company: result.data.company || null,
      p_notes: result.data.notes || null,
      p_source: "rewynd.tech",
      p_ip: ip,
    });

    if (error) {
      console.error(
        "Waitlist save failed:",
        error.code || "rpc_error",
        error.message || "no_message"
      );
    }

    const mapped = mapSubmitResult(data, error);
    return NextResponse.json(mapped.body, { status: mapped.status });
  } catch {
    return NextResponse.json({ error: SAVE_FAILED }, { status: 503 });
  }
}

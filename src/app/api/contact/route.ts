import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { validateContact } from "@/lib/validations";
import { getClientIp } from "@/lib/clientIp";
import { mapSubmitResult, SAVE_FAILED } from "@/lib/formResult.mjs";
import { sendContactMail } from "@/lib/contactMail";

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

  const result = validateContact(body as Record<string, unknown>);
  if (!result.valid) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  try {
    const supabase = getSupabase();
    const ip = await getClientIp();
    const { data, error } = await supabase.rpc("submit_site_contact", {
      p_name: result.data.name,
      p_email: result.data.email,
      p_category: result.data.category,
      p_message: result.data.message,
      p_source: "rewynd.tech",
      p_ip: ip,
    });

    if (error) {
      console.error(
        "Contact save failed:",
        error.code || "rpc_error",
        error.message || "no_message"
      );
    }

    const mapped = mapSubmitResult(data, error);
    if (mapped.status === 200) {
      try {
        await sendContactMail(result.data);
      } catch (mailError) {
        const name = mailError instanceof Error ? mailError.name : "mail_error";
        console.error("Contact mail failed:", name);
      }
    }

    return NextResponse.json(mapped.body, { status: mapped.status });
  } catch {
    return NextResponse.json({ error: SAVE_FAILED }, { status: 503 });
  }
}

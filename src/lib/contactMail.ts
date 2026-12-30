import { createHash } from "node:crypto";
import { Resend } from "resend";

export interface ContactMailInput {
  name: string;
  email: string;
  category: string;
  message: string;
}

const TEMPLATE_VAR_MAX = 2000;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function clipTemplateVar(value: string): string {
  const clipped =
    value.length <= TEMPLATE_VAR_MAX
      ? value
      : `${value.slice(0, TEMPLATE_VAR_MAX - 3)}...`;
  const escaped = escapeHtml(clipped);
  if (escaped.length <= TEMPLATE_VAR_MAX) return escaped;
  return `${escaped.slice(0, TEMPLATE_VAR_MAX - 3)}...`;
}

function contactIdempotencyKey(input: ContactMailInput): string {
  const digest = createHash("sha256")
    .update(
      [input.name, input.email, input.category, input.message].join("\n"),
      "utf8"
    )
    .digest("hex");
  return `contact/${digest}`;
}

export async function sendContactMail(input: ContactMailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  const from = process.env.CONTACT_FROM;
  const templateId = process.env.CONTACT_TEMPLATE_ID;

  if (!apiKey || !to || !from || !templateId) {
    console.error(
      "Contact mail skipped: missing RESEND_API_KEY, CONTACT_TO, CONTACT_FROM, or CONTACT_TEMPLATE_ID"
    );
    return;
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send(
      {
        from,
        to: [to],
        replyTo: input.email,
        subject: `Rewynd contact: ${input.category}`,
        template: {
          id: templateId,
          variables: {
            NAME: clipTemplateVar(input.name),
            VISITOR_EMAIL: clipTemplateVar(input.email),
            CATEGORY: clipTemplateVar(input.category),
            MESSAGE: clipTemplateVar(input.message),
          },
        },
      },
      { idempotencyKey: contactIdempotencyKey(input) }
    );

    if (error) {
      console.error("Contact mail failed:", error.name);
      return;
    }

    if (data?.id) {
      console.info("Contact mail sent:", data.id);
    }
  } catch (mailError) {
    const name = mailError instanceof Error ? mailError.name : "mail_error";
    console.error("Contact mail failed:", name);
  }
}

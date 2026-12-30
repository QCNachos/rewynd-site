export const SAVE_FAILED = "Could not save. Try again.";
export const RATE_LIMITED = "Too many requests. Please try again later.";
export const DUPLICATE_WAITLIST = "This email is already on the waitlist";

export function mapSubmitResult(data, error) {
  if (error) {
    return { status: 503, body: { error: SAVE_FAILED } };
  }

  const code = data && typeof data === "object" ? data.code : undefined;
  if (code === "rate_limited") {
    return { status: 429, body: { error: RATE_LIMITED } };
  }
  if (code === "duplicate") {
    return { status: 409, body: { error: DUPLICATE_WAITLIST } };
  }
  if (data && typeof data === "object" && data.ok === true) {
    return { status: 200, body: { success: true } };
  }

  return { status: 503, body: { error: SAVE_FAILED } };
}

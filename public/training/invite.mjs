const sessionKey = "rewynd:demo-invite";
const dialog = document.querySelector("#invite");
const form = dialog.querySelector("form");
const submit = form.querySelector("button");
const message = dialog.querySelector("#invite-message");
const app = dialog.querySelector("#invite-app");
let pending;
let autoClose;
let shown = false;

// A storage restriction should never block a trade or the results screen.
try {
  shown = sessionStorage.getItem(sessionKey) === "shown";
} catch {
  // Use the in-memory guard for this page.
}

export function cancelInvite() {
  pending?.abort();
  pending = undefined;
  if (dialog.open) dialog.close();
}

export function scheduleInvite() {
  if (shown || pending) return;
  pending = new AbortController();
  const { signal } = pending;
  // Leave the chart reveal and the first few seconds of the recap uninterrupted.
  const timer = setTimeout(async () => {
    try {
      const response = await fetch("/api/demo-invite", { signal, cache: "no-store" });
      if (!response.ok) return;
      const config = await response.json();
      if (signal.aborted || document.hidden || document.querySelector("dialog[open]")) return;
      if (config.mode === "waitlist") {
        form.hidden = false;
      } else if (config.mode === "app" && config.url?.startsWith("https://")) {
        dialog.querySelector("#invite-description").textContent =
          "Continue to the Rewynd app to sign up. Trader points are planned for a future release.";
        app.href = config.url;
        app.hidden = false;
      } else {
        return;
      }
      dialog.showModal();
      shown = true;
      autoClose = setTimeout(() => dialog.close(), 30_000);
      try {
        sessionStorage.setItem(sessionKey, "shown");
      } catch {
        // The in-memory guard is still active.
      }
    } catch {
      // Configuration is optional. Stay on the recap if unavailable or cancelled.
    } finally {
      if (!signal.aborted) pending = undefined;
    }
  }, 4_000);
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
}

// Once the visitor engages, keep the form available until they dismiss it.
function keepOpen() {
  clearTimeout(autoClose);
}
for (const event of ["pointerdown", "keydown", "input"]) {
  dialog.addEventListener(event, keepOpen);
}
dialog.addEventListener("close", () => {
  keepOpen();
  form.reset();
});
dialog.querySelector("#invite-close").onclick = () => dialog.close();
dialog.querySelector("#invite-back").onclick = () => dialog.close();
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled || form.hidden) return;
  keepOpen();
  submit.disabled = true;
  submit.textContent = "Joining…";
  message.textContent = "";
  const data = new FormData(form);
  try {
    const response = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name").trim(),
        email: data.get("email").trim(),
        role: "trader",
        notes: "Joined from the trading demo.",
      }),
    });
    const result = await response.json();
    if (response.status === 409 || (response.ok && result.success)) {
      form.hidden = true;
      form.reset();
      dialog.querySelector("#invite-title").textContent =
        response.status === 409 ? "You’re already on the list." : "You’re on the list.";
      dialog.querySelector("#invite-description").textContent =
        "We’ll email you when trader access opens.";
      dialog.querySelector("#invite-back").focus();
      message.textContent = "No funds or points were issued.";
    } else {
      message.textContent = result.error || "Couldn’t join the waitlist. Please try again.";
    }
  } catch {
    message.textContent = "Couldn’t reach the waitlist. Check your connection and try again.";
  } finally {
    submit.disabled = false;
    submit.textContent = "Join the waitlist";
  }
});

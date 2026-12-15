import "server-only";
import type { ReminderMessage } from "@confetti/core/reminders";

// Delivery providers, called with plain fetch (no SDKs).

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const RESEND_URL = "https://api.resend.com/emails";
// Expo accepts up to 100 messages per request.
const EXPO_BATCH = 100;

export type PushResult = { ok: boolean; unregisteredTokens: string[] };

// Sends one message to each token. ok = at least one device accepted it.
export const sendPush = async (tokens: string[], message: ReminderMessage): Promise<PushResult> => {
  const unregisteredTokens: string[] = [];
  let accepted = 0;
  for (let start = 0; start < tokens.length; start += EXPO_BATCH) {
    const batch = tokens.slice(start, start + EXPO_BATCH);
    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(process.env.EXPO_ACCESS_TOKEN ? { Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}` } : {}),
      },
      body: JSON.stringify(
        batch.map((to) => ({
          to,
          title: message.title,
          body: message.body,
          sound: "default",
          // Read by the app to open the right screen when tapped.
          data: message.personId ? { personId: message.personId } : { screen: "upcoming" },
        })),
      ),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);
    if (!response?.ok) continue;
    const json = (await response.json().catch(() => null)) as {
      data?: { status: "ok" | "error"; details?: { error?: string } }[];
    } | null;
    json?.data?.forEach((ticket, index) => {
      if (ticket.status === "ok") accepted += 1;
      else if (ticket.details?.error === "DeviceNotRegistered") unregisteredTokens.push(batch[index]);
    });
  }
  return { ok: accepted > 0, unregisteredTokens };
};

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY);

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The morning summary email.
export const sendEmail = async (to: string, message: ReminderMessage, appUrl: string): Promise<boolean> => {
  const remindersUrl = `${appUrl}/reminders`;
  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
    body: JSON.stringify({
      from: process.env.REMINDER_EMAIL_FROM || "Confetti <reminders@mail.nevermissaday.app>",
      to,
      subject: message.title,
      text: `${message.title}\n\n${message.body}\n\nOpen Confetti: ${appUrl}\n\nTo stop these emails, turn off Email on ${remindersUrl}`,
      html: `<div style="font-family:system-ui,sans-serif;color:#3b2419;max-width:480px">
<h2 style="font-family:Georgia,serif;font-weight:600">${escapeHtml(message.title)}</h2>
<p style="font-size:16px;line-height:1.5">${escapeHtml(message.body)}</p>
<p><a href="${appUrl}" style="color:#3b2419;font-weight:600">Open Confetti</a></p>
<p style="font-size:12px;color:#6b4e3e">To stop these emails, turn off Email on your <a href="${remindersUrl}" style="color:#6b4e3e">Reminders page</a>.</p>
</div>`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  return Boolean(response?.ok);
};

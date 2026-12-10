import { timingSafeEqual } from "node:crypto";
import { runReminders } from "@/lib/reminders/run";

// The reminder worker, called every 15 minutes by Supabase Cron with
// "Authorization: Bearer <REMINDERS_CRON_SECRET>". Setup:
// docs/notifications.md → "Setting it up". The response holds counts only.

const reply = (body: object, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const isAuthorised = (header: string | null, secret: string) => {
  const given = Buffer.from(header ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
};

export async function POST(request: Request) {
  const secret = process.env.REMINDERS_CRON_SECRET;
  if (!secret || secret.length < 32 || !process.env.SUPABASE_SECRET_KEY) {
    return reply({ ok: false, error: "Reminders aren’t configured." }, 503);
  }
  if (!isAuthorised(request.headers.get("authorization"), secret)) {
    return reply({ ok: false, error: "Unauthorised." }, 401);
  }

  try {
    const summary = await runReminders(new Date(), new URL(request.url).origin);
    return reply({ ok: true, ...summary }, 200);
  } catch (error) {
    console.error("reminders run failed", error);
    return reply({ ok: false, error: "Run failed." }, 500);
  }
}

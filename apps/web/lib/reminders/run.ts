import "server-only";
import { PERSON_COLUMNS, toPerson, type PersonRow } from "@confetti/core/database";
import type { DueReminder } from "@confetti/core/reminders";
import type { IsoDate } from "@confetti/core/dates";
import { toOwnBirthday } from "@confetti/core/ownBirthday";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildDeliveries,
  deliveryKey,
  getBirthdayGreeting,
  getDueUsers,
  getUserReminders,
  toReminderSettings,
  type Channel,
  type Greeting,
  type ReminderUser,
} from "./plan";
import { isEmailConfigured, sendEmail, sendPush } from "./send";

// One run of the reminder worker (every 15 minutes, from Supabase Cron).
// Reads current data each time, so deleted birthdays and switched-off
// reminders are never sent. Each reminder is claimed in reminder_deliveries
// before sending; the unique key means overlapping or repeated runs can't
// send it twice. Failed sends are retried by later runs within the catch-up
// window, up to MAX_ATTEMPTS. On the user's own birthday a greeting leads
// the message (Phase 7.9), claimed the same way in own_birthday_deliveries.

const MAX_ATTEMPTS = 3;
const KEEP_DELIVERIES_DAYS = 400;

export type RunSummary = { dueUsers: number; sent: number; failed: number };

type Admin = ReturnType<typeof createAdminClient>;

export const runReminders = async (now: Date, appUrl: string): Promise<RunSummary> => {
  const db = createAdminClient();
  const summary: RunSummary = { dueUsers: 0, sent: 0, failed: 0 };
  const emailAvailable = isEmailConfigured();

  // Who could receive anything: users with a phone registered, or email on.
  const [settingsReply, devicesReply] = await Promise.all([
    db.from("reminder_settings").select("*"),
    db.from("push_devices").select("user_id, token"),
  ]);
  if (settingsReply.error) throw settingsReply.error;
  if (devicesReply.error) throw devicesReply.error;

  const settingsByUser = new Map(settingsReply.data.map((row) => [row.user_id, row]));
  const tokensByUser = new Map<string, string[]>();
  for (const { user_id, token } of devicesReply.data) {
    tokensByUser.set(user_id, [...(tokensByUser.get(user_id) ?? []), token]);
  }
  const candidates = new Set([
    ...tokensByUser.keys(),
    ...settingsReply.data.filter((row) => row.email_enabled).map((row) => row.user_id),
  ]);
  if (candidates.size === 0) return summary;

  // select("*"): works before and after the Phase 7.9 birthday columns exist.
  const profilesReply = await db.from("profiles").select("*").in("id", [...candidates]);
  if (profilesReply.error) throw profilesReply.error;

  const users: ReminderUser[] = profilesReply.data.map((profile) => ({
    userId: profile.id,
    timeZone: profile.time_zone,
    settings: toReminderSettings(settingsByUser.get(profile.id)),
    hasDevices: tokensByUser.has(profile.id),
    ownBirthday: toOwnBirthday(profile),
    displayName: profile.display_name,
  }));
  const due = getDueUsers(now, users, emailAvailable);
  summary.dueUsers = due.length;
  if (due.length === 0) return summary;

  const peopleReply = await db
    .from("people")
    .select(`user_id, ${PERSON_COLUMNS}`)
    .in("user_id", due.map((user) => user.userId));
  if (peopleReply.error) throw peopleReply.error;
  const peopleByUser = new Map<string, PersonRow[]>();
  for (const row of peopleReply.data) {
    peopleByUser.set(row.user_id, [...(peopleByUser.get(row.user_id) ?? []), row]);
  }

  for (const user of due) {
    const people = (peopleByUser.get(user.userId) ?? []).map(toPerson);
    const reminders = getUserReminders(user.date, people, user.settings);
    const greeting = getBirthdayGreeting(user, user.date);
    if (reminders.length === 0 && !greeting) continue;

    // Claim each reminder per channel; only claimed ones are sent.
    const claimed = new Map<Channel, DueReminder[]>();
    const claimedIds = new Map<Channel, number[]>();
    const greetings = new Map<Channel, Greeting>();
    const greetingIds = new Map<Channel, number>();
    for (const channel of user.channels) {
      const ids = reminders.length > 0 ? await claim(db, user.userId, reminders, channel) : new Map<string, number>();
      claimed.set(channel, reminders.filter((r) => ids.has(deliveryKey(r, channel))));
      claimedIds.set(channel, [...ids.values()]);
      if (greeting) {
        const id = await claimGreeting(db, user.userId, user.date, channel);
        if (id !== null) {
          greetings.set(channel, greeting);
          greetingIds.set(channel, id);
        }
      }
    }

    for (const delivery of buildDeliveries(claimed, greetings)) {
      let ok = false;
      if (delivery.channel === "push") {
        const result = await sendPush(tokensByUser.get(user.userId) ?? [], delivery.message);
        ok = result.ok;
        if (result.unregisteredTokens.length > 0) {
          await db.from("push_devices").delete().in("token", result.unregisteredTokens);
        }
      } else {
        const { data } = await db.auth.admin.getUserById(user.userId);
        ok = data.user?.email ? await sendEmail(data.user.email, delivery.message, appUrl) : false;
      }
      const ids = claimedIds.get(delivery.channel) ?? [];
      const result = { status: ok ? ("sent" as const) : ("failed" as const), updated_at: new Date().toISOString() };
      if (ids.length > 0) await db.from("reminder_deliveries").update(result).in("id", ids);
      const greetingId = delivery.greeting ? greetingIds.get(delivery.channel) : undefined;
      if (greetingId !== undefined) await db.from("own_birthday_deliveries").update(result).eq("id", greetingId);
      const count = delivery.reminders.length + (delivery.greeting ? 1 : 0);
      if (ok) summary.sent += count;
      else summary.failed += count;
    }
  }

  // Housekeeping: old delivery records are no longer needed.
  const cutoff = new Date(now.getTime() - KEEP_DELIVERIES_DAYS * 86_400_000).toISOString();
  await db.from("reminder_deliveries").delete().lt("created_at", cutoff);
  await db.from("own_birthday_deliveries").delete().lt("created_at", cutoff);

  return summary;
};

// Inserts a "sending" row per reminder (skipping ones already recorded), and
// re-claims earlier failures with attempts left. Returns key -> row id for
// the reminders this run may send.
const claim = async (
  db: Admin,
  userId: string,
  reminders: DueReminder[],
  channel: Channel,
): Promise<Map<string, number>> => {
  const claimed = new Map<string, number>();
  const rows = reminders.map((r) => ({
    user_id: userId,
    person_id: r.person.id,
    birthday_date: r.birthdayDate,
    kind: r.kind,
    channel,
  }));

  const inserted = await db
    .from("reminder_deliveries")
    .upsert(rows, { onConflict: "person_id,birthday_date,kind,channel", ignoreDuplicates: true })
    .select("id, person_id, birthday_date, kind, channel");
  if (inserted.error) throw inserted.error;
  for (const row of inserted.data) {
    claimed.set(deliveryKey({ person: { id: row.person_id }, birthdayDate: row.birthday_date, kind: row.kind }, channel), row.id);
  }

  // Earlier failures: claim them back with a conditional update, so two runs
  // can't both retry the same one.
  const failed = await db
    .from("reminder_deliveries")
    .select("id, person_id, birthday_date, kind, attempts")
    .eq("user_id", userId)
    .eq("channel", channel)
    .eq("status", "failed")
    .lt("attempts", MAX_ATTEMPTS)
    .in("person_id", reminders.map((r) => r.person.id));
  if (failed.error) throw failed.error;
  const wanted = new Set(reminders.map((r) => deliveryKey(r, channel)));
  for (const row of failed.data) {
    const key = deliveryKey({ person: { id: row.person_id }, birthdayDate: row.birthday_date, kind: row.kind }, channel);
    if (!wanted.has(key)) continue;
    const retried = await db
      .from("reminder_deliveries")
      .update({ status: "sending", attempts: row.attempts + 1, updated_at: new Date().toISOString() })
      .eq("id", row.id)
      .eq("status", "failed")
      .eq("attempts", row.attempts)
      .select("id");
    if (!retried.error && retried.data.length === 1) claimed.set(key, row.id);
  }
  return claimed;
};

// The birthday greeting for one channel: a new "sending" row, or an earlier
// failure with attempts left (claimed back with a conditional update, so two
// runs can't both send it). Null when it was sent already or is in flight.
const claimGreeting = async (
  db: Admin,
  userId: string,
  date: IsoDate,
  channel: Channel,
): Promise<number | null> => {
  const inserted = await db
    .from("own_birthday_deliveries")
    .upsert(
      { user_id: userId, birthday_date: date, channel },
      { onConflict: "user_id,birthday_date,channel", ignoreDuplicates: true },
    )
    .select("id");
  if (inserted.error) throw inserted.error;
  if (inserted.data.length === 1) return inserted.data[0].id;

  const failed = await db
    .from("own_birthday_deliveries")
    .select("id, attempts")
    .eq("user_id", userId)
    .eq("birthday_date", date)
    .eq("channel", channel)
    .eq("status", "failed")
    .lt("attempts", MAX_ATTEMPTS)
    .maybeSingle();
  if (failed.error) throw failed.error;
  if (!failed.data) return null;
  const retried = await db
    .from("own_birthday_deliveries")
    .update({ status: "sending", attempts: failed.data.attempts + 1, updated_at: new Date().toISOString() })
    .eq("id", failed.data.id)
    .eq("status", "failed")
    .eq("attempts", failed.data.attempts)
    .select("id");
  return !retried.error && retried.data.length === 1 ? failed.data.id : null;
};

"use client";

import { useState, useTransition } from "react";
import {
  DELIVERY_TIMES,
  formatDeliveryTime,
  REMINDER_KINDS,
  REMINDER_LABELS,
  type ReminderKind,
  type ReminderSettings,
} from "@confetti/core/reminders";
import { saveReminderSettings } from "@/lib/actions/saveReminderSettings";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import {
  ReminderSection,
  ReminderSettingList,
  type ReminderSetting,
} from "./ReminderSettings";
import { ReminderPreview } from "./ReminderPreview";

// Saved as soon as anything changes (shared with the mobile app). Reminders
// are sent by the server worker; see docs/notifications.md.

// How the preview phrases each schedule option.
const previewTiming: Record<ReminderKind, string> = {
  week_before: "is in 1 week",
  day_before: "is tomorrow",
  on_the_day: "is today",
};

const PREVIEW_NAME = "Shreya Kemper";

const channelRows = (settings: ReminderSettings): ReminderSetting[] => [
  {
    id: "push",
    title: "Push notification",
    description: "On phones signed in to the Confetti app",
    enabled: settings.pushEnabled,
  },
  {
    id: "email",
    title: "Email",
    description: "A summary at your delivery time",
    enabled: settings.emailEnabled,
  },
];

export const Reminders = ({ initialSettings }: { initialSettings: ReminderSettings }) => {
  const [settings, setSettings] = useState(initialSettings);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Shows the change at once, saves it, and puts it back if saving fails.
  const update = (next: ReminderSettings) => {
    const previous = settings;
    setSettings(next);
    setError(null);
    startTransition(async () => {
      const result = await saveReminderSettings(next);
      if (!result.success) {
        setSettings(previous);
        setError(result.error);
      }
    });
  };

  const schedule: ReminderSetting[] = REMINDER_KINDS.map((kind) => ({
    id: kind,
    ...REMINDER_LABELS[kind],
    enabled: settings.schedule[kind],
  }));

  // Preview the earliest reminder that's switched on.
  const firstEnabled = REMINDER_KINDS.find((kind) => settings.schedule[kind]);
  const previewMessage =
    firstEnabled &&
    `${PREVIEW_NAME}'s birthday ${previewTiming[firstEnabled]}. ${REMINDER_LABELS[firstEnabled].description}.`;
  const time = formatDeliveryTime(settings.deliveryMinutes);

  return (
    <div className="flex w-full flex-col gap-6 sm:gap-8">
      <h1 className="font-serif text-4xl leading-tight font-medium tracking-tight text-confetti-ink sm:text-[2.75rem]">
        Reminders
      </h1>
      {error && <ErrorMessage message={error} />}
      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_25.75rem] lg:items-start lg:gap-12">
        <div className="flex w-full max-w-2xl flex-col gap-9 lg:max-w-none">
          <ReminderSection
            label="Default schedule"
            description="Applied to everyone. You can change it per person on their profile."
          >
            <ReminderSettingList
              settings={schedule}
              onToggle={(id, enabled) =>
                update({
                  ...settings,
                  schedule: { ...settings.schedule, [id as ReminderKind]: enabled },
                })
              }
            />
          </ReminderSection>

          <ReminderSection
            label="Delivery time"
            description="In the time zone on your Account page."
          >
            <select
              name="deliveryTime"
              aria-label="Delivery time"
              value={settings.deliveryMinutes}
              onChange={(e) => update({ ...settings, deliveryMinutes: Number(e.target.value) })}
              className="h-14 w-full min-w-0 cursor-pointer rounded-2xl border border-confetti-border bg-confetti-surface px-4 text-base font-medium text-confetti-ink tabular-nums transition-colors hover:border-confetti-ink/20 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-confetti-ink"
            >
              {DELIVERY_TIMES.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {formatDeliveryTime(minutes)}
                </option>
              ))}
            </select>
          </ReminderSection>

          <ReminderSection label="Channels">
            <ReminderSettingList
              settings={channelRows(settings)}
              onToggle={(id, enabled) =>
                update(
                  id === "push"
                    ? { ...settings, pushEnabled: enabled }
                    : { ...settings, emailEnabled: enabled },
                )
              }
            />
          </ReminderSection>
        </div>

        <div className="w-full max-w-2xl lg:sticky lg:top-24 lg:max-w-none">
          <ReminderPreview
            time={time}
            message={previewMessage}
            isPushEnabled={settings.pushEnabled}
          />
        </div>
      </div>
    </div>
  );
};

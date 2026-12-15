import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import type { PostgrestError } from "@supabase/supabase-js";
import {
  CIRCLE_COLUMNS,
  PERSON_COLUMNS,
  toCircle,
  toPerson,
  toPersonColumns,
} from "@confetti/core/database";
import { getIsoDateInTimeZone, parseIsoDate } from "@confetti/core/dates";
import {
  CIRCLE_GONE,
  CIRCLE_GONE_CHOOSE,
  COLOUR_TAKEN,
  created,
  describeDatabaseError,
  DUPLICATE_CIRCLE,
  failed,
  GENERIC_ERROR,
  isColourClash,
  NO_ONE_PICKED,
  OFFLINE_ERROR,
  PERSON_GONE,
  saved,
  SESSION_ENDED,
  type CreatedResult,
  type SaveFailure,
  type SaveResult,
} from "@confetti/core/errors";
import { parsePersonIds } from "@confetti/core/addPeople";
import { planColourSave, validateCircleColour, type CircleColourKey } from "@confetti/core/palette";
import {
  DEFAULT_REMINDER_SETTINGS,
  parseReminderOverrides,
  parseReminderSettings,
  toReminderOverrideColumns,
  toReminderSettings,
  toReminderSettingsColumns,
  type ReminderOverrides,
  type ReminderSettings,
} from "@confetti/core/reminders";
import type { Circle, Person } from "@confetti/core/types";
import {
  isValidId,
  parseCircleInput,
  parseGiftNotes,
  parsePersonInput,
  toCircleColumns,
  type CircleInput,
  type PersonInput,
} from "@confetti/core/validation/records";
import { useAuth } from "@/auth/AuthProvider";
import { supabase } from "@/lib/supabase";

// The signed-in user's birthdays and circles for every screen, plus the saves
// that change them. Reads and writes go straight to Supabase; RLS limits them
// to the user's own rows, as on the web. After each save the lists are
// fetched again (the mobile equivalent of the web's revalidatePath), and they
// refresh whenever the app returns to the foreground or the user pulls to
// refresh, so changes made on the web show up here.

type Status = "loading" | "ready" | "error";

type DataContextValue = {
  status: Status;
  people: Person[];
  circles: Circle[];
  // Today's date in the user's saved time zone (local-midnight Date), as the
  // web's TodayProvider. Updated when the app comes back to the foreground.
  today: Date;
  refreshing: boolean;
  refresh: () => Promise<void>;
  addPerson: (input: PersonInput & { giftNotes: unknown }) => Promise<SaveResult>;
  editPerson: (id: number, input: PersonInput) => Promise<SaveResult>;
  updateGiftNotes: (id: number, notes: string) => Promise<SaveResult>;
  deletePerson: (id: number) => Promise<SaveResult>;
  addCircle: (input: CircleInput) => Promise<CreatedResult>;
  editCircle: (id: number, input: CircleInput) => Promise<SaveResult>;
  deleteCircle: (id: number) => Promise<SaveResult>;
  // Puts these people in the circle (moving them from any other), in one
  // update.
  movePeopleToCircle: (personIds: number[], circleId: number) => Promise<SaveResult>;
  // Reminder schedule, delivery time and channels (shared with the web).
  reminderSettings: ReminderSettings;
  saveReminderSettings: (settings: ReminderSettings) => Promise<SaveResult>;
  updatePersonReminders: (id: number, overrides: ReminderOverrides) => Promise<SaveResult>;
};

const DataContext = createContext<DataContextValue | null>(null);

const isNetworkError = (error: PostgrestError) =>
  error.code === "" || error.message?.toLowerCase().includes("network request failed");

// A save's error as a message for the user; unexpected ones are logged.
const describe = (
  action: string,
  error: PostgrestError,
  messages: { duplicate?: string; foreignKey?: string } = {},
): SaveResult => {
  if (isNetworkError(error)) return failed(OFFLINE_ERROR);
  const message = describeDatabaseError(error.code, messages);
  if (message) return failed(message);
  if (__DEV__) console.warn(`${action} failed`, error.code, error.message);
  return failed(GENERIC_ERROR);
};

type Lists = { people: Person[]; circles: Circle[]; reminderSettings: ReminderSettings };

// Everything the screens show, or null if a request failed (offline,
// session ended).
const fetchLists = async (): Promise<Lists | null> => {
  const [peopleReply, circlesReply, settingsReply] = await Promise.all([
    supabase.from("people").select(PERSON_COLUMNS).order("first_name"),
    supabase.from("circles").select(CIRCLE_COLUMNS).order("name"),
    supabase.from("reminder_settings").select("*").maybeSingle(),
  ]);
  if (peopleReply.error || circlesReply.error || settingsReply.error) {
    if (__DEV__) console.warn("load failed", peopleReply.error ?? circlesReply.error ?? settingsReply.error);
    return null;
  }
  return {
    people: peopleReply.data.map(toPerson),
    circles: circlesReply.data.map(toCircle),
    reminderSettings: toReminderSettings(settingsReply.data),
  };
};

const todayIn = (timeZone: string) => parseIsoDate(getIsoDateInTimeZone(timeZone, new Date()));

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const { session, profile } = useAuth();
  const userId = session?.user.id ?? null;
  const timeZone = profile?.timeZone ?? "UTC";

  const [status, setStatus] = useState<Status>("loading");
  const [people, setPeople] = useState<Person[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [reminderSettings, setReminderSettings] = useState(DEFAULT_REMINDER_SETTINGS);
  const [refreshing, setRefreshing] = useState(false);
  const [today, setToday] = useState(() => todayIn(timeZone));
  // Ignores replies for a user who has since signed out.
  const loadFor = useRef<string | null>(null);

  // Fetches the lists for `forUser` and shows them, unless that user has
  // since signed out (a different load has started).
  const load = useCallback((forUser: string) => {
    loadFor.current = forUser;
    return fetchLists().then((lists) => {
      if (loadFor.current !== forUser) return;
      if (!lists) {
        // Keep showing what we had; only a first load shows the error state.
        setStatus((current) => (current === "ready" ? "ready" : "error"));
        return;
      }
      setPeople(lists.people);
      setCircles(lists.circles);
      setReminderSettings(lists.reminderSettings);
      setStatus("ready");
    });
  }, []);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setRefreshing(true);
    setToday(todayIn(timeZone));
    await load(userId);
    setRefreshing(false);
  }, [userId, timeZone, load]);

  // First load for each signed-in user.
  useEffect(() => {
    if (!userId) return;
    let active = true;
    loadFor.current = userId;
    fetchLists().then((lists) => {
      if (!active) return;
      if (!lists) {
        setStatus("error");
        return;
      }
      setPeople(lists.people);
      setCircles(lists.circles);
      setReminderSettings(lists.reminderSettings);
      setStatus("ready");
    });
    return () => {
      active = false;
      loadFor.current = null;
    };
  }, [userId]);

  // Today follows the saved time zone; refetch when the app returns to the
  // foreground so edits from the web (or another phone) appear.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      setToday(todayIn(timeZone));
      if (userId) load(userId);
    });
    return () => subscription.remove();
  }, [userId, timeZone, load]);

  // Signed out (or a different user signed in): drop the previous lists.
  const [dataUser, setDataUser] = useState(userId);
  if (dataUser !== userId) {
    setDataUser(userId);
    setPeople([]);
    setCircles([]);
    setReminderSettings(DEFAULT_REMINDER_SETTINGS);
    setStatus("loading");
  }

  const [todayZone, setTodayZone] = useState(timeZone);
  if (todayZone !== timeZone) {
    // Time zone changed in Account: recompute today during render.
    setTodayZone(timeZone);
    setToday(todayIn(timeZone));
  }

  // Runs a save, then refreshes the lists on success.
  const afterSave = useCallback(
    async (result: SaveResult) => {
      if (result.success && userId) await load(userId);
      return result;
    },
    [userId, load],
  );

  const value = useMemo<DataContextValue>(() => {
    const signedIn = () => userId;

    // The database refused a colour another device saved first: reload so
    // the picker shows it as taken, and name the circle that has it.
    const colourClash = async (
      error: PostgrestError,
      key: CircleColourKey,
      editingId?: number,
    ): Promise<SaveFailure | null> => {
      if (error.code !== "23505" || !isColourClash(error)) return null;
      const reply = await supabase.from("circles").select(CIRCLE_COLUMNS);
      if (userId) await load(userId);
      const message = reply.data
        ? validateCircleColour(key, reply.data.map(toCircle), editingId)
        : null;
      return failed(message ?? COLOUR_TAKEN);
    };

    return {
      status,
      people,
      circles,
      today,
      refreshing,
      refresh,

      addPerson: async (input) => {
        const owner = signedIn();
        if (!owner) return failed(SESSION_ENDED);
        const person = parsePersonInput(input);
        if (!person.ok) return failed(person.error);
        const notes = parseGiftNotes(input.giftNotes);
        if (!notes.ok) return failed(notes.error);
        const { error } = await supabase.from("people").insert({
          user_id: owner,
          ...toPersonColumns(person.data),
          gift_notes: notes.data,
        });
        return afterSave(error ? describe("addPerson", error, { foreignKey: CIRCLE_GONE_CHOOSE }) : saved());
      },

      editPerson: async (id, input) => {
        const owner = signedIn();
        if (!isValidId(id)) return failed(PERSON_GONE);
        if (!owner) return failed(SESSION_ENDED);
        const person = parsePersonInput(input);
        if (!person.ok) return failed(person.error);
        const { data, error } = await supabase
          .from("people")
          .update(toPersonColumns(person.data))
          .eq("id", id)
          .eq("user_id", owner)
          .select("id");
        if (error) return describe("editPerson", error, { foreignKey: CIRCLE_GONE_CHOOSE });
        // RLS hides other users' rows, so "not yours" also lands here.
        return afterSave(data.length === 0 ? failed(PERSON_GONE) : saved());
      },

      updateGiftNotes: async (id, notes) => {
        const owner = signedIn();
        if (!isValidId(id)) return failed(PERSON_GONE);
        if (!owner) return failed(SESSION_ENDED);
        const parsed = parseGiftNotes(notes);
        if (!parsed.ok) return failed(parsed.error);
        const { data, error } = await supabase
          .from("people")
          .update({ gift_notes: parsed.data })
          .eq("id", id)
          .eq("user_id", owner)
          .select("id");
        if (error) return describe("updateGiftNotes", error);
        return afterSave(data.length === 0 ? failed(PERSON_GONE) : saved());
      },

      deletePerson: async (id) => {
        const owner = signedIn();
        if (!isValidId(id)) return failed(PERSON_GONE);
        if (!owner) return failed(SESSION_ENDED);
        const { data, error } = await supabase
          .from("people")
          .delete()
          .eq("id", id)
          .eq("user_id", owner)
          .select("id");
        if (error) return describe("deletePerson", error);
        return afterSave(data.length === 0 ? failed(PERSON_GONE) : saved());
      },

      addCircle: async (input) => {
        const owner = signedIn();
        if (!owner) return failed(SESSION_ENDED);
        const circle = parseCircleInput(input);
        if (!circle.ok) return failed(circle.error);
        // One colour per circle: checked here, and by the database.
        const plan = planColourSave(circle.data.colourKey, circles);
        if (plan.error) return failed(plan.error);
        const { data, error } = await supabase
          .from("circles")
          .insert({ user_id: owner, ...toCircleColumns(circle.data) })
          .select("id")
          .single();
        if (error) {
          const clash = await colourClash(error, circle.data.colourKey);
          if (clash) return clash;
          const result = describe("addCircle", error, { duplicate: DUPLICATE_CIRCLE });
          return failed(result.error ?? GENERIC_ERROR);
        }
        await afterSave(saved());
        return created(data.id);
      },

      editCircle: async (id, input) => {
        const owner = signedIn();
        if (!isValidId(id)) return failed(CIRCLE_GONE);
        if (!owner) return failed(SESSION_ENDED);
        const circle = parseCircleInput(input);
        if (!circle.ok) return failed(circle.error);
        const editing = circles.find((c) => c.id === id);
        if (!editing) return failed(CIRCLE_GONE);
        // Keeping its colour always saves; a different colour must be free;
        // a flagged circle whose colour is free again claims it.
        const plan = planColourSave(circle.data.colourKey, circles, editing);
        if (plan.error) return failed(plan.error);
        const { data, error } = await supabase
          .from("circles")
          .update({
            ...toCircleColumns(circle.data),
            ...(plan.claim ? { needs_colour: false as const } : {}),
          })
          .eq("id", id)
          .eq("user_id", owner)
          .select("id");
        if (error) {
          const clash = await colourClash(error, circle.data.colourKey, id);
          if (clash) return clash;
          return describe("editCircle", error, { duplicate: DUPLICATE_CIRCLE });
        }
        return afterSave(data.length === 0 ? failed(CIRCLE_GONE) : saved());
      },

      movePeopleToCircle: async (personIds, circleId) => {
        const owner = signedIn();
        if (!isValidId(circleId)) return failed(CIRCLE_GONE);
        const ids = parsePersonIds(personIds);
        if (!ids) return failed(NO_ONE_PICKED);
        if (!owner) return failed(SESSION_ENDED);
        const { data, error } = await supabase
          .from("people")
          .update({ circle_id: circleId })
          .in("id", ids)
          .eq("user_id", owner)
          .select("id");
        if (error) return describe("movePeopleToCircle", error, { foreignKey: CIRCLE_GONE });
        return afterSave(data.length === 0 ? failed(PERSON_GONE) : saved());
      },

      // The circle only: its people stay, as Uncategorised (the foreign key
      // is ON DELETE SET NULL).
      deleteCircle: async (id) => {
        const owner = signedIn();
        if (!isValidId(id)) return failed(CIRCLE_GONE);
        if (!owner) return failed(SESSION_ENDED);
        const { data, error } = await supabase
          .from("circles")
          .delete()
          .eq("id", id)
          .eq("user_id", owner)
          .select("id");
        if (error) return describe("deleteCircle", error);
        return afterSave(data.length === 0 ? failed(CIRCLE_GONE) : saved());
      },

      reminderSettings,

      saveReminderSettings: async (settings) => {
        const owner = signedIn();
        if (!owner) return failed(SESSION_ENDED);
        const parsed = parseReminderSettings(settings);
        if (!parsed) return failed(GENERIC_ERROR);
        const { error } = await supabase
          .from("reminder_settings")
          .upsert({ user_id: owner, ...toReminderSettingsColumns(parsed) }, { onConflict: "user_id" });
        return afterSave(error ? describe("saveReminderSettings", error) : saved());
      },

      updatePersonReminders: async (id, overrides) => {
        const owner = signedIn();
        if (!isValidId(id)) return failed(PERSON_GONE);
        if (!owner) return failed(SESSION_ENDED);
        const parsed = parseReminderOverrides(overrides);
        if (!parsed) return failed(GENERIC_ERROR);
        const { data, error } = await supabase
          .from("people")
          .update(toReminderOverrideColumns(parsed))
          .eq("id", id)
          .eq("user_id", owner)
          .select("id");
        if (error) return describe("updatePersonReminders", error);
        return afterSave(data.length === 0 ? failed(PERSON_GONE) : saved());
      },
    };
  }, [status, people, circles, reminderSettings, today, refreshing, refresh, userId, afterSave, load]);

  return <DataContext value={value}>{children}</DataContext>;
};

export const useData = () => {
  const value = use(DataContext);
  if (!value) throw new Error("useData must be used inside DataProvider");
  return value;
};

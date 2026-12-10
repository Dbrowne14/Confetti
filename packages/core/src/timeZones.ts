import { TIME_ZONES } from "./timeZoneList";

// IANA time zone helpers. Pure, apart from reading the runtime's tz database
// through Intl (available in Node, browsers and Hermes).

export const DEFAULT_TIME_ZONE = "UTC";

export const isValidTimeZone = (value: string): boolean => {
  if (value === "") return false;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

// "GMT+1", "GMT-3:30", "GMT+0" for the given instant (DST-aware). Empty if
// the JavaScript engine can't format offsets (some mobile engines).
export const getGmtOffset = (timeZone: string, at: Date): string => {
  let part: string | undefined;
  try {
    part = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      timeZoneName: "shortOffset",
    })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName")?.value;
  } catch {
    return "";
  }
  if (!part || part === "GMT") return "GMT+0";
  return part.startsWith("GMT") ? part : "";
};

// "Europe/London" -> "London", "America/Argentina/Buenos_Aires" -> "Buenos Aires"
export const getTimeZoneCity = (timeZone: string): string => {
  const segments = timeZone.split("/");
  return segments[segments.length - 1].replaceAll("_", " ");
};

// "London (GMT+0)", as on the Account screen.
export const formatTimeZoneLabel = (timeZone: string, at: Date): string => {
  const offset = getGmtOffset(timeZone, at);
  return offset ? `${getTimeZoneCity(timeZone)} (${offset})` : getTimeZoneCity(timeZone);
};

// Every zone the runtime knows. Engines that can't list them (Hermes on
// mobile) get the built-in list, filtered to the zones they can format.
export const getSupportedTimeZones = (): string[] => {
  try {
    if (typeof Intl.supportedValuesOf === "function") {
      const zones = Intl.supportedValuesOf("timeZone");
      if (zones.length > 0) return zones;
    }
  } catch {
    // Fall through to the built-in list.
  }
  return TIME_ZONES.filter(isValidTimeZone);
};

export type TimeZoneGroup = {
  region: string;
  zones: { value: string; label: string }[];
};

// Canonical IANA zones grouped by region for a native <select>. Etc/ and other
// non-geographic entries are folded into "Other" next to UTC. `include` adds
// zones the runtime lists under another name (e.g. a saved alias) so the
// user's current choice is always selectable.
export const getTimeZoneGroups = (
  at: Date,
  include: string[] = [],
): TimeZoneGroup[] => {
  const zones = [
    ...getSupportedTimeZones(),
    ...include.filter(isValidTimeZone),
  ];
  const groups = new Map<string, TimeZoneGroup["zones"]>();

  for (const zone of [DEFAULT_TIME_ZONE, ...zones]) {
    const region = zone.includes("/") ? zone.split("/")[0] : "Other";
    const list = groups.get(region) ?? [];
    if (list.some((entry) => entry.value === zone)) continue;
    list.push({ value: zone, label: formatTimeZoneLabel(zone, at) });
    groups.set(region, list);
  }

  return [...groups.entries()]
    .map(([region, list]) => ({
      region,
      zones: list.sort((a, b) => a.label.localeCompare(b.label)),
    }))
    .sort((a, b) => a.region.localeCompare(b.region));
};

// The device's own time zone, if the runtime reports a valid one. Used as the
// default for new accounts.
export const getDeviceTimeZone = (): string => {
  try {
    const zone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    return zone && isValidTimeZone(zone) ? zone : DEFAULT_TIME_ZONE;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
};

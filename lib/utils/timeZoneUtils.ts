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

// "GMT+1", "GMT-3:30", "GMT+0" for the given instant (DST-aware).
export const getGmtOffset = (timeZone: string, at: Date): string => {
  const part = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    timeZoneName: "shortOffset",
  })
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName")?.value;
  if (!part || part === "GMT") return "GMT+0";
  return part;
};

// "Europe/London" -> "London", "America/Argentina/Buenos_Aires" -> "Buenos Aires"
export const getTimeZoneCity = (timeZone: string): string => {
  const segments = timeZone.split("/");
  return segments[segments.length - 1].replaceAll("_", " ");
};

// "London (GMT+0)", as on the Account screen.
export const formatTimeZoneLabel = (timeZone: string, at: Date): string =>
  `${getTimeZoneCity(timeZone)} (${getGmtOffset(timeZone, at)})`;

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
    ...Intl.supportedValuesOf("timeZone"),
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

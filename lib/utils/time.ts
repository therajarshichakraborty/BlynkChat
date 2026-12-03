const dayKeyFormatters = new Map<string, Intl.DateTimeFormat>();

function dayKeyFormatter(timeZone: string) {
  let formatter = dayKeyFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    dayKeyFormatters.set(timeZone, formatter);
  }
  return formatter;
}

export function dayKey(iso: string | Date, timeZone: string) {
  return dayKeyFormatter(timeZone).format(new Date(iso));
}

function daysBetween(fromKey: string, toKey: string) {
  return Math.round((Date.parse(toKey) - Date.parse(fromKey)) / 86_400_000);
}

export function clockLabel(iso: string | Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function listTimestamp(iso: string, timeZone: string, now = new Date()) {
  const diff = daysBetween(dayKey(iso, timeZone), dayKey(now, timeZone));
  if (diff <= 0) return clockLabel(iso, timeZone);
  if (diff === 1) return "Yesterday";
  if (diff < 7)
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
    }).format(new Date(iso));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).format(new Date(iso));
}

export function dayLabel(iso: string, timeZone: string, now = new Date()) {
  const diff = daysBetween(dayKey(iso, timeZone), dayKey(now, timeZone));
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7)
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "long",
    }).format(new Date(iso));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function lastSeenLabel(iso: string, timeZone: string, now = new Date()) {
  const diff = daysBetween(dayKey(iso, timeZone), dayKey(now, timeZone));
  const time = clockLabel(iso, timeZone);
  if (diff <= 0) return `last seen today at ${time}`;
  if (diff === 1) return `last seen yesterday at ${time}`;
  return `last seen ${dayLabel(iso, timeZone, now).toLowerCase()}`;
}

export function shortAgo(iso: string, now = Date.now()) {
  const minutes = Math.max(
    0,
    Math.floor((now - new Date(iso).getTime()) / 60_000),
  );
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h`;
}

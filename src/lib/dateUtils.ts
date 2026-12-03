/** Compact age for a list row: "<1m", "10m", "3h", "2d", "1w", then the date. */
export function formatShortAge(dateString: string): string {
  const date = new Date(dateString);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "<1m";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w`;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export interface DayGroup {
  key: string;
  kind: "today" | "yesterday" | "date";
  /** Formatted date, for `kind: "date"`. */
  label: string;
}

/** The calendar day a notification belongs to, in the user's timezone. */
export function getDayGroup(dateString: string): DayGroup {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const key = date.toDateString();
  if (key === today.toDateString()) return { key, kind: "today", label: "" };
  if (key === yesterday.toDateString()) {
    return { key, kind: "yesterday", label: "" };
  }
  return {
    key,
    kind: "date",
    label: date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
    }),
  };
}

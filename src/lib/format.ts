const dateFormatter = new Intl.DateTimeFormat("en-UG", {
  timeZone: "Africa/Kampala",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-UG", {
  timeZone: "Africa/Kampala",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatEventDate(startsAt: Date, endsAt?: Date | null) {
  const date = dateFormatter.format(startsAt);
  const start = timeFormatter.format(startsAt);
  const end = endsAt ? timeFormatter.format(endsAt) : null;
  return end ? `${date} · ${start} – ${end}` : `${date} · ${start}`;
}

export function formatShortDate(value: Date | string | null | undefined) {
  if (!value) return "Date to be announced";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Date to be announced";
  return new Intl.DateTimeFormat("en-UG", {
    timeZone: "Africa/Kampala",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

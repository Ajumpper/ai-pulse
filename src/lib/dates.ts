/** Date helpers. Everything is keyed on the IST calendar date (YYYY-MM-DD). */

const istKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dateKey(d: Date): string {
  return istKey.format(d);
}

function fromKey(key: string): Date {
  return new Date(`${key}T12:00:00Z`);
}

function parts(key: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(fromKey(key));
}

/** "FRI 04 DEC 2026" */
export function datelineDate(key: string): string {
  return [
    parts(key, { weekday: "short" }),
    parts(key, { day: "2-digit" }),
    parts(key, { month: "short" }),
    parts(key, { year: "numeric" }),
  ]
    .join(" ")
    .toUpperCase();
}

/** "04 DEC" */
export function shortDate(key: string): string {
  return `${parts(key, { day: "2-digit" })} ${parts(key, { month: "short" })}`.toUpperCase();
}

/** "Friday 4 December 2026" */
export function longDate(key: string): string {
  return parts(key, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
}

/** "December 2026" */
export function monthLabel(key: string): string {
  return parts(key, { month: "long", year: "numeric" });
}

export function issueNo(n: number): string {
  return String(n).padStart(3, "0");
}

/** "Sat 29 Aug 2026 · Issue 001" */
export function issueMeta(key: string, n: number): string {
  const d = [parts(key, { weekday: "short" }), parts(key, { day: "2-digit" }), parts(key, { month: "short" }), parts(key, { year: "numeric" })].join(" ");
  return `${d} · Issue ${issueNo(n)}`;
}

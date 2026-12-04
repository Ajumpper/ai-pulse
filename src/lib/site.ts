/** Site-wide constants. Copy, cities and links live here, not in pages. */

export const SITE = {
  name: "AIfuturenama",
  promise: "Never miss what matters in AI.",
  subPromise: "One briefing a day, plus the AI opportunities near you.",
  description:
    "Never miss what matters in AI. One briefing a day, plus the AI opportunities near you: jobs, gigs, grants, tenders, hackathons and events across India.",
  trust: "Free. One email a day. Unsubscribe anytime.",
  /** City the dispatch is filed from. Shown in every dateline. */
  filedFrom: "Mumbai",
  xHandle: "@AIfuturenama",
  xUrl: "https://x.com/AIfuturenama",
  /** Set PUBLIC_CONTACT_EMAIL to show a mailto link. Never hard-code one here. */
  contactEmail: (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined) || "",

  /**
   * SOCIAL PROOF SLOT. Hidden while these are empty.
   * Fill with real figures only, e.g. readerCount: "4,200".
   */
  readerCount: "" as string,
  proofLine: "" as string,
};

export const CITIES = [
  "Mumbai",
  "Delhi NCR",
  "Bengaluru",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Remote",
] as const;
export type City = (typeof CITIES)[number];
export const DEFAULT_CITY: City = "Mumbai";

export const OPP_TYPES = ["Job", "Freelance", "Grant", "Tender", "Hackathon", "Event"] as const;
export type OppType = (typeof OPP_TYPES)[number];

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Base-aware internal link. Always pass a path that starts with "/". */
export function href(path: string): string {
  return `${base}${path}`;
}

/** Absolute URL for feeds, canonical links and share tags. */
export function absolute(path: string, site: URL | undefined): string {
  return new URL(href(path), site ?? "http://localhost:4321").href;
}

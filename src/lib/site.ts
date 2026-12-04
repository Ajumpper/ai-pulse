/** Site-wide constants. Copy, types and links live here, not in pages. */

export const SITE = {
  /** As written in the logo. */
  name: "AI FUTURENAMA",
  promise: "Never miss what matters in AI.",
  subPromise: "One briefing a day, plus AI opportunities, the best AI films and free courses.",
  description:
    "Never miss what matters in AI. One briefing a day, plus AI opportunities (jobs, freelance work, grants, hackathons, filmmaking calls, events), the best AI films and free AI courses.",
  trust: "Free. One email a day. Unsubscribe anytime.",
  xHandle: "@AIfuturenama",
  xUrl: "https://x.com/AIfuturenama",
  /** Set PUBLIC_CONTACT_EMAIL to show a mailto link. Never hard-code one here. */
  contactEmail: (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined) || "",
  /** Where "Learn AI filmmaking" points: the free course. */
  learnFilmmakingPath: "/learn/ai-filmmaking/",

  /**
   * SOCIAL PROOF SLOT. Hidden while these are empty.
   * Fill with real figures only, e.g. readerCount: "4,200".
   */
  readerCount: "" as string,
  proofLine: "" as string,
};

/** Logo files in /public/brand. Never recreate, recolour or stretch them. */
export const BRAND = {
  onLight: "/brand/AIFUTURENAMA-logo-on-light.svg",
  onDark: "/brand/AIFUTURENAMA-logo-on-dark.svg",
  icon: "/brand/AIFUTURENAMA-icon.svg",
  /** viewBox of the logo files, for width/height attributes. */
  logoWidth: 841.4,
  logoHeight: 100,
};

/** Opportunity types: stored value and the plural label shown on filters. */
export const OPP_TYPES = [
  { value: "Job", label: "Jobs" },
  { value: "Freelance", label: "Freelance" },
  { value: "Grant", label: "Grants" },
  { value: "Hackathon", label: "Hackathons" },
  { value: "Filmmaking", label: "Filmmaking" },
  { value: "Event", label: "Events" },
] as const;
export type OppType = (typeof OPP_TYPES)[number]["value"];

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Base-aware internal link. Always pass a path that starts with "/". */
export function href(path: string): string {
  return `${base}${path}`;
}

/** Absolute URL for feeds, canonical links and share tags. */
export function absolute(path: string, site: URL | undefined): string {
  return new URL(href(path), site ?? "http://localhost:4321").href;
}

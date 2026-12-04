import { getCollection, type CollectionEntry } from "astro:content";
import { dateKey } from "./dates";

export type Opportunity = CollectionEntry<"opportunities">;

/** All opportunities, soonest deadline first. */
export async function getOpportunities(): Promise<Opportunity[]> {
  return (await getCollection("opportunities")).sort(
    (a, b) => a.data.deadline.getTime() - b.data.deadline.getTime(),
  );
}

/**
 * Opportunities for one issue: those posted that day, otherwise the ones that
 * were still open on that date, featured first.
 */
export function forIssue(all: Opportunity[], date: string, limit = 4) {
  const posted = all.filter((o) => dateKey(o.data.postedDate) === date);
  if (posted.length) return { items: posted.slice(0, limit), postedThatDay: true };
  const open = all
    .filter((o) => dateKey(o.data.deadline) >= date)
    .sort((a, b) => Number(b.data.featured) - Number(a.data.featured));
  return { items: open.slice(0, limit), postedThatDay: false };
}

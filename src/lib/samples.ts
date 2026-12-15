/**
 * Sample entries show in local development only. Public builds leave them out
 * unless PUBLIC_SHOW_SAMPLES is "true" (a demo build, kept out of search engines).
 */
export const SHOW_SAMPLES = import.meta.env.DEV || import.meta.env.PUBLIC_SHOW_SAMPLES === "true";

/** Notes to the editor. Never shown on a public build, not even a demo. */
export const SHOW_DRAFTS = import.meta.env.DEV;

/** A public build that shows sample content. */
export const DEMO_BUILD = SHOW_SAMPLES && !import.meta.env.DEV;

export const published = (entry: { data: { sample: boolean } }) => SHOW_SAMPLES || !entry.data.sample;

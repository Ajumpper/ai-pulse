/**
 * Placeholder content (sample entries, draft notes) shows in local development
 * only. Public builds leave it out unless PUBLIC_SHOW_SAMPLES is "true".
 */
export const SHOW_SAMPLES = import.meta.env.DEV || import.meta.env.PUBLIC_SHOW_SAMPLES === "true";

export const published = (entry: { data: { sample: boolean } }) => SHOW_SAMPLES || !entry.data.sample;

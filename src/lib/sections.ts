import { getOpportunities } from "./opportunities";
import { getFilms } from "./films";
import { getCourses } from "./learn";

/** Which sections have content. Links to an empty section are left out. */
export async function getSections() {
  const [opportunities, films, courses] = await Promise.all([getOpportunities(), getFilms(), getCourses()]);
  return {
    opportunities: opportunities.length > 0,
    filmmaking: opportunities.some((o) => o.data.type === "Filmmaking"),
    movies: films.length > 0,
    learn: courses.length > 0,
    learnFilmmaking: courses.some((c) => c.entry.id === "ai-filmmaking"),
  };
}

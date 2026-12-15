import { getCollection, type CollectionEntry } from "astro:content";
import { published } from "./samples";

export type Film = CollectionEntry<"films">;

const YT_ID = /^[\w-]{11}$/;

/** A film can be played only when it has a real YouTube ID and is not a sample. */
export function playable(film: Film): boolean {
  return !film.data.sample && YT_ID.test(film.data.youtubeId);
}

/** All films, newest first. */
export async function getFilms(): Promise<Film[]> {
  return (await getCollection("films", published)).sort(
    (a, b) => b.data.addedDate.getTime() - a.data.addedDate.getTime(),
  );
}

/** The film of the week: the newest featured film, else the newest film. */
export function featuredFilm(films: Film[]): Film | undefined {
  return films.find((f) => f.data.featured) ?? films[0];
}

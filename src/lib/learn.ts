import { getCollection, type CollectionEntry } from "astro:content";
import { published } from "./samples";

export type Lesson = CollectionEntry<"lessons">;
export interface Course {
  entry: CollectionEntry<"courses">;
  lessons: Lesson[];
  /** Total minutes across lessons that state a time. */
  minutes: number;
}

/** "ai-filmmaking/01-from-idea" -> "ai-filmmaking" */
export const courseOf = (lesson: Lesson) => lesson.id.split("/")[0];
/** "ai-filmmaking/01-from-idea" -> "01-from-idea" */
export const lessonSlug = (lesson: Lesson) => lesson.id.split("/").slice(1).join("-");
export const coursePath = (course: Course) => `/learn/${course.entry.id}/`;
export const lessonPath = (lesson: Lesson) => `/learn/${courseOf(lesson)}/${lessonSlug(lesson)}/`;

/** All courses in their set order, each with its lessons in order. */
export async function getCourses(): Promise<Course[]> {
  const [courses, lessons] = await Promise.all([
    getCollection("courses", published),
    getCollection("lessons", published),
  ]);
  return courses
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title))
    .map((entry) => {
      const own = lessons.filter((l) => courseOf(l) === entry.id).sort((a, b) => a.data.order - b.data.order);
      return { entry, lessons: own, minutes: own.reduce((sum, l) => sum + (l.data.minutes ?? 0), 0) };
    });
}

/** "3 lessons · 27 min" */
export function courseMeta(course: Course): string {
  const n = course.lessons.length;
  return `${n} ${n === 1 ? "lesson" : "lessons"}${course.minutes ? ` · ${course.minutes} min` : ""}`;
}

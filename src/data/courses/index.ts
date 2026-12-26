import type { CourseDefinition } from "@/types/course";
import { htmlCourse } from "./html";
import { cssCourse } from "./css";
import { javascriptCourse } from "./javascript";

export const COURSES: CourseDefinition[] = [
  htmlCourse,
  cssCourse,
  javascriptCourse,
];

export function getCourseById(id: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.id === id);
}

export function getCourseBySlug(slug: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.slug === slug);
}

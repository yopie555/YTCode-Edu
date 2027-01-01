import type { CourseDefinition } from "@/types/course";
import { htmlCourse } from "./html";
import { cssCourse } from "./css";
import { javascriptCourse } from "./javascript";
import { algoritmaPythonCourse } from "./algoritma-python";

export const COURSES: CourseDefinition[] = [
  htmlCourse,
  cssCourse,
  javascriptCourse,
  algoritmaPythonCourse,
];

export function getCourseById(id: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.id === id);
}

export function getCourseBySlug(slug: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.slug === slug);
}

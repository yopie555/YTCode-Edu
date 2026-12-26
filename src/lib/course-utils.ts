import type { CourseDefinition, CourseStep, ReadinessItem } from "@/types/course";

export function getStepXp(step: CourseStep): number {
  if (step.jenis === "latihan" || step.jenis === "latihan-teks") return 30;
  if (step.jenis === "kuis") return 20;
  return 10;
}

export interface FlatStep {
  lessonIndex: number;
  stepIndex: number;
  lessonId: string;
  lessonTitle: string;
  step: CourseStep;
}

export function flattenCourseSteps(course: CourseDefinition): FlatStep[] {
  const result: FlatStep[] = [];
  course.lessons.forEach((lesson, lessonIndex) => {
    lesson.langkah.forEach((step, stepIndex) => {
      result.push({
        lessonIndex,
        stepIndex,
        lessonId: lesson.id,
        lessonTitle: lesson.judul,
        step,
      });
    });
  });
  return result;
}

export function getCourseTotalXp(course: CourseDefinition): number {
  return flattenCourseSteps(course).reduce((sum, item) => sum + getStepXp(item.step), 0);
}

const LEVEL_TITLES = [
  "Pemula",
  "Penjelajah Kode",
  "Pembuat Logika",
  "Pengolah Data",
  "Penakluk Sintaks",
  "Siap Proyek Nyata",
];

export function getLevelFromXp(xp: number): { level: number; title: string } {
  const level = Math.floor(xp / 180) + 1;
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return { level, title };
}

export function computeReadinessSummary(
  readiness: ReadinessItem[],
  doneStepIds: Set<string>
): { readyCount: number; totalCount: number; items: Array<{ judul: string; bisa: string; doneCount: number; totalSteps: number; ready: boolean; langkah: string[] }> } {
  const items = readiness.map((item) => {
    const doneCount = item.langkah.filter((id) => doneStepIds.has(id)).length;
    return {
      judul: item.judul,
      bisa: item.bisa,
      doneCount,
      totalSteps: item.langkah.length,
      ready: doneCount === item.langkah.length,
      langkah: item.langkah,
    };
  });
  const readyCount = items.filter((i) => i.ready).length;
  return { readyCount, totalCount: items.length, items };
}

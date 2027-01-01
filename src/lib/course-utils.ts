import type {
  CourseDefinition,
  CourseStep,
  ReadinessItem,
  StepProgressRecord,
} from "@/types/course";

export const EXAM_PASS_PERCENT = 70;
export const EXAM_DURATION_MINUTES = 20;
export const EXAM_MAX_ATTEMPTS = 3;
export const EXAM_PASS_XP = 100;
export const ANSWER_UNLOCK_MIN_ATTEMPTS = 2;

export function getStepXp(step: CourseStep, viewedAnswer = false): number {
  if (step.jenis === "materi" || step.jenis === "materi-teks") return 0;
  if (step.jenis === "kuis") return 20;
  const base = 30;
  return viewedAnswer ? Math.floor(base / 2) : base;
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
  const stepSum = flattenCourseSteps(course).reduce(
    (sum, item) => sum + getStepXp(item.step),
    0
  );
  return stepSum + (course.examQuestions.length > 0 ? EXAM_PASS_XP : 0);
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

export function isLessonUnlocked(
  course: CourseDefinition,
  lessonIndex: number,
  doneStepIds: Set<string>
): boolean {
  if (lessonIndex <= 0) return true;
  const currentLesson = course.lessons[lessonIndex];
  if (currentLesson && currentLesson.langkah.every((step) => doneStepIds.has(step.id))) {
    return true;
  }
  const prevLesson = course.lessons[lessonIndex - 1];
  if (!prevLesson) return true;
  return prevLesson.langkah.every((step) => doneStepIds.has(step.id));
}

export function isExamUnlocked(
  course: CourseDefinition,
  doneStepIds: Set<string>
): boolean {
  return course.lessons.every((lesson) =>
    lesson.langkah.every((step) => doneStepIds.has(step.id))
  );
}

export function computeReadinessSummary(
  readiness: ReadinessItem[],
  doneStepIds: Set<string>
): {
  readyCount: number;
  totalCount: number;
  items: Array<{
    judul: string;
    bisa: string;
    doneCount: number;
    totalSteps: number;
    ready: boolean;
    langkah: string[];
  }>;
} {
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

export interface UnifiedCourseProgress {
  courseId: string;
  doneCount: number;
  skippedCount: number;
  totalSteps: number;
  percent: number;
  xp: number;
  maxXp: number;
  readinessReady: number;
  readinessTotal: number;
  pasteBlockedCount: number;
  suspiciousBurstsCount: number;
  viewedAnswerCount: number;
  hintUsedCount: number;
  lastUpdatedAt: string | null;
}

/**
 * Single authoritative calculation of course progress used identically across
 * Student Catalog, Course Player, and Lecturer Dashboard.
 */
export function calculateCourseProgress(
  course: CourseDefinition,
  records: StepProgressRecord[],
  examPassed = false
): UnifiedCourseProgress {
  const flat = flattenCourseSteps(course);
  const stepById = new Map(flat.map((f) => [f.step.id, f.step]));
  const validStepIds = new Set(stepById.keys());
  const courseRecords = records.filter(
    (r) => r.courseId === course.id && validStepIds.has(r.stepId)
  );

  const doneSet = new Set(
    courseRecords.filter((r) => r.status === "done").map((r) => r.stepId)
  );
  const skippedCount = courseRecords.filter((r) => r.status === "skipped").length;

  const readiness = computeReadinessSummary(course.readiness, doneSet);
  const stepXp = courseRecords
    .filter((r) => r.status === "done")
    .reduce((sum, r) => {
      const st = stepById.get(r.stepId);
      const stepMaxXp = st ? getStepXp(st, false) : 0;
      return sum + Math.max(0, Math.min(r.xpEarned, stepMaxXp));
    }, 0);
  const maxXp = getCourseTotalXp(course);
  const xp = Math.min(maxXp, stepXp + (examPassed ? EXAM_PASS_XP : 0));

  let pasteBlockedCount = 0;
  let suspiciousBurstsCount = 0;
  let viewedAnswerCount = 0;
  let hintUsedCount = 0;
  let lastUpdatedAt: string | null = null;

  for (const r of courseRecords) {
    pasteBlockedCount += r.pasteBlockedCount;
    suspiciousBurstsCount += Number(r.suspiciousBursts || 0);
    if (r.viewedAnswer) viewedAnswerCount += 1;
    if (r.hintUsed) hintUsedCount += 1;
    if (!lastUpdatedAt || r.updatedAt > lastUpdatedAt) lastUpdatedAt = r.updatedAt;
  }

  return {
    courseId: course.id,
    doneCount: doneSet.size,
    skippedCount,
    totalSteps: flat.length,
    percent: flat.length ? Math.round((doneSet.size / flat.length) * 100) : 0,
    xp,
    maxXp,
    readinessReady: readiness.readyCount,
    readinessTotal: readiness.totalCount,
    pasteBlockedCount,
    suspiciousBurstsCount,
    viewedAnswerCount,
    hintUsedCount,
    lastUpdatedAt,
  };
}

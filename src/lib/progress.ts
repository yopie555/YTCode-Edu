import { COURSES, getCourseById } from "@/data/courses";
import { computeReadinessSummary, flattenCourseSteps, getLevelFromXp, getStepXp } from "./course-utils";
import { getDb } from "./db";
import type { StepProgressRecord } from "@/types/course";

export function getStudentProgressData(userId: string) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT course_id, step_id, status, xp_earned, attempts, paste_blocked_count, viewed_answer, updated_at
       FROM step_progress WHERE user_id = ?`
    )
    .all(userId) as Array<{
    course_id: string;
    step_id: string;
    status: "in_progress" | "done" | "skipped";
    xp_earned: number;
    attempts: number;
    paste_blocked_count: number;
    viewed_answer: number;
    updated_at: string;
  }>;

  const draftRows = db
    .prepare("SELECT course_id, step_id, code FROM step_drafts WHERE user_id = ?")
    .all(userId) as Array<{ course_id: string; step_id: string; code: string }>;

  const records: StepProgressRecord[] = rows.map((r) => ({
    courseId: r.course_id,
    stepId: r.step_id,
    status: r.status,
    xpEarned: r.xp_earned,
    attempts: r.attempts,
    pasteBlockedCount: r.paste_blocked_count,
    viewedAnswer: Boolean(r.viewed_answer),
    updatedAt: r.updated_at,
  }));

  const drafts: Record<string, string> = {};
  for (const d of draftRows) {
    drafts[`${d.course_id}:${d.step_id}`] = d.code;
  }

  let totalXp = 0;
  for (const r of records) {
    if (r.status === "done") totalXp += r.xpEarned;
  }

  const perCourse = COURSES.map((course) => {
    const flat = flattenCourseSteps(course);
    const doneSet = new Set(
      records
        .filter((r) => r.courseId === course.id && r.status === "done")
        .map((r) => r.stepId)
    );
    const skippedSet = new Set(
      records
        .filter((r) => r.courseId === course.id && r.status === "skipped")
        .map((r) => r.stepId)
    );
    const readiness = computeReadinessSummary(course.readiness, doneSet);
    const courseXp = records
      .filter((r) => r.courseId === course.id && r.status === "done")
      .reduce((sum, r) => sum + r.xpEarned, 0);
    const maxXp = flat.reduce((sum, item) => sum + getStepXp(item.step), 0);

    return {
      courseId: course.id,
      doneCount: doneSet.size,
      skippedCount: skippedSet.size,
      totalSteps: flat.length,
      percent: flat.length ? Math.round((doneSet.size / flat.length) * 100) : 0,
      xp: courseXp,
      maxXp,
      readinessReady: readiness.readyCount,
      readinessTotal: readiness.totalCount,
    };
  });

  return {
    records,
    drafts,
    totalXp,
    level: getLevelFromXp(totalXp),
    perCourse,
  };
}

export interface LecturerStudentCourseSummary {
  courseId: string;
  courseTitle: string;
  badgeText: string;
  doneCount: number;
  skippedCount: number;
  totalSteps: number;
  percent: number;
  xp: number;
  readinessReady: number;
  readinessTotal: number;
  pasteBlockedCount: number;
  viewedAnswerCount: number;
  lastUpdatedAt: string | null;
}

export interface LecturerStudentRow {
  id: string;
  name: string;
  email: string;
  nim: string;
  className: string;
  totalXp: number;
  level: { level: number; title: string };
  totalDoneSteps: number;
  totalAllSteps: number;
  overallPercent: number;
  pasteBlockedTotal: number;
  viewedAnswerTotal: number;
  lastActiveAt: string | null;
  courses: LecturerStudentCourseSummary[];
  stepDetails: Array<{
    courseId: string;
    stepId: string;
    status: "in_progress" | "done" | "skipped";
    attempts: number;
    pasteBlockedCount: number;
    viewedAnswer: boolean;
    updatedAt: string;
  }>;
}

export function getLecturerOverviewData() {
  const db = getDb();
  const students = db
    .prepare(
      `SELECT id, name, email, nim, class_name, created_at
       FROM users
       WHERE role = 'student'
       ORDER BY class_name ASC, nim ASC, name ASC`
    )
    .all() as Array<{
    id: string;
    name: string;
    email: string;
    nim: string | null;
    class_name: string | null;
    created_at: string;
  }>;

  const progressRows = db
    .prepare(
      `SELECT user_id, course_id, step_id, status, xp_earned, attempts, paste_blocked_count, viewed_answer, updated_at
       FROM step_progress`
    )
    .all() as Array<{
    user_id: string;
    course_id: string;
    step_id: string;
    status: "in_progress" | "done" | "skipped";
    xp_earned: number;
    attempts: number;
    paste_blocked_count: number;
    viewed_answer: number;
    updated_at: string;
  }>;

  const byUser = new Map<string, typeof progressRows>();
  for (const row of progressRows) {
    const list = byUser.get(row.user_id) ?? [];
    list.push(row);
    byUser.set(row.user_id, list);
  }

  const totalAllSteps = COURSES.reduce((sum, c) => sum + flattenCourseSteps(c).length, 0);

  const studentRows: LecturerStudentRow[] = students.map((st) => {
    const rows = byUser.get(st.id) ?? [];
    let totalXp = 0;
    let totalDoneSteps = 0;
    let pasteBlockedTotal = 0;
    let viewedAnswerTotal = 0;
    let lastActiveAt: string | null = null;

    for (const r of rows) {
      if (r.status === "done") {
        totalXp += r.xp_earned;
        totalDoneSteps += 1;
      }
      pasteBlockedTotal += r.paste_blocked_count;
      if (r.viewed_answer) viewedAnswerTotal += 1;
      if (!lastActiveAt || r.updated_at > lastActiveAt) {
        lastActiveAt = r.updated_at;
      }
    }

    const courses: LecturerStudentCourseSummary[] = COURSES.map((course) => {
      const flat = flattenCourseSteps(course);
      const cRows = rows.filter((r) => r.course_id === course.id);
      const doneSet = new Set(cRows.filter((r) => r.status === "done").map((r) => r.step_id));
      const skippedCount = cRows.filter((r) => r.status === "skipped").length;
      const readiness = computeReadinessSummary(course.readiness, doneSet);
      const xp = cRows
        .filter((r) => r.status === "done")
        .reduce((sum, r) => sum + r.xp_earned, 0);
      const pasteBlockedCount = cRows.reduce((sum, r) => sum + r.paste_blocked_count, 0);
      const viewedAnswerCount = cRows.filter((r) => r.viewed_answer > 0).length;
      let lastUpdatedAt: string | null = null;
      for (const r of cRows) {
        if (!lastUpdatedAt || r.updated_at > lastUpdatedAt) lastUpdatedAt = r.updated_at;
      }

      return {
        courseId: course.id,
        courseTitle: course.title,
        badgeText: course.badgeText,
        doneCount: doneSet.size,
        skippedCount,
        totalSteps: flat.length,
        percent: flat.length ? Math.round((doneSet.size / flat.length) * 100) : 0,
        xp,
        readinessReady: readiness.readyCount,
        readinessTotal: readiness.totalCount,
        pasteBlockedCount,
        viewedAnswerCount,
        lastUpdatedAt,
      };
    });

    return {
      id: st.id,
      name: st.name,
      email: st.email,
      nim: st.nim ?? "-",
      className: st.class_name ?? "-",
      totalXp,
      level: getLevelFromXp(totalXp),
      totalDoneSteps,
      totalAllSteps,
      overallPercent: totalAllSteps ? Math.round((totalDoneSteps / totalAllSteps) * 100) : 0,
      pasteBlockedTotal,
      viewedAnswerTotal,
      lastActiveAt,
      courses,
      stepDetails: rows.map((r) => ({
        courseId: r.course_id,
        stepId: r.step_id,
        status: r.status,
        attempts: r.attempts,
        pasteBlockedCount: r.paste_blocked_count,
        viewedAnswer: Boolean(r.viewed_answer),
        updatedAt: r.updated_at,
      })),
    };
  });

  const classes = Array.from(new Set(studentRows.map((s) => s.className).filter((c) => c !== "-"))).sort();

  const courseStats = COURSES.map((course) => {
    const avgPercent = studentRows.length
      ? Math.round(
          studentRows.reduce((sum, s) => {
            const c = s.courses.find((x) => x.courseId === course.id);
            return sum + (c?.percent ?? 0);
          }, 0) / studentRows.length
        )
      : 0;
    const completedStudents = studentRows.filter((s) => {
      const c = s.courses.find((x) => x.courseId === course.id);
      return c && c.percent === 100;
    }).length;
    return {
      courseId: course.id,
      title: course.title,
      badgeText: course.badgeText,
      totalSteps: flattenCourseSteps(course).length,
      avgPercent,
      completedStudents,
    };
  });

  return {
    totalStudents: studentRows.length,
    classes,
    courseStats,
    students: studentRows,
  };
}

export function findStepInCourse(courseId: string, stepId: string) {
  const course = getCourseById(courseId);
  if (!course) return null;
  for (const lesson of course.lessons) {
    const step = lesson.langkah.find((s) => s.id === stepId);
    if (step) return { course, lesson, step };
  }
  return null;
}

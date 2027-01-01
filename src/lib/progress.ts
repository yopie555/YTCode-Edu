import type { DatabaseSync } from "node:sqlite";
import { COURSES, getCourseById } from "@/data/courses";
import {
  getAllowedCoursesForUser,
  parseAllowedCourseIds,
} from "./access";
import {
  calculateCourseProgress,
  flattenCourseSteps,
  getLevelFromXp,
  type UnifiedCourseProgress,
} from "./course-utils";
import { getDb } from "./db";
import type { StepProgressRecord, UserRole } from "@/types/course";

export interface StudentExamSummary {
  courseId: string;
  attemptsUsed: number;
  bestScore: number;
  passed: boolean;
}

export interface StudentDeadlineItem {
  courseId: string;
  courseTitle: string;
  dueAt: string;
  note: string | null;
  overdue: boolean;
}

export interface StudentAnnouncementItem {
  id: string;
  title: string;
  body: string;
  authorName: string;
  className: string | null;
  createdAt: string;
}

export interface StudentFeedbackItem {
  id: string;
  courseId: string;
  courseTitle: string;
  stepId: string | null;
  comment: string;
  lecturerName: string;
  createdAt: string;
}

export function getStudentProgressData(userId: string, db: DatabaseSync = getDb()) {
  const userRow = db
    .prepare("SELECT role, class_id FROM users WHERE id = ?")
    .get(userId) as { role: UserRole; class_id: string | null } | undefined;

  const allowedCourses = userRow
    ? getAllowedCoursesForUser(
        { id: userId, role: userRow.role, classId: userRow.class_id },
        db
      )
    : [];
  const allowedCourseIds = new Set(allowedCourses.map((c) => c.id));

  const rows = db
    .prepare(
      `SELECT course_id, step_id, status, xp_earned, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at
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
    hint_used: number;
    suspicious_bursts: number;
    updated_at: string;
  }>;

  const draftRows = db
    .prepare("SELECT course_id, step_id, code FROM step_drafts WHERE user_id = ?")
    .all(userId) as Array<{ course_id: string; step_id: string; code: string }>;

  const examRows = db
    .prepare(
      `SELECT course_id, score, passed, submitted_at
       FROM exam_attempts WHERE user_id = ?`
    )
    .all(userId) as Array<{
    course_id: string;
    score: number | null;
    passed: number;
    submitted_at: string | null;
  }>;

  const records: StepProgressRecord[] = rows.map((r) => ({
    courseId: r.course_id,
    stepId: r.step_id,
    status: r.status,
    xpEarned: r.xp_earned,
    attempts: r.attempts,
    pasteBlockedCount: r.paste_blocked_count,
    viewedAnswer: Boolean(r.viewed_answer),
    hintUsed: Boolean(r.hint_used),
    suspiciousBursts: r.suspicious_bursts,
    updatedAt: r.updated_at,
  }));

  const drafts: Record<string, string> = {};
  for (const d of draftRows) {
    if (allowedCourseIds.has(d.course_id)) {
      drafts[`${d.course_id}:${d.step_id}`] = d.code;
    }
  }

  const examsByCourse = new Map<string, StudentExamSummary>();
  for (const course of allowedCourses) {
    const cExams = examRows.filter((e) => e.course_id === course.id);
    const submitted = cExams.filter((e) => e.submitted_at !== null);
    const bestScore = submitted.reduce((m, e) => Math.max(m, e.score ?? 0), 0);
    const passed = submitted.some((e) => e.passed === 1);
    examsByCourse.set(course.id, {
      courseId: course.id,
      attemptsUsed: cExams.length,
      bestScore,
      passed,
    });
  }

  const perCourse: Array<UnifiedCourseProgress & { exam: StudentExamSummary }> =
    allowedCourses.map((course) => {
      const exam = examsByCourse.get(course.id)!;
      const unified = calculateCourseProgress(course, records, exam.passed);
      return { ...unified, exam };
    });

  const totalXp = perCourse.reduce((sum, c) => sum + c.xp, 0);

  // Deadlines for student's class (scoped to allowed courses)
  const deadlines: StudentDeadlineItem[] = [];
  if (userRow?.class_id) {
    const dlRows = db
      .prepare("SELECT course_id, due_at, note FROM course_deadlines WHERE class_id = ? ORDER BY due_at ASC")
      .all(userRow.class_id) as Array<{ course_id: string; due_at: string; note: string | null }>;
    for (const dl of dlRows) {
      if (!allowedCourseIds.has(dl.course_id)) continue;
      const course = getCourseById(dl.course_id);
      const cp = perCourse.find((c) => c.courseId === dl.course_id);
      const overdue =
        new Date(dl.due_at).getTime() < Date.now() && (cp?.percent ?? 0) < 100;
      deadlines.push({
        courseId: dl.course_id,
        courseTitle: course?.title ?? dl.course_id,
        dueAt: dl.due_at,
        note: dl.note,
        overdue,
      });
    }
  }

  // Announcements (global or student's class)
  const annRows = db
    .prepare(
      `SELECT a.id, a.title, a.body, a.created_at, u.name as author_name, c.name as class_name
       FROM announcements a
       JOIN users u ON u.id = a.author_id
       LEFT JOIN classes c ON c.id = a.class_id
       WHERE a.class_id IS NULL OR a.class_id = ?
       ORDER BY a.created_at DESC
       LIMIT 15`
    )
    .all(userRow?.class_id ?? "") as Array<{
    id: string;
    title: string;
    body: string;
    created_at: string;
    author_name: string;
    class_name: string | null;
  }>;

  const announcements: StudentAnnouncementItem[] = annRows.map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    authorName: a.author_name,
    className: a.class_name,
    createdAt: a.created_at,
  }));

  // Lecturer feedback for this student
  const fbRows = db
    .prepare(
      `SELECT f.id, f.course_id, f.step_id, f.comment, f.created_at, u.name as lecturer_name
       FROM student_feedback f
       JOIN users u ON u.id = f.lecturer_id
       WHERE f.student_id = ?
       ORDER BY f.created_at DESC`
    )
    .all(userId) as Array<{
    id: string;
    course_id: string;
    step_id: string | null;
    comment: string;
    created_at: string;
    lecturer_name: string;
  }>;

  const feedback: StudentFeedbackItem[] = fbRows
    .filter((f) => allowedCourseIds.has(f.course_id))
    .map((f) => ({
      id: f.id,
      courseId: f.course_id,
      courseTitle: getCourseById(f.course_id)?.title ?? f.course_id,
      stepId: f.step_id,
      comment: f.comment,
      lecturerName: f.lecturer_name,
      createdAt: f.created_at,
    }));

  const filteredRecords = records.filter((r) => allowedCourseIds.has(r.courseId));

  return {
    records: filteredRecords,
    drafts,
    totalXp,
    level: getLevelFromXp(totalXp),
    perCourse,
    deadlines,
    announcements,
    feedback,
  };
}

export interface LecturerStudentCourseSummary extends UnifiedCourseProgress {
  courseTitle: string;
  badgeText: string;
  examBestScore: number;
  examPassed: boolean;
  examAttempts: number;
}

export interface LecturerStudentRow {
  id: string;
  name: string;
  email: string;
  nim: string;
  className: string;
  classId: string | null;
  allowedCourseIds: string[] | null;
  status: string;
  totalXp: number;
  level: { level: number; title: string };
  totalDoneSteps: number;
  totalSkippedSteps: number;
  totalAllSteps: number;
  overallPercent: number;
  pasteBlockedTotal: number;
  suspiciousBurstsTotal: number;
  viewedAnswerTotal: number;
  isAtRisk: boolean;
  riskReasons: string[];
  lastActiveAt: string | null;
  courses: LecturerStudentCourseSummary[];
  stepDetails: StepProgressRecord[];
}

export interface StepBottleneckStat {
  courseId: string;
  courseTitle: string;
  badgeText: string;
  lessonTitle: string;
  stepId: string;
  stepTitle: string;
  stepKind: string;
  doneCount: number;
  skippedCount: number;
  avgAttempts: number;
  hintUsedCount: number;
  viewedAnswerCount: number;
  passRate: number;
}

export function getLecturerOverviewData(
  viewer?: { id: string; role: UserRole },
  db: DatabaseSync = getDb()
) {
  const isScopedLecturer = viewer?.role === "lecturer";

  const classRows = (
    isScopedLecturer
      ? db
          .prepare(
            `SELECT c.id, c.name, c.code, c.lecturer_id, c.require_approval, c.allowed_courses, c.created_at,
                    (SELECT COUNT(*) FROM users u WHERE u.class_id = c.id AND u.role = 'student' AND u.status = 'active') as active_count,
                    (SELECT COUNT(*) FROM users u WHERE u.class_id = c.id AND u.role = 'student' AND u.status = 'pending') as pending_count
             FROM classes c
             WHERE c.lecturer_id = ?
             ORDER BY c.name ASC`
          )
          .all(viewer.id)
      : db
          .prepare(
            `SELECT c.id, c.name, c.code, c.lecturer_id, c.require_approval, c.allowed_courses, c.created_at,
                    (SELECT COUNT(*) FROM users u WHERE u.class_id = c.id AND u.role = 'student' AND u.status = 'active') as active_count,
                    (SELECT COUNT(*) FROM users u WHERE u.class_id = c.id AND u.role = 'student' AND u.status = 'pending') as pending_count
             FROM classes c
             ORDER BY c.name ASC`
          )
          .all()
  ) as Array<{
    id: string;
    name: string;
    code: string;
    lecturer_id: string | null;
    require_approval: number;
    allowed_courses: string | null;
    created_at: string;
    active_count: number;
    pending_count: number;
  }>;

  const classAllowedMap = new Map<string, string[] | null>();
  for (const c of classRows) {
    classAllowedMap.set(c.id, parseAllowedCourseIds(c.allowed_courses));
  }

  const pendingUsers = (
    isScopedLecturer
      ? db
          .prepare(
            `SELECT u.id, u.name, u.email, u.nim, u.class_name, u.class_id, u.created_at
             FROM users u
             JOIN classes c ON c.id = u.class_id
             WHERE u.role = 'student' AND u.status = 'pending' AND c.lecturer_id = ?
             ORDER BY u.created_at ASC`
          )
          .all(viewer.id)
      : db
          .prepare(
            `SELECT id, name, email, nim, class_name, class_id, created_at
             FROM users
             WHERE role = 'student' AND status = 'pending'
             ORDER BY created_at ASC`
          )
          .all()
  ) as Array<{
    id: string;
    name: string;
    email: string;
    nim: string | null;
    class_name: string | null;
    class_id: string | null;
    created_at: string;
  }>;

  const students = (
    isScopedLecturer
      ? db
          .prepare(
            `SELECT u.id, u.name, u.email, u.nim, u.class_name, u.class_id, u.status, u.created_at
             FROM users u
             JOIN classes c ON c.id = u.class_id
             WHERE u.role = 'student' AND u.status = 'active' AND c.lecturer_id = ?
             ORDER BY u.class_name ASC, u.nim ASC, u.name ASC`
          )
          .all(viewer.id)
      : db
          .prepare(
            `SELECT id, name, email, nim, class_name, class_id, status, created_at
             FROM users
             WHERE role = 'student' AND status = 'active'
             ORDER BY class_name ASC, nim ASC, name ASC`
          )
          .all()
  ) as Array<{
    id: string;
    name: string;
    email: string;
    nim: string | null;
    class_name: string | null;
    class_id: string | null;
    status: string;
    created_at: string;
  }>;

  const progressRows = db
    .prepare(
      `SELECT user_id, course_id, step_id, status, xp_earned, attempts, paste_blocked_count, viewed_answer, hint_used, suspicious_bursts, updated_at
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
    hint_used: number;
    suspicious_bursts: number;
    updated_at: string;
  }>;

  const examRows = db
    .prepare(
      `SELECT user_id, course_id, score, passed, submitted_at
       FROM exam_attempts`
    )
    .all() as Array<{
    user_id: string;
    course_id: string;
    score: number | null;
    passed: number;
    submitted_at: string | null;
  }>;

  const byUser = new Map<string, StepProgressRecord[]>();
  for (const r of progressRows) {
    const list = byUser.get(r.user_id) ?? [];
    list.push({
      courseId: r.course_id,
      stepId: r.step_id,
      status: r.status,
      xpEarned: r.xp_earned,
      attempts: r.attempts,
      pasteBlockedCount: r.paste_blocked_count,
      viewedAnswer: Boolean(r.viewed_answer),
      hintUsed: Boolean(r.hint_used),
      suspiciousBursts: r.suspicious_bursts,
      updatedAt: r.updated_at,
    });
    byUser.set(r.user_id, list);
  }

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const nowMs = Date.now();
  const studentAllowedCourseSetMap = new Map<string, Set<string>>();

  const studentRows: LecturerStudentRow[] = students.map((st) => {
    const records = byUser.get(st.id) ?? [];
    const userExams = examRows.filter((e) => e.user_id === st.id);
    const allowedIds = st.class_id ? (classAllowedMap.get(st.class_id) ?? null) : null;
    const activeCourses =
      allowedIds === null ? COURSES : COURSES.filter((c) => allowedIds.includes(c.id));
    studentAllowedCourseSetMap.set(st.id, new Set(activeCourses.map((c) => c.id)));
    const totalAllSteps = activeCourses.reduce((sum, c) => sum + flattenCourseSteps(c).length, 0);

    const courses: LecturerStudentCourseSummary[] = activeCourses.map((course) => {
      const cExams = userExams.filter((e) => e.course_id === course.id);
      const submitted = cExams.filter((e) => e.submitted_at !== null);
      const examBestScore = submitted.reduce((m, e) => Math.max(m, e.score ?? 0), 0);
      const examPassed = submitted.some((e) => e.passed === 1);
      const unified = calculateCourseProgress(course, records, examPassed);

      return {
        ...unified,
        courseTitle: course.title,
        badgeText: course.badgeText,
        examBestScore,
        examPassed,
        examAttempts: cExams.length,
      };
    });

    const totalXp = courses.reduce((s, c) => s + c.xp, 0);
    const totalDoneSteps = courses.reduce((s, c) => s + c.doneCount, 0);
    const totalSkippedSteps = courses.reduce((s, c) => s + c.skippedCount, 0);
    const pasteBlockedTotal = courses.reduce((s, c) => s + c.pasteBlockedCount, 0);
    const suspiciousBurstsTotal = courses.reduce((s, c) => s + c.suspiciousBurstsCount, 0);
    const viewedAnswerTotal = courses.reduce((s, c) => s + c.viewedAnswerCount, 0);
    const overallPercent = totalAllSteps
      ? Math.round((totalDoneSteps / totalAllSteps) * 100)
      : 0;

    let lastActiveAt: string | null = null;
    for (const c of courses) {
      if (c.lastUpdatedAt && (!lastActiveAt || c.lastUpdatedAt > lastActiveAt)) {
        lastActiveAt = c.lastUpdatedAt;
      }
    }

    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const riskReasons: string[] = [];
    if (!lastActiveAt) {
      if (nowMs - new Date(st.created_at).getTime() > threeDaysMs) {
        riskReasons.push("Belum mulai (> 3 hari sejak daftar)");
      }
    } else if (nowMs - new Date(lastActiveAt).getTime() > sevenDaysMs && overallPercent < 100) {
      riskReasons.push("Tidak aktif > 7 hari");
    }
    if (totalSkippedSteps >= 2) {
      riskReasons.push(`${totalSkippedSteps} langkah dilewati`);
    }
    if (pasteBlockedTotal >= 3 || suspiciousBurstsTotal >= 3) {
      riskReasons.push("Upaya paste / pola ketik mencurigakan");
    }

    return {
      id: st.id,
      name: st.name,
      email: st.email,
      nim: st.nim ?? "-",
      className: st.class_name ?? "-",
      classId: st.class_id,
      allowedCourseIds: allowedIds,
      status: st.status,
      totalXp,
      level: getLevelFromXp(totalXp),
      totalDoneSteps,
      totalSkippedSteps,
      totalAllSteps,
      overallPercent,
      pasteBlockedTotal,
      suspiciousBurstsTotal,
      viewedAnswerTotal,
      isAtRisk: riskReasons.length > 0,
      riskReasons,
      lastActiveAt,
      courses,
      stepDetails: records,
    };
  });

  const classes = classRows.map((c) => ({
    id: c.id,
    name: c.name,
    code: c.code,
    lecturerId: c.lecturer_id,
    requireApproval: Boolean(c.require_approval),
    allowedCourses: parseAllowedCourseIds(c.allowed_courses),
    activeCount: c.active_count,
    pendingCount: c.pending_count,
    createdAt: c.created_at,
  }));

  const courseStats = COURSES.map((course) => {
    const eligibleStudents = studentRows.filter((s) =>
      s.courses.some((x) => x.courseId === course.id)
    );
    const avgPercent = eligibleStudents.length
      ? Math.round(
          eligibleStudents.reduce((sum, s) => {
            const c = s.courses.find((x) => x.courseId === course.id);
            return sum + (c?.percent ?? 0);
          }, 0) / eligibleStudents.length
        )
      : 0;
    const completedStudents = eligibleStudents.filter((s) => {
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

  // Step-level bottleneck analytics (for exercises & quizzes)
  const activeStudentIds = new Set(students.map((s) => s.id));
  const activeProgress = progressRows.filter(
    (r) =>
      activeStudentIds.has(r.user_id) &&
      (studentAllowedCourseSetMap.get(r.user_id)?.has(r.course_id) ?? false)
  );

  const stepAnalytics: StepBottleneckStat[] = [];
  for (const course of COURSES) {
    for (const flat of flattenCourseSteps(course)) {
      if (flat.step.jenis === "materi" || flat.step.jenis === "materi-teks") continue;
      const matching = activeProgress.filter(
        (r) => r.course_id === course.id && r.step_id === flat.step.id
      );
      if (matching.length === 0) continue;
      const doneCount = matching.filter((r) => r.status === "done").length;
      const skippedCount = matching.filter((r) => r.status === "skipped").length;
      const totalAttempts = matching.reduce((s, r) => s + r.attempts, 0);
      const hintUsedCount = matching.filter((r) => r.hint_used > 0).length;
      const viewedAnswerCount = matching.filter((r) => r.viewed_answer > 0).length;

      stepAnalytics.push({
        courseId: course.id,
        courseTitle: course.title,
        badgeText: course.badgeText,
        lessonTitle: flat.lessonTitle,
        stepId: flat.step.id,
        stepTitle: flat.step.judul,
        stepKind: flat.step.jenis,
        doneCount,
        skippedCount,
        avgAttempts: Number((totalAttempts / matching.length).toFixed(1)),
        hintUsedCount,
        viewedAnswerCount,
        passRate: Math.round((doneCount / matching.length) * 100),
      });
    }
  }
  stepAnalytics.sort((a, b) => a.passRate - b.passRate || b.avgAttempts - a.avgAttempts);

  const deadlines = (
    isScopedLecturer
      ? db
          .prepare(
            `SELECT d.id, d.class_id, c.name as class_name, d.course_id, d.due_at, d.note
             FROM course_deadlines d
             JOIN classes c ON c.id = d.class_id
             WHERE c.lecturer_id = ?
             ORDER BY d.due_at ASC`
          )
          .all(viewer.id)
      : db
          .prepare(
            `SELECT d.id, d.class_id, c.name as class_name, d.course_id, d.due_at, d.note
             FROM course_deadlines d
             JOIN classes c ON c.id = d.class_id
             ORDER BY d.due_at ASC`
          )
          .all()
  ) as Array<{
    id: string;
    class_id: string;
    class_name: string;
    course_id: string;
    due_at: string;
    note: string | null;
  }>;

  const announcements = (
    isScopedLecturer
      ? db
          .prepare(
            `SELECT a.id, a.class_id, c.name as class_name, a.title, a.body, a.created_at
             FROM announcements a
             LEFT JOIN classes c ON c.id = a.class_id
             WHERE a.class_id IS NULL OR c.lecturer_id = ?
             ORDER BY a.created_at DESC
             LIMIT 20`
          )
          .all(viewer.id)
      : db
          .prepare(
            `SELECT a.id, a.class_id, c.name as class_name, a.title, a.body, a.created_at
             FROM announcements a
             LEFT JOIN classes c ON c.id = a.class_id
             ORDER BY a.created_at DESC
             LIMIT 20`
          )
          .all()
  ) as Array<{
    id: string;
    class_id: string | null;
    class_name: string | null;
    title: string;
    body: string;
    created_at: string;
  }>;

  return {
    totalStudents: studentRows.length,
    pendingCount: pendingUsers.length,
    atRiskCount: studentRows.filter((s) => s.isAtRisk).length,
    classes,
    pendingUsers: pendingUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      nim: u.nim ?? "-",
      className: u.class_name ?? "-",
      createdAt: u.created_at,
    })),
    courseStats,
    students: studentRows,
    stepAnalytics: stepAnalytics.slice(0, 20),
    deadlines: deadlines.map((d) => ({
      id: d.id,
      classId: d.class_id,
      className: d.class_name,
      courseId: d.course_id,
      courseTitle: getCourseById(d.course_id)?.title ?? d.course_id,
      dueAt: d.due_at,
      note: d.note,
    })),
    announcements: announcements.map((a) => ({
      id: a.id,
      classId: a.class_id,
      className: a.class_name ?? "Semua Kelas",
      title: a.title,
      body: a.body,
      createdAt: a.created_at,
    })),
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

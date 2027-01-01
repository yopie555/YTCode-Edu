import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { COURSES } from "@/data/courses";
import { initSchema } from "@/lib/db";
import type { UserPublic } from "@/types/course";

const state = vi.hoisted(() => ({
  db: null as unknown as DatabaseSync,
  currentUser: null as UserPublic | null,
}));

vi.mock("@/lib/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db")>();
  return {
    ...actual,
    getDb: () => state.db,
  };
});

vi.mock("@/lib/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth")>();
  return {
    ...actual,
    getCurrentUser: async () => state.currentUser,
    createPasswordResetToken: (userId: string) => ({
      rawToken: `tok-${userId}`,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    }),
    deleteAllUserSessions: () => {},
  };
});

import {
  canUserAccessCourse,
  canUserManageClass,
  canUserManageStudent,
  getAllowedCoursesForUser,
} from "@/lib/access";
import { getLecturerOverviewData, getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";
import { POST as executePost } from "@/app/api/execute/route";
import { GET as progressGet, POST as progressPost } from "@/app/api/progress/route";
import { GET as examGet, POST as examPost } from "@/app/api/exam/route";
import { POST as managePost } from "@/app/api/lecturer/manage/route";

const LECTURER_A: UserPublic = {
  id: "lec-a",
  name: "Dosen A",
  email: "dosena@uvers.ac.id",
  role: "lecturer",
  nim: null,
  className: null,
  classId: null,
  status: "active",
};

const LECTURER_B: UserPublic = {
  id: "lec-b",
  name: "Dosen B",
  email: "dosenb@uvers.ac.id",
  role: "lecturer",
  nim: null,
  className: null,
  classId: null,
  status: "active",
};

const SUPERADMIN: UserPublic = {
  id: "sup-1",
  name: "Superadmin",
  email: "superadmin@ytcode.ac.id",
  role: "superadmin",
  nim: null,
  className: null,
  classId: null,
  status: "active",
};

const STUDENT_A: UserPublic = {
  id: "stu-a",
  name: "Mahasiswa A",
  email: "ma@uvers.ac.id",
  role: "student",
  nim: "2026001",
  className: "KELAS-A",
  classId: "cls-a",
  status: "active",
};

const STUDENT_B: UserPublic = {
  id: "stu-b",
  name: "Mahasiswa B",
  email: "mb@uvers.ac.id",
  role: "student",
  nim: "2026002",
  className: "KELAS-B",
  classId: "cls-b",
  status: "active",
};

const STUDENT_LEGACY: UserPublic = {
  id: "stu-legacy",
  name: "Mahasiswa Legacy",
  email: "mleg@uvers.ac.id",
  role: "student",
  nim: "2025001",
  className: "KELAS-LEGACY",
  classId: "cls-legacy",
  status: "active",
};

function setupFixtureDb() {
  const db = new DatabaseSync(":memory:");
  initSchema(db);

  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
     VALUES (?, ?, ?, 'hash', ?, ?, ?, ?, ?, 1, '2026-01-01T00:00:00.000Z')`
  );
  insertUser.run(SUPERADMIN.id, SUPERADMIN.name, SUPERADMIN.email, "superadmin", null, null, "active", null);
  insertUser.run(LECTURER_A.id, LECTURER_A.name, LECTURER_A.email, "lecturer", null, null, "active", null);
  insertUser.run(LECTURER_B.id, LECTURER_B.name, LECTURER_B.email, "lecturer", null, null, "active", null);

  const insertClass = db.prepare(
    `INSERT INTO classes (id, name, code, lecturer_id, require_approval, allowed_courses, created_at)
     VALUES (?, ?, ?, ?, 1, ?, '2026-01-01T00:00:00.000Z')`
  );
  insertClass.run(
    "cls-a",
    "KELAS-A",
    "KLSA-1111",
    LECTURER_A.id,
    JSON.stringify(["algoritma-python", "basis-data-sql"])
  );
  insertClass.run(
    "cls-b",
    "KELAS-B",
    "KLSB-2222",
    LECTURER_B.id,
    JSON.stringify(["html-dasar", "pbo-java"])
  );
  insertClass.run("cls-legacy", "KELAS-LEGACY", "LEG-0000", LECTURER_A.id, null);

  insertUser.run(
    STUDENT_A.id,
    STUDENT_A.name,
    STUDENT_A.email,
    "student",
    STUDENT_A.nim,
    STUDENT_A.className,
    "active",
    STUDENT_A.classId
  );
  insertUser.run(
    STUDENT_B.id,
    STUDENT_B.name,
    STUDENT_B.email,
    "student",
    STUDENT_B.nim,
    STUDENT_B.className,
    "active",
    STUDENT_B.classId
  );
  insertUser.run(
    STUDENT_LEGACY.id,
    STUDENT_LEGACY.name,
    STUDENT_LEGACY.email,
    "student",
    STUDENT_LEGACY.nim,
    STUDENT_LEGACY.className,
    "active",
    STUDENT_LEGACY.classId
  );
  insertUser.run(
    "stu-b-pending",
    "Pending B",
    "pb@uvers.ac.id",
    "student",
    "2026099",
    "KELAS-B",
    "pending",
    "cls-b"
  );

  globalThis.__ytcodeSeeded = true;
  state.db = db;
  state.currentUser = null;
}

describe("Per-class course access & lecturer isolation", () => {
  beforeEach(() => {
    setupFixtureDb();
  });

  it("blocks student in Class A from executing, saving progress, or taking exams on Class B courses (HTTP 403), while allowing Class A courses", async () => {
    const classBCourse = COURSES.find((c) => c.id === "html-dasar")!;
    const classBStep = classBCourse.lessons[0].langkah[0];
    const classACourse = COURSES.find((c) => c.id === "basis-data-sql")!;
    const classAStep = classACourse.lessons[0].langkah[0];

    expect(canUserAccessCourse(STUDENT_A, "algoritma-python", state.db)).toBe(true);
    expect(canUserAccessCourse(STUDENT_A, "basis-data-sql", state.db)).toBe(true);
    expect(canUserAccessCourse(STUDENT_A, "html-dasar", state.db)).toBe(false);
    expect(canUserAccessCourse(STUDENT_A, "pbo-java", state.db)).toBe(false);

    state.currentUser = STUDENT_A;

    const execDenied = await executePost(
      new Request("http://localhost/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: classBCourse.id,
          stepId: classBStep.id,
          code: "<h1>Test</h1>",
        }),
      })
    );
    expect(execDenied.status).toBe(403);

    const progressDenied = await progressPost(
      new Request("http://localhost/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          courseId: classBCourse.id,
          stepId: classBStep.id,
          xpEarned: 0,
        }),
      })
    );
    expect(progressDenied.status).toBe(403);

    const examGetDenied = await examGet(
      new Request(`http://localhost/api/exam?courseId=${classBCourse.id}`)
    );
    expect(examGetDenied.status).toBe(403);

    const examStartDenied = await examPost(
      new Request("http://localhost/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", courseId: classBCourse.id }),
      })
    );
    expect(examStartDenied.status).toBe(403);

    // Allowed Class A course works cleanly
    const progressAllowed = await progressPost(
      new Request("http://localhost/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          courseId: classACourse.id,
          stepId: classAStep.id,
        }),
      })
    );
    expect(progressAllowed.status).toBe(200);

    const progressSummaryRes = await progressGet();
    expect(progressSummaryRes.status).toBe(200);
    const summaryJson = (await progressSummaryRes.json()) as {
      perCourse: Array<{ courseId: string }>;
    };
    expect(summaryJson.perCourse.map((c) => c.courseId)).toEqual([
      "algoritma-python",
      "basis-data-sql",
    ]);
  });

  it("keeps legacy unconfigured classes (allowed_courses = NULL) able to access all running courses", () => {
    const allowed = getAllowedCoursesForUser(STUDENT_LEGACY, state.db);
    expect(allowed.map((c) => c.id)).toEqual(COURSES.map((c) => c.id));
    for (const course of COURSES) {
      expect(canUserAccessCourse(STUDENT_LEGACY, course.id, state.db)).toBe(true);
    }
    const overview = getLecturerOverviewData(LECTURER_A, state.db);
    const legacyClass = overview.classes.find((c) => c.id === "cls-legacy")!;
    expect(legacyClass.allowedCourses).toBeNull();
  });

  it("preserves student progress and XP when a course is revoked from a class and restores it when re-enabled", async () => {
    const pyCourse = COURSES.find((c) => c.id === "algoritma-python")!;
    // Find a quiz step so XP > 0
    const quizStep = pyCourse.lessons[0].langkah.find((s) => s.jenis === "kuis")!;

    state.db
      .prepare(
        `INSERT INTO step_progress (user_id, course_id, step_id, status, xp_earned, attempts, updated_at)
         VALUES (?, ?, ?, 'done', 20, 1, '2026-01-02T00:00:00.000Z')`
      )
      .run(STUDENT_A.id, pyCourse.id, quizStep.id);

    const beforeRevoke = getStudentProgressData(STUDENT_A.id, state.db);
    expect(beforeRevoke.totalXp).toBe(20);
    expect(beforeRevoke.perCourse.map((c) => c.courseId)).toContain("algoritma-python");

    // Lecturer A revokes algoritma-python from KELAS-A (leaving only basis-data-sql)
    state.currentUser = LECTURER_A;
    const revokeRes = await managePost(
      new Request("http://localhost/api/lecturer/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_class_courses",
          classId: "cls-a",
          allowedCourses: ["basis-data-sql"],
        }),
      })
    );
    expect(revokeRes.status).toBe(200);

    // Progress row must still exist in DB, only hidden from student totals/catalog
    const dbRow = state.db
      .prepare("SELECT status, xp_earned FROM step_progress WHERE user_id = ? AND step_id = ?")
      .get(STUDENT_A.id, quizStep.id) as { status: string; xp_earned: number } | undefined;
    expect(dbRow).toEqual({ status: "done", xp_earned: 20 });

    const duringRevoke = getStudentProgressData(STUDENT_A.id, state.db);
    expect(duringRevoke.perCourse.map((c) => c.courseId)).toEqual(["basis-data-sql"]);
    expect(duringRevoke.totalXp).toBe(0);

    // Re-enable algoritma-python -> old XP & progress reappear intact
    const restoreRes = await managePost(
      new Request("http://localhost/api/lecturer/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_class_courses",
          classId: "cls-a",
          allowedCourses: ["algoritma-python", "basis-data-sql"],
        }),
      })
    );
    expect(restoreRes.status).toBe(200);

    const afterRestore = getStudentProgressData(STUDENT_A.id, state.db);
    expect(afterRestore.perCourse.map((c) => c.courseId)).toEqual([
      "algoritma-python",
      "basis-data-sql",
    ]);
    expect(afterRestore.totalXp).toBe(20);
  });

  it("isolates lecturers to their own classes and students while superadmin sees and manages everything", async () => {
    const overviewA = getLecturerOverviewData(LECTURER_A, state.db);
    expect(overviewA.classes.map((c) => c.id).sort()).toEqual(["cls-a", "cls-legacy"]);
    expect(overviewA.students.map((s) => s.id).sort()).toEqual(["stu-a", "stu-legacy"]);
    expect(overviewA.pendingUsers).toHaveLength(0);

    const overviewB = getLecturerOverviewData(LECTURER_B, state.db);
    expect(overviewB.classes.map((c) => c.id)).toEqual(["cls-b"]);
    expect(overviewB.students.map((s) => s.id)).toEqual(["stu-b"]);
    expect(overviewB.pendingUsers.map((p) => p.id)).toEqual(["stu-b-pending"]);

    const overviewSuper = getLecturerOverviewData(SUPERADMIN, state.db);
    expect(overviewSuper.classes.map((c) => c.id).sort()).toEqual([
      "cls-a",
      "cls-b",
      "cls-legacy",
    ]);
    expect(overviewSuper.students.map((s) => s.id).sort()).toEqual([
      "stu-a",
      "stu-b",
      "stu-legacy",
    ]);
    expect(overviewSuper.pendingUsers.map((p) => p.id)).toEqual(["stu-b-pending"]);

    // Helper checks
    expect(canUserManageClass(LECTURER_A, { lecturer_id: LECTURER_B.id })).toBe(false);
    expect(canUserManageStudent(LECTURER_A, "cls-b", state.db)).toBe(false);
    expect(canUserManageClass(SUPERADMIN, { lecturer_id: LECTURER_B.id })).toBe(true);

    // Lecturer B gets 403 trying to mutate Lecturer A's class or student
    state.currentUser = LECTURER_B;
    const crossClassEdit = await managePost(
      new Request("http://localhost/api/lecturer/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_class_courses",
          classId: "cls-a",
          allowedCourses: ["html-dasar"],
        }),
      })
    );
    expect(crossClassEdit.status).toBe(403);

    const crossStudentRemove = await managePost(
      new Request("http://localhost/api/lecturer/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "remove_student",
          studentId: STUDENT_A.id,
        }),
      })
    );
    expect(crossStudentRemove.status).toBe(403);

    // Superadmin can manage any class
    state.currentUser = SUPERADMIN;
    const superClassEdit = await managePost(
      new Request("http://localhost/api/lecturer/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_class_courses",
          classId: "cls-a",
          allowedCourses: ["algoritma-python"],
        }),
      })
    );
    expect(superClassEdit.status).toBe(200);
  });

  it("reassigns legacy orphan classes without a valid owner to the primary active lecturer on startup", () => {
    state.db
      .prepare(
        `INSERT INTO users (id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at)
         VALUES ('removed-lec', 'Dosen Lama', 'old@uvers.ac.id', 'hash', 'lecturer', NULL, NULL, 'removed', NULL, 1, '2026-01-01T00:00:00.000Z')`
      )
      .run();
    state.db
      .prepare(
        `INSERT INTO classes (id, name, code, lecturer_id, require_approval, allowed_courses, created_at)
         VALUES ('cls-orphan', 'KELAS-ORPHAN', 'ORP-9999', 'removed-lec', 1, NULL, '2026-01-01T00:00:00.000Z')`
      )
      .run();

    globalThis.__ytcodeSeeded = false;
    ensureSeeded();

    const orphanRow = state.db
      .prepare("SELECT lecturer_id FROM classes WHERE id = 'cls-orphan'")
      .get() as { lecturer_id: string };
    expect(orphanRow.lecturer_id).toBe(LECTURER_A.id);
  });
});

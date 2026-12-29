import { getDb } from "./db";

export interface SuperadminLecturerRow {
  id: string;
  name: string;
  email: string;
  status: string;
  createdAt: string;
  classCount: number;
  studentCount: number;
}

export interface SuperadminStudentRow {
  id: string;
  name: string;
  email: string;
  nim: string;
  className: string;
  classId: string | null;
  status: string;
  createdAt: string;
  totalXp: number;
  doneSteps: number;
}

export interface SuperadminClassOption {
  id: string;
  name: string;
  code: string;
  lecturerId: string;
  lecturerName: string;
  studentCount: number;
}

export interface SuperadminDirectoryData {
  stats: {
    totalLecturers: number;
    activeLecturers: number;
    totalStudents: number;
    activeStudents: number;
    pendingStudents: number;
    totalClasses: number;
  };
  lecturers: SuperadminLecturerRow[];
  students: SuperadminStudentRow[];
  classes: SuperadminClassOption[];
}

export function getSuperadminDirectoryData(): SuperadminDirectoryData {
  const db = getDb();

  const lecturerRows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.status, u.created_at,
              (SELECT COUNT(*) FROM classes c WHERE c.lecturer_id = u.id) as class_count,
              (SELECT COUNT(*) FROM users s
                 JOIN classes c ON s.class_id = c.id
                 WHERE c.lecturer_id = u.id AND s.role = 'student' AND s.status = 'active') as student_count
       FROM users u
       WHERE u.role = 'lecturer'
       ORDER BY u.created_at DESC, u.name ASC`
    )
    .all() as Array<{
    id: string;
    name: string;
    email: string;
    status: string;
    created_at: string;
    class_count: number;
    student_count: number;
  }>;

  const studentRows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.nim, u.class_name, u.class_id, u.status, u.created_at,
              COALESCE((SELECT SUM(sp.xp_earned) FROM step_progress sp WHERE sp.user_id = u.id), 0) as total_xp,
              (SELECT COUNT(*) FROM step_progress sp WHERE sp.user_id = u.id AND sp.status = 'done') as done_steps
       FROM users u
       WHERE u.role = 'student'
       ORDER BY
         CASE u.status
           WHEN 'pending' THEN 0
           WHEN 'active' THEN 1
           ELSE 2
         END,
         u.created_at DESC,
         u.name ASC`
    )
    .all() as Array<{
    id: string;
    name: string;
    email: string;
    nim: string | null;
    class_name: string | null;
    class_id: string | null;
    status: string;
    created_at: string;
    total_xp: number;
    done_steps: number;
  }>;

  const classRows = db
    .prepare(
      `SELECT c.id, c.name, c.code, c.lecturer_id, l.name as lecturer_name,
              (SELECT COUNT(*) FROM users s WHERE s.class_id = c.id AND s.role = 'student' AND s.status = 'active') as student_count
       FROM classes c
       JOIN users l ON l.id = c.lecturer_id
       ORDER BY c.name ASC`
    )
    .all() as Array<{
    id: string;
    name: string;
    code: string;
    lecturer_id: string;
    lecturer_name: string;
    student_count: number;
  }>;

  const lecturers: SuperadminLecturerRow[] = lecturerRows.map((l) => ({
    id: l.id,
    name: l.name,
    email: l.email,
    status: l.status,
    createdAt: l.created_at,
    classCount: l.class_count,
    studentCount: l.student_count,
  }));

  const students: SuperadminStudentRow[] = studentRows.map((s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    nim: s.nim ?? "-",
    className: s.class_name ?? "-",
    classId: s.class_id,
    status: s.status,
    createdAt: s.created_at,
    totalXp: s.total_xp,
    doneSteps: s.done_steps,
  }));

  const classes: SuperadminClassOption[] = classRows.map((c) => ({
    id: c.id,
    name: c.name,
    code: c.code,
    lecturerId: c.lecturer_id,
    lecturerName: c.lecturer_name,
    studentCount: c.student_count,
  }));

  return {
    stats: {
      totalLecturers: lecturers.length,
      activeLecturers: lecturers.filter((l) => l.status === "active").length,
      totalStudents: students.length,
      activeStudents: students.filter((s) => s.status === "active").length,
      pendingStudents: students.filter((s) => s.status === "pending").length,
      totalClasses: classes.length,
    },
    lecturers,
    students,
    classes,
  };
}

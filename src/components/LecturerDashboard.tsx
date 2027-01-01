"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  KeyRound,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import type { CourseDefinition } from "@/types/course";
import type { LecturerStudentRow, StepBottleneckStat } from "@/lib/progress";
import { computeReadinessSummary, flattenCourseSteps } from "@/lib/course-utils";

interface CourseStat {
  courseId: string;
  title: string;
  badgeText: string;
  totalSteps: number;
  avgPercent: number;
  completedStudents: number;
}

interface ClassRow {
  id: string;
  name: string;
  code: string;
  lecturerId: string | null;
  requireApproval: boolean;
  allowedCourses: string[] | null;
  activeCount: number;
  pendingCount: number;
  createdAt: string;
}

interface PendingUser {
  id: string;
  name: string;
  email: string;
  nim: string;
  className: string;
  createdAt: string;
}

interface DeadlineRow {
  id: string;
  classId: string;
  className: string;
  courseId: string;
  courseTitle: string;
  dueAt: string;
  note: string | null;
}

interface AnnouncementRow {
  id: string;
  classId: string | null;
  className: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface LecturerOverviewPayload {
  totalStudents: number;
  pendingCount: number;
  atRiskCount: number;
  classes: ClassRow[];
  pendingUsers: PendingUser[];
  courseStats: CourseStat[];
  students: LecturerStudentRow[];
  stepAnalytics: StepBottleneckStat[];
  deadlines: DeadlineRow[];
  announcements: AnnouncementRow[];
}

interface LecturerDashboardProps {
  courses: CourseDefinition[];
  initialOverview: LecturerOverviewPayload;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "Belum ada aktivitas";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

type TabId = "monitoring" | "classes" | "analytics" | "manage";

export function LecturerDashboard({
  courses,
  initialOverview,
}: LecturerDashboardProps) {
  const [overview, setOverview] = useState<LecturerOverviewPayload>(initialOverview);
  const [activeTab, setActiveTab] = useState<TabId>("monitoring");
  const [query, setQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("ALL");
  const [onlyRisk, setOnlyRisk] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState<LecturerStudentRow | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [actionMsg, setActionMsg] = useState<string>("");
  const [resetLinkInfo, setResetLinkInfo] = useState<{
    studentName: string;
    url: string;
  } | null>(null);
  const [feedbackCourseId, setFeedbackCourseId] = useState(courses[0]?.id ?? "");
  const [feedbackComment, setFeedbackComment] = useState("");

  // Class form
  const [newClassName, setNewClassName] = useState("");
  const [newClassCode, setNewClassCode] = useState("");
  const [newClassApproval, setNewClassApproval] = useState(true);
  const [newClassCourses, setNewClassCourses] = useState<string[]>(() =>
    courses.map((c) => c.id)
  );
  const [editingCoursesClassId, setEditingCoursesClassId] = useState<string | null>(null);
  const [editingCoursesSelection, setEditingCoursesSelection] = useState<string[]>([]);

  const unconfiguredClasses = useMemo(
    () => overview.classes.filter((c) => c.allowedCourses === null),
    [overview.classes]
  );
  const courseById = useMemo(
    () => new Map(courses.map((c) => [c.id, c])),
    [courses]
  );

  // Deadline form
  const [dlClassId, setDlClassId] = useState(initialOverview.classes[0]?.id ?? "");
  const [dlCourseId, setDlCourseId] = useState(courses[0]?.id ?? "");
  const [dlDueAt, setDlDueAt] = useState("");
  const [dlNote, setDlNote] = useState("");

  // Announcement form
  const [annClassId, setAnnClassId] = useState("");
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  // Piston status
  const [pistonStatus, setPistonStatus] = useState<{
    loading: boolean;
    ok?: boolean;
    url?: string;
    runtimes?: Array<{ language: string; version: string }>;
    error?: string;
  }>({ loading: false });
  const [installingLang, setInstallingLang] = useState<string | null>(null);

  async function loadPistonStatus() {
    setPistonStatus({ loading: true });
    try {
      const res = await fetch("/api/lecturer/piston");
      const data = (await res.json()) as {
        ok?: boolean;
        url?: string;
        runtimes?: Array<{ language: string; version: string }>;
        error?: string;
      };
      setPistonStatus({ loading: false, ...data });
    } catch {
      setPistonStatus({ loading: false, ok: false, error: "Gagal memeriksa status Piston." });
    }
  }

  async function installRuntime(language: string) {
    setInstallingLang(language);
    setActionMsg("");
    try {
      const res = await fetch("/api/lecturer/piston", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language }),
      });
      const data = (await res.json()) as {
        error?: string;
        runtimes?: Array<{ language: string; version: string }>;
      };
      if (!res.ok) {
        setActionMsg(data.error ?? `Gagal memasang runtime ${language}.`);
      } else {
        setPistonStatus((prev) => ({ ...prev, ok: true, runtimes: data.runtimes }));
        setActionMsg(`Runtime ${language} berhasil dipasang pada Piston.`);
      }
    } finally {
      setInstallingLang(null);
    }
  }

  useEffect(() => {
    if (activeTab === "manage" && pistonStatus.ok === undefined && !pistonStatus.loading) {
      void loadPistonStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return overview.students.filter((st) => {
      if (selectedClass !== "ALL" && st.className !== selectedClass) return false;
      if (onlyRisk && !st.isAtRisk) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.nim.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q)
      );
    });
  }, [overview.students, query, selectedClass, onlyRisk]);

  async function runManageAction(payload: Record<string, unknown>, successMsg?: string) {
    setActionMsg("");
    const res = await fetch("/api/lecturer/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      error?: string;
      overview?: LecturerOverviewPayload;
      resetUrl?: string;
      studentName?: string;
    };
    if (!res.ok) {
      setActionMsg(data.error ?? "Aksi gagal dijalankan.");
      return data;
    }
    if (data.overview) {
      setOverview(data.overview);
      if (selectedStudent) {
        const refreshed = data.overview.students.find((s) => s.id === selectedStudent.id) ?? null;
        setSelectedStudent(refreshed);
      }
    }
    if (successMsg) setActionMsg(successMsg);
    return data;
  }

  function openDetail(student: LecturerStudentRow) {
    setSelectedStudent(student);
    setResetLinkInfo(null);
    setFeedbackComment("");
    dialogRef.current?.showModal();
  }

  function closeDetail() {
    dialogRef.current?.close();
  }

  function downloadGradebookCsv() {
    const headers = [
      "NIM",
      "Nama",
      "Kelas",
      "Email",
      "Tingkat",
      "Total XP",
      "Progres Total (%)",
      ...courses.map((c) => `${c.badgeText} Progres (%)`),
      ...courses.map((c) => `${c.badgeText} Ujian (%)`),
      ...courses.map((c) => `${c.badgeText} Kesiapan`),
      "Dilewati",
      "Paste Diblokir",
      "Lompatan Ketik",
      "Lihat Jawaban",
      "Status Risiko",
      "Terakhir Aktif",
    ];
    const rows = filteredStudents.map((s) => [
      s.nim,
      s.name,
      s.className,
      s.email,
      `Tingkat ${s.level.level}`,
      String(s.totalXp),
      String(s.overallPercent),
      ...courses.map((c) => {
        const found = s.courses.find((x) => x.courseId === c.id);
        return found ? String(found.percent) : "-";
      }),
      ...courses.map((c) => {
        const found = s.courses.find((x) => x.courseId === c.id);
        return found ? String(found.examBestScore) : "-";
      }),
      ...courses.map((c) => {
        const found = s.courses.find((x) => x.courseId === c.id);
        return found ? `${found.readinessReady}/${found.readinessTotal}` : "-";
      }),
      String(s.totalSkippedSteps),
      String(s.pasteBlockedTotal),
      String(s.suspiciousBurstsTotal),
      String(s.viewedAnswerTotal),
      s.isAtRisk ? `Berisiko (${s.riskReasons.join("; ")})` : "Aman",
      s.lastActiveAt ?? "-",
    ]);

    triggerCsvDownload(
      `gradebook-ytcode-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
  }

  function downloadPerLessonCsv() {
    const lessonHeaders: string[] = [];
    for (const c of courses) {
      for (const l of c.lessons) {
        lessonHeaders.push(`${c.badgeText}: ${l.judul}`);
      }
    }
    const headers = ["NIM", "Nama", "Kelas", ...lessonHeaders];
    const rows = filteredStudents.map((st) => {
      const doneSetByCourse = new Map<string, Set<string>>();
      for (const d of st.stepDetails) {
        if (d.status !== "done") continue;
        const s = doneSetByCourse.get(d.courseId) ?? new Set<string>();
        s.add(d.stepId);
        doneSetByCourse.set(d.courseId, s);
      }
      const cols: string[] = [];
      for (const c of courses) {
        const isAllowed = st.allowedCourseIds === null || st.allowedCourseIds.includes(c.id);
        const doneSet = doneSetByCourse.get(c.id) ?? new Set<string>();
        for (const l of c.lessons) {
          if (!isAllowed) {
            cols.push("-");
          } else {
            const done = l.langkah.filter((step) => doneSet.has(step.id)).length;
            cols.push(`${done}/${l.langkah.length}`);
          }
        }
      }
      return [st.nim, st.name, st.className, ...cols];
    });
    triggerCsvDownload(
      `progres-per-pelajaran-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
  }

  function triggerCsvDownload(filename: string, headers: string[], rows: string[][]) {
    const csvContent = [headers, ...rows]
      .map((line) => line.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportCurriculumJson() {
    const payload = courses.map((c) => ({
      id: c.id,
      title: c.title,
      language: c.language,
      totalSteps: flattenCourseSteps(c).length,
      examQuestionsCount: c.examQuestions.length,
      lessons: c.lessons.map((l) => ({
        id: l.id,
        judul: l.judul,
        stepsCount: l.langkah.length,
      })),
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kurikulum-ytcode-edu.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full">
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            Portal Pengampu · Monitoring &amp; Tata Kelola Kelas
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">
            Dashboard Dosen Pengampu
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            Pantau progres, integritas ujian, antrean pendaftaran kelas, tenggat, dan umpan balik mahasiswa.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadGradebookCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-xs sm:text-sm hover:opacity-95 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            CSV Gradebook
          </button>
          <button
            type="button"
            onClick={downloadPerLessonCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] font-extrabold text-xs sm:text-sm hover:border-[var(--accent)] cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            CSV Per Pelajaran
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6" aria-label="Ringkasan kelas">
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
            Mahasiswa Aktif
          </div>
          <div className="text-3xl font-extrabold mt-1 font-mono">{overview.totalStudents}</div>
          <div className="text-xs text-[var(--muted)] mt-1 flex flex-wrap gap-2">
            <span>{overview.classes.length} kelas</span>
            {overview.pendingCount > 0 && (
              <span className="text-amber-700 dark:text-amber-300 font-bold">
                · {overview.pendingCount} menunggu persetujuan
              </span>
            )}
            {overview.atRiskCount > 0 && (
              <span className="text-red-700 dark:text-red-300 font-bold">
                · {overview.atRiskCount} berisiko
              </span>
            )}
          </div>
        </div>

        {overview.courseStats.map((stat) => (
          <div
            key={stat.courseId}
            className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  Rata-rata {stat.badgeText}
                </span>
                <Link
                  href={`/courses/${stat.courseId}`}
                  className="text-xs font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                >
                  <BookOpen className="w-3 h-3" aria-hidden="true" />
                  Pratinjau
                </Link>
              </div>
              <div className="text-3xl font-extrabold mt-1 font-mono">{stat.avgPercent}%</div>
            </div>
            <div className="text-xs text-[var(--muted)] mt-2">
              {stat.completedStudents}/{overview.totalStudents} tuntas 100% ({stat.totalSteps} langkah)
            </div>
          </div>
        ))}
      </section>

      {unconfiguredClasses.length > 0 && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Pembatasan kursus belum diatur</strong> untuk{" "}
              {unconfiguredClasses.map((c) => c.name).join(", ")}. Mahasiswa di kelas lama tersebut
              masih dapat mengakses seluruh kursus sampai Anda mengaturnya.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("classes")}
            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-extrabold cursor-pointer shrink-0"
          >
            Atur Kursus Kelas
          </button>
        </div>
      )}

      {actionMsg && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-sm font-bold"
        >
          {actionMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Menu dashboard dosen"
        className="mt-6 flex flex-wrap gap-2 border-b border-[var(--line)] pb-3"
      >
        {[
          { id: "monitoring" as const, label: "Progres & Gradebook", icon: Users },
          {
            id: "classes" as const,
            label: `Kelas & Persetujuan${overview.pendingCount ? ` (${overview.pendingCount})` : ""}`,
            icon: UserCheck,
          },
          { id: "analytics" as const, label: "Analitik Langkah", icon: BarChart3 },
          { id: "manage" as const, label: "Tenggat, Pengumuman & Kurikulum", icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--navy)] text-[#f7df1e]"
                  : "bg-[var(--surface)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MONITORING & GRADEBOOK */}
      {activeTab === "monitoring" && (
        <div>
          <search className="mt-5 bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-4 shadow-sm">
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-wrap gap-3 items-end">
              <div className="flex-1 min-w-56 flex flex-col gap-1">
                <label htmlFor="search-student" className="text-xs font-bold text-[var(--muted)]">
                  Cari Mahasiswa (Nama / NIM / Email)
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="search-student"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ketik nama atau NIM..."
                    className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] pl-9 pr-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="min-w-44 flex flex-col gap-1">
                <label htmlFor="filter-class" className="text-xs font-bold text-[var(--muted)]">
                  Filter Kelas
                </label>
                <select
                  id="filter-class"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-sm font-semibold"
                >
                  <option value="ALL">Semua Kelas</option>
                  {overview.classes.map((cls) => (
                    <option key={cls.id} value={cls.name}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <label className="min-h-11 inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyRisk}
                  onChange={(e) => setOnlyRisk(e.target.checked)}
                />
                Hanya Mahasiswa Berisiko ({overview.atRiskCount})
              </label>
            </form>
          </search>

          {/* Desktop & Tablet Table + Mobile Cards */}
          <section className="mt-5 bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-sm overflow-hidden">
            <div className="hidden md:block table-wrapper" tabIndex={0} role="region" aria-labelledby="tabel-progres-caption">
              <table className="w-full border-collapse text-sm">
                <caption
                  id="tabel-progres-caption"
                  className="text-left px-5 py-3.5 font-extrabold text-base border-b border-[var(--line)] bg-[var(--surface)]"
                >
                  Daftar Progres Mahasiswa ({filteredStudents.length})
                </caption>
                <thead className="sticky top-0 z-10 bg-[var(--surface-2)] text-xs uppercase tracking-wider text-[var(--muted)]">
                  <tr>
                    <th scope="col" className="border-b border-[var(--line)] px-4 py-3 text-left">
                      Mahasiswa
                    </th>
                    <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">
                      Kelas
                    </th>
                    <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">
                      XP &amp; Tingkat
                    </th>
                    {courses.map((c) => (
                      <th
                        key={c.id}
                        scope="col"
                        className="border-b border-[var(--line)] px-3 py-3 text-left"
                      >
                        {c.badgeText}
                      </th>
                    ))}
                    <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">
                      Integritas
                    </th>
                    <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">
                      Terakhir Aktif
                    </th>
                    <th scope="col" className="border-b border-[var(--line)] px-4 py-3 text-right">
                      Rincian
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6 + courses.length}
                        className="px-4 py-8 text-center text-[var(--muted)]"
                      >
                        Tidak ada mahasiswa yang cocok dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((st) => (
                      <tr
                        key={st.id}
                        className="border-b border-[var(--line)] last:border-b-0 hover:bg-[var(--surface-2)]/60"
                      >
                        <th scope="row" className="px-4 py-3 text-left font-normal whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold">{st.name}</span>
                            {st.isAtRisk && (
                              <span
                                title={st.riskReasons.join(", ")}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30"
                              >
                                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                                Berisiko
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-mono text-[var(--muted)]">{st.nim}</div>
                        </th>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--surface-2)] border border-[var(--line)]">
                            {st.className}
                          </span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <div className="font-bold inline-flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                            {st.totalXp} XP
                          </div>
                          <div className="text-xs text-[var(--muted)]">
                            Tingkat {st.level.level} · {st.overallPercent}% total
                          </div>
                        </td>
                        {courses.map((c) => {
                          const cs = st.courses.find((x) => x.courseId === c.id);
                          const isAllowed =
                            st.allowedCourseIds === null || st.allowedCourseIds.includes(c.id);
                          if (!isAllowed || !cs) {
                            return (
                              <td
                                key={c.id}
                                className="px-3 py-3 whitespace-nowrap text-xs text-[var(--muted)]"
                                title="Kursus tidak diaktifkan untuk kelas mahasiswa ini"
                              >
                                —
                              </td>
                            );
                          }
                          const pct = cs.percent;
                          return (
                            <td key={c.id} className="px-3 py-3 whitespace-nowrap">
                              <div className="font-mono font-bold text-xs">
                                {pct}%{" "}
                                <span className="text-[var(--muted)] font-normal">
                                  ({cs.doneCount}/{cs.totalSteps})
                                </span>
                              </div>
                              <div className="w-20 h-1.5 rounded-full bg-[var(--surface-2)] mt-1 overflow-hidden">
                                <div
                                  className="h-full bg-emerald-600 rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              {cs.examAttempts > 0 && (
                                <div className="text-[10px] font-bold text-[var(--muted)] mt-0.5">
                                  Ujian: {cs.examBestScore}%
                                </div>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-3 py-3 whitespace-nowrap text-xs">
                          <div className="flex flex-col gap-0.5">
                            <span
                              className={
                                st.pasteBlockedTotal > 0 || st.suspiciousBurstsTotal > 0
                                  ? "text-amber-700 dark:text-amber-300 font-bold"
                                  : "text-[var(--muted)]"
                              }
                            >
                              Paste: {st.pasteBlockedTotal}x · Lompat: {st.suspiciousBurstsTotal}x
                            </span>
                            <span className="text-[var(--muted)]">
                              Lihat jwb: {st.viewedAnswerTotal} · Lewati: {st.totalSkippedSteps}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-xs text-[var(--muted)]">
                          {formatDateTime(st.lastActiveAt)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openDetail(st)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold hover:border-[var(--accent)] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[var(--line)]">
              <div className="px-4 py-3 font-extrabold text-sm bg-[var(--surface-2)]">
                Daftar Progres Mahasiswa ({filteredStudents.length})
              </div>
              {filteredStudents.map((st) => (
                <div key={st.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-base">{st.name}</div>
                      <div className="text-xs font-mono text-[var(--muted)]">
                        {st.nim} · {st.className} · {st.totalXp} XP
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDetail(st)}
                      className="px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold"
                    >
                      Detail
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {courses.map((c) => {
                      const cs = st.courses.find((x) => x.courseId === c.id);
                      return (
                        <div
                          key={c.id}
                          className="rounded-lg bg-[var(--surface-2)] p-2 text-center border border-[var(--line)]"
                        >
                          <div className="font-bold">{c.badgeText}</div>
                          <div className="font-mono font-extrabold">{cs?.percent ?? 0}%</div>
                        </div>
                      );
                    })}
                  </div>
                  {st.isAtRisk && (
                    <div className="text-xs font-bold text-red-700 dark:text-red-300">
                      Berisiko: {st.riskReasons.join(", ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: CLASSES & APPROVAL QUEUE */}
      {activeTab === "classes" && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          {/* Approval Queue */}
          <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-extrabold flex items-center gap-2 mb-3">
              <UserCheck className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
              Antrean Persetujuan Mahasiswa ({overview.pendingUsers.length})
            </h2>
            {overview.pendingUsers.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                Tidak ada pendaftaran mahasiswa yang menunggu persetujuan.
              </p>
            ) : (
              <ul className="space-y-3">
                {overview.pendingUsers.map((pu) => (
                  <li
                    key={pu.id}
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-extrabold text-sm">{pu.name}</div>
                      <div className="text-xs text-[var(--muted)]">
                        NIM {pu.nim} · Kelas {pu.className} · {pu.email}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void runManageAction(
                            { action: "approve_student", studentId: pu.id },
                            `${pu.name} disetujui dan sekarang dapat masuk.`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Setujui
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runManageAction(
                            { action: "reject_student", studentId: pu.id },
                            `Pendaftaran ${pu.name} ditolak.`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-700 dark:text-red-300 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        Tolak
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Class Management */}
          <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm space-y-5">
            <div>
              <h2 className="text-lg font-extrabold mb-3">Buat Kelas Baru</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newClassCourses.length === 0) {
                    setActionMsg("Pilih minimal satu kursus aktif untuk kelas baru.");
                    return;
                  }
                  void runManageAction(
                    {
                      action: "create_class",
                      name: newClassName,
                      code: newClassCode,
                      requireApproval: newClassApproval,
                      allowedCourses: newClassCourses,
                    },
                    `Kelas ${newClassName.toUpperCase()} berhasil dibuat.`
                  );
                  setNewClassName("");
                  setNewClassCode("");
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                <div className="flex flex-col gap-1">
                  <label htmlFor="cls-name" className="text-xs font-bold">
                    Nama Kelas
                  </label>
                  <input
                    id="cls-name"
                    required
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="Contoh: RPL-2A"
                    className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="cls-code" className="text-xs font-bold">
                    Kode Kelas (opsional)
                  </label>
                  <input
                    id="cls-code"
                    value={newClassCode}
                    onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
                    placeholder="Otomatis jika kosong"
                    className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm font-mono uppercase"
                  />
                </div>
                <label className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={newClassApproval}
                    onChange={(e) => setNewClassApproval(e.target.checked)}
                  />
                  Pendaftar baru masuk antrean persetujuan dosen terlebih dahulu
                </label>
                <div className="sm:col-span-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">Kursus Aktif untuk Kelas Ini</span>
                    <button
                      type="button"
                      onClick={() => setNewClassCourses(courses.map((c) => c.id))}
                      className="text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      Pilih Semua
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {courses.map((course) => {
                      const checked = newClassCourses.includes(course.id);
                      return (
                        <label
                          key={course.id}
                          className="flex items-center gap-2 text-xs font-semibold cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setNewClassCourses((prev) =>
                                e.target.checked
                                  ? [...prev, course.id]
                                  : prev.filter((id) => id !== course.id)
                              );
                            }}
                          />
                          <span>{course.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="submit"
                  className="sm:col-span-2 min-h-10 rounded-xl bg-[var(--navy)] text-[#f7df1e] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Buat Kelas &amp; Kode Pendaftaran
                </button>
              </form>
            </div>

            <div className="border-t border-[var(--line)] pt-4">
              <h3 className="font-extrabold text-sm mb-3">Daftar Kelas &amp; Kode Gabung</h3>
              <div className="space-y-2.5">
                {overview.classes.map((cls) => {
                  const isEditingCourses = editingCoursesClassId === cls.id;
                  return (
                    <div
                      key={cls.id}
                      className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-sm flex flex-wrap items-center gap-1.5">
                            <span>{cls.name}</span>
                            <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--line)]">
                              {cls.code}
                            </span>
                            {cls.allowedCourses === null && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                                Kursus belum diatur (semua terbuka)
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[var(--muted)] mt-0.5">
                            {cls.activeCount} mahasiswa aktif · {cls.pendingCount} menunggu ·{" "}
                            {cls.requireApproval ? "Perlu persetujuan" : "Otomatis aktif"}
                          </div>
                          {cls.allowedCourses !== null && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {cls.allowedCourses.map((cid) => (
                                <span
                                  key={cid}
                                  className="px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--line)] text-[10px] font-bold"
                                >
                                  {courseById.get(cid)?.badgeText ?? cid}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingCourses) {
                                setEditingCoursesClassId(null);
                              } else {
                                setEditingCoursesClassId(cls.id);
                                setEditingCoursesSelection(
                                  cls.allowedCourses ?? courses.map((c) => c.id)
                                );
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg border border-[var(--line)] text-[11px] font-bold cursor-pointer"
                          >
                            {isEditingCourses ? "Tutup Kursus" : "Atur Kursus"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runManageAction(
                                { action: "toggle_class_approval", classId: cls.id },
                                `Mode persetujuan kelas ${cls.name} diperbarui.`
                              )
                            }
                            className="px-2.5 py-1 rounded-lg border border-[var(--line)] text-[11px] font-bold cursor-pointer"
                          >
                            Ubah Mode
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runManageAction(
                                { action: "regenerate_class_code", classId: cls.id },
                                `Kode kelas ${cls.name} diperbarui.`
                              )
                            }
                            className="px-2.5 py-1 rounded-lg border border-[var(--line)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" aria-hidden="true" />
                            Acak Kode
                          </button>
                        </div>
                      </div>

                      {isEditingCourses && (
                        <div className="border-t border-[var(--line)] pt-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold">
                              Pilih Kursus yang Dapat Diakses Kelas {cls.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingCoursesSelection(courses.map((c) => c.id))}
                              className="text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
                            >
                              Pilih Semua
                            </button>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {courses.map((course) => {
                              const checked = editingCoursesSelection.includes(course.id);
                              return (
                                <label
                                  key={course.id}
                                  className="flex items-center gap-2 text-xs font-semibold cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      setEditingCoursesSelection((prev) =>
                                        e.target.checked
                                          ? [...prev, course.id]
                                          : prev.filter((id) => id !== course.id)
                                      );
                                    }}
                                  />
                                  <span>{course.title}</span>
                                </label>
                              );
                            })}
                          </div>
                          <div className="flex gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (editingCoursesSelection.length === 0) {
                                  setActionMsg("Pilih minimal satu kursus untuk kelas ini.");
                                  return;
                                }
                                void runManageAction(
                                  {
                                    action: "update_class_courses",
                                    classId: cls.id,
                                    allowedCourses: editingCoursesSelection,
                                  },
                                  `Daftar kursus kelas ${cls.name} diperbarui.`
                                );
                                setEditingCoursesClassId(null);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[var(--navy)] text-[#f7df1e] text-xs font-extrabold cursor-pointer"
                            >
                              Simpan Kursus
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCoursesClassId(null)}
                              className="px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: BOTTLENECK ANALYTICS */}
      {activeTab === "analytics" && (
        <section className="mt-5 bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--line)]">
            <h2 className="font-extrabold text-base">
              Analitik Langkah Tersulit (Latihan &amp; Kuis)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Diurutkan dari tingkat kelolosan terendah dan rata-rata percobaan terbanyak untuk memetakan materi yang perlu dibahas ulang di kelas.
            </p>
          </div>
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Analitik langkah">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-[var(--surface-2)] text-xs uppercase text-[var(--muted)]">
                <tr>
                  <th scope="col" className="border-b border-[var(--line)] px-4 py-3 text-left">Kursus</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Pelajaran &amp; Langkah</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Lolos</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Rata-rata Coba</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Petunjuk</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Lihat Jawaban</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Dilewati</th>
                </tr>
              </thead>
              <tbody>
                {overview.stepAnalytics.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[var(--muted)]">
                      Belum ada data percobaan mahasiswa.
                    </td>
                  </tr>
                ) : (
                  overview.stepAnalytics.map((s) => (
                    <tr key={`${s.courseId}:${s.stepId}`} className="border-b border-[var(--line)]">
                      <td className="px-4 py-3 font-mono font-bold text-xs">{s.badgeText}</td>
                      <td className="px-3 py-3">
                        <div className="font-bold">{s.stepTitle}</div>
                        <div className="text-xs text-[var(--muted)]">{s.lessonTitle}</div>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold">{s.passRate}%</td>
                      <td className="px-3 py-3 font-mono">{s.avgAttempts}x</td>
                      <td className="px-3 py-3 font-mono">{s.hintUsedCount}</td>
                      <td className="px-3 py-3 font-mono">{s.viewedAnswerCount}</td>
                      <td className="px-3 py-3 font-mono">{s.skippedCount}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: DEADLINES, ANNOUNCEMENTS & CONTENT OVERVIEW */}
      {activeTab === "manage" && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          {/* Deadlines */}
          <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
              Tenggat Pengerjaan Kursus
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runManageAction(
                  {
                    action: "set_deadline",
                    classId: dlClassId,
                    courseId: dlCourseId,
                    dueAt: new Date(dlDueAt).toISOString(),
                    note: dlNote,
                  },
                  "Tenggat kursus berhasil disimpan."
                );
                setDlNote("");
              }}
              className="grid gap-3 sm:grid-cols-2"
            >
              <div className="flex flex-col gap-1">
                <label htmlFor="dl-class" className="text-xs font-bold">Kelas</label>
                <select
                  id="dl-class"
                  value={dlClassId}
                  onChange={(e) => setDlClassId(e.target.value)}
                  className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm"
                >
                  {overview.classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="dl-course" className="text-xs font-bold">Kursus</label>
                <select
                  id="dl-course"
                  value={dlCourseId}
                  onChange={(e) => setDlCourseId(e.target.value)}
                  className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="dl-date" className="text-xs font-bold">Batas Waktu</label>
                <input
                  id="dl-date"
                  type="datetime-local"
                  required
                  value={dlDueAt}
                  onChange={(e) => setDlDueAt(e.target.value)}
                  className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="dl-note" className="text-xs font-bold">Catatan (opsional)</label>
                <input
                  id="dl-note"
                  value={dlNote}
                  onChange={(e) => setDlNote(e.target.value)}
                  placeholder="Mis. Pertemuan 4"
                  className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="sm:col-span-2 min-h-10 rounded-xl bg-[var(--navy)] text-[#f7df1e] text-xs font-extrabold cursor-pointer"
              >
                Simpan Tenggat
              </button>
            </form>

            <div className="border-t border-[var(--line)] pt-3 space-y-2">
              {overview.deadlines.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-extrabold">
                      {d.className} · {d.courseTitle}
                    </div>
                    <div className="text-[var(--muted)]">
                      Batas: {formatDateTime(d.dueAt)} {d.note ? `· ${d.note}` : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void runManageAction(
                        { action: "delete_deadline", deadlineId: d.id },
                        "Tenggat dihapus."
                      )
                    }
                    aria-label="Hapus tenggat"
                    className="p-1.5 rounded-lg border border-[var(--line)] text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Announcements & Curriculum */}
          <section className="space-y-6">
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold flex items-center gap-2">
                <Bell className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
                Pengumuman Kelas
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runManageAction(
                    {
                      action: "post_announcement",
                      classId: annClassId || null,
                      title: annTitle,
                      body: annBody,
                    },
                    "Pengumuman dipublikasikan."
                  );
                  setAnnTitle("");
                  setAnnBody("");
                }}
                className="space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ann-title" className="text-xs font-bold">Judul</label>
                    <input
                      id="ann-title"
                      required
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      placeholder="Info Praktikum"
                      className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ann-cls" className="text-xs font-bold">Target Kelas</label>
                    <select
                      id="ann-cls"
                      value={annClassId}
                      onChange={(e) => setAnnClassId(e.target.value)}
                      className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 text-sm"
                    >
                      <option value="">Semua Kelas</option>
                      {overview.classes.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="ann-body" className="text-xs font-bold">Isi Pengumuman</label>
                  <textarea
                    id="ann-body"
                    required
                    rows={3}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-10 rounded-xl bg-[var(--navy)] text-[#f7df1e] text-xs font-extrabold cursor-pointer"
                >
                  Terbitkan Pengumuman
                </button>
              </form>

              <div className="border-t border-[var(--line)] pt-3 space-y-2">
                {overview.announcements.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 flex items-start justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-extrabold">
                        {a.title} <span className="text-[var(--muted)]">({a.className})</span>
                      </div>
                      <p className="text-[var(--muted)] mt-0.5">{a.body}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void runManageAction(
                          { action: "delete_announcement", announcementId: a.id },
                          "Pengumuman dihapus."
                        )
                      }
                      aria-label="Hapus pengumuman"
                      className="p-1.5 rounded-lg border border-[var(--line)] text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-extrabold">Kurikulum &amp; Bank Soal Terpasang</h2>
                <button
                  type="button"
                  onClick={exportCurriculumJson}
                  className="px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Ekspor JSON
                </button>
              </div>
              <div className="space-y-2 text-xs">
                {courses.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-extrabold">{c.title}</div>
                      <div className="text-[var(--muted)]">
                        {c.lessons.length} pelajaran · {flattenCourseSteps(c).length} langkah ·{" "}
                        {c.examQuestions.length} soal bank ujian
                      </div>
                    </div>
                    <Link
                      href={`/courses/${c.slug}`}
                      className="px-3 py-1.5 rounded-lg border border-[var(--line)] font-bold hover:border-[var(--accent)]"
                    >
                      Pratinjau
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold flex items-center gap-2">
                  <Cpu className="w-4.5 h-4.5 text-[var(--accent)]" aria-hidden="true" />
                  Compiler Server Piston
                </h2>
                <button
                  type="button"
                  onClick={() => void loadPistonStatus()}
                  className="px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Muat Ulang
                </button>
              </div>
              {pistonStatus.loading ? (
                <p className="text-xs text-[var(--muted)]">Memeriksa koneksi ke Piston...</p>
              ) : pistonStatus.ok ? (
                <div className="space-y-3 text-xs">
                  <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                    Terhubung ke {pistonStatus.url} · {pistonStatus.runtimes?.length ?? 0} runtime terpasang
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(pistonStatus.runtimes ?? []).map((r) => (
                      <span
                        key={`${r.language}-${r.version}`}
                        className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-mono font-bold"
                      >
                        {r.language} {r.version}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {["node", "python", "gcc"].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        disabled={installingLang !== null}
                        onClick={() => void installRuntime(lang)}
                        className="px-3 py-1.5 rounded-lg border border-[var(--line)] font-bold hover:border-[var(--accent)] disabled:opacity-50 cursor-pointer"
                      >
                        {installingLang === lang ? `Memasang ${lang}...` : `Pasang / Cek ${lang}`}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-red-700 dark:text-red-300 font-semibold">
                  {pistonStatus.error ?? "Piston belum terhubung."}
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Student Detail <dialog> */}
      <dialog
        ref={dialogRef}
        aria-labelledby="detail-dialog-title"
        className="m-auto w-[min(94vw,52rem)] max-h-[90dvh] rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] p-0 shadow-2xl backdrop:bg-black/55"
      >
        {selectedStudent && (
          <div className="flex flex-col max-h-[90dvh]">
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--line)]">
              <div>
                <h2 id="detail-dialog-title" className="text-xl font-extrabold">
                  {selectedStudent.name}
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  NIM {selectedStudent.nim} · Kelas {selectedStudent.className} ·{" "}
                  {selectedStudent.email}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDetail}
                aria-label="Tutup rincian mahasiswa"
                className="p-2 rounded-lg border border-[var(--line)] hover:border-[var(--accent)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3">
                  <div className="text-[11px] text-[var(--muted)] font-bold">Total XP</div>
                  <div className="text-lg font-extrabold font-mono">{selectedStudent.totalXp}</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3">
                  <div className="text-[11px] text-[var(--muted)] font-bold">Paste Diblokir</div>
                  <div className="text-lg font-extrabold font-mono inline-flex items-center gap-1">
                    {selectedStudent.pasteBlockedTotal > 0 && (
                      <ShieldAlert className="w-4 h-4 text-amber-500" aria-hidden="true" />
                    )}
                    {selectedStudent.pasteBlockedTotal}x
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3">
                  <div className="text-[11px] text-[var(--muted)] font-bold">Lompatan Ketik</div>
                  <div className="text-lg font-extrabold font-mono">
                    {selectedStudent.suspiciousBurstsTotal}x
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3">
                  <div className="text-[11px] text-[var(--muted)] font-bold">Lihat Jawaban</div>
                  <div className="text-lg font-extrabold font-mono">
                    {selectedStudent.viewedAnswerTotal} langkah
                  </div>
                </div>
              </div>

              {/* Lecturer Actions: Reset Password & Remove */}
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    Tindakan Akun Mahasiswa
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await runManageAction({
                          action: "generate_reset_link",
                          studentId: selectedStudent.id,
                        });
                        if (res.resetUrl) {
                          setResetLinkInfo({
                            studentName: selectedStudent.name,
                            url: res.resetUrl,
                          });
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--navy)] text-[#f7df1e] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                      Buat Tautan Reset Sandi
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await runManageAction(
                          { action: "remove_student", studentId: selectedStudent.id },
                          `${selectedStudent.name} dikeluarkan dari kelas aktif.`
                        );
                        closeDetail();
                      }}
                      className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-700 dark:text-red-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserMinus className="w-3.5 h-3.5" aria-hidden="true" />
                      Keluarkan dari Kelas
                    </button>
                  </div>
                </div>
                {resetLinkInfo && (
                  <div className="rounded-lg bg-[var(--surface)] border border-[var(--line)] p-3 text-xs space-y-1">
                    <div className="font-bold">
                      Tautan atur ulang kata sandi (berlaku 1 jam) untuk {resetLinkInfo.studentName}:
                    </div>
                    <input
                      type="text"
                      readOnly
                      value={resetLinkInfo.url}
                      onFocus={(e) => e.target.select()}
                      className="w-full font-mono text-xs px-2.5 py-1.5 rounded border border-[var(--line)] bg-[var(--surface-2)]"
                    />
                  </div>
                )}
              </div>

              {/* Send Feedback */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await runManageAction(
                    {
                      action: "send_feedback",
                      studentId: selectedStudent.id,
                      courseId: feedbackCourseId,
                      comment: feedbackComment,
                    },
                    `Umpan balik untuk ${selectedStudent.name} terkirim.`
                  );
                  setFeedbackComment("");
                }}
                className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/50 p-4 space-y-2.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                  <MessageSquare className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  Kirim Umpan Balik / Komentar ke Mahasiswa
                </div>
                <div className="grid gap-2 sm:grid-cols-[12rem_1fr]">
                  <select
                    value={feedbackCourseId}
                    onChange={(e) => setFeedbackCourseId(e.target.value)}
                    className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-semibold"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                  <input
                    required
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Tulis catatan evaluasi atau arahan perbaikan..."
                    className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
                >
                  Kirim Komentar
                </button>
              </form>

              <p className="text-xs text-[var(--muted)]">
                Keterangan: angka <strong>X/Y bukti</strong> di bawah menunjukkan jumlah latihan &amp; kuis pembukti kompetensi yang telah selesai tanpa dilewati (terpisah dari langkah teori bacaan).
              </p>

              {courses.map((course) => {
                const cs = selectedStudent.courses.find((x) => x.courseId === course.id);
                const doneIds = new Set(
                  selectedStudent.stepDetails
                    .filter((d) => d.courseId === course.id && d.status === "done")
                    .map((d) => d.stepId)
                );
                const readiness = computeReadinessSummary(course.readiness, doneIds);

                return (
                  <div
                    key={course.id}
                    className="rounded-2xl border border-[var(--line)] p-4 bg-[var(--surface-2)]/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded-md text-xs font-mono font-extrabold text-white"
                          style={{ backgroundColor: course.accentColor }}
                        >
                          {course.badgeText}
                        </span>
                        <h3 className="font-extrabold text-base">{course.title}</h3>
                      </div>
                      <span className="text-xs font-bold">
                        {cs?.doneCount ?? 0}/{cs?.totalSteps ?? 0} langkah ({cs?.percent ?? 0}%)
                        {cs && cs.skippedCount > 0 ? ` · ${cs.skippedCount} dilewati` : ""}
                        {cs && cs.examAttempts > 0 ? ` · Ujian: ${cs.examBestScore}%` : ""}
                      </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {readiness.items.map((item) => (
                        <div
                          key={item.judul}
                          className="flex items-center gap-2 text-xs bg-[var(--surface)] border border-[var(--line)] rounded-lg px-3 py-2"
                        >
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              item.ready ? "text-emerald-600" : "text-[var(--line)]"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="font-semibold flex-1">{item.judul}</span>
                          <span className="font-mono text-[var(--muted)]">
                            {item.doneCount}/{item.totalSteps} bukti
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}

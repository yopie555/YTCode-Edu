"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { CourseDefinition } from "@/types/course";
import type { LecturerStudentRow } from "@/lib/progress";
import { computeReadinessSummary } from "@/lib/course-utils";

interface CourseStat {
  courseId: string;
  title: string;
  badgeText: string;
  totalSteps: number;
  avgPercent: number;
  completedStudents: number;
}

interface LecturerDashboardProps {
  courses: CourseDefinition[];
  totalStudents: number;
  classes: string[];
  courseStats: CourseStat[];
  students: LecturerStudentRow[];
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

export function LecturerDashboard({
  courses,
  totalStudents,
  classes,
  courseStats,
  students,
}: LecturerDashboardProps) {
  const [query, setQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("ALL");
  const [selectedStudent, setSelectedStudent] = useState<LecturerStudentRow | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((st) => {
      if (selectedClass !== "ALL" && st.className !== selectedClass) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.nim.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q)
      );
    });
  }, [students, query, selectedClass]);

  function openDetail(student: LecturerStudentRow) {
    setSelectedStudent(student);
    dialogRef.current?.showModal();
  }

  function closeDetail() {
    dialogRef.current?.close();
  }

  function downloadCsv() {
    const headers = [
      "NIM",
      "Nama",
      "Kelas",
      "Email",
      "Level",
      "Total XP",
      "Progres Total (%)",
      ...courses.map((c) => `${c.badgeText} (%)`),
      ...courses.map((c) => `${c.badgeText} Kesiapan`),
      "Paste Diblokir",
      "Lihat Jawaban",
      "Terakhir Aktif",
    ];
    const rows = filteredStudents.map((s) => {
      const coursePcts = courses.map((c) => {
        const found = s.courses.find((x) => x.courseId === c.id);
        return String(found?.percent ?? 0);
      });
      const courseReady = courses.map((c) => {
        const found = s.courses.find((x) => x.courseId === c.id);
        return `${found?.readinessReady ?? 0}/${found?.readinessTotal ?? 0}`;
      });
      return [
        s.nim,
        s.name,
        s.className,
        s.email,
        `Lv.${s.level.level}`,
        String(s.totalXp),
        String(s.overallPercent),
        ...coursePcts,
        ...courseReady,
        String(s.pasteBlockedTotal),
        String(s.viewedAnswerTotal),
        s.lastActiveAt ?? "-",
      ];
    });

    const csvContent = [headers, ...rows]
      .map((line) => line.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `progres-mahasiswa-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full">
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            Monitoring Progres Mahasiswa (Read-Only)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">
            Dashboard Dosen Pengampu
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            Pantau ketuntasan course, kesiapan kompetensi, dan kejujuran pengerjaan mahasiswa secara real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm hover:opacity-95 cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Unduh CSV Laporan
        </button>
      </div>

      {/* KPI Summary */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6" aria-label="Ringkasan kelas">
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
            Total Mahasiswa
          </div>
          <div className="text-3xl font-extrabold mt-1 font-mono">{totalStudents}</div>
          <div className="text-xs text-[var(--muted)] mt-1">
            Tersebar di {classes.length} kelas
          </div>
        </div>

        {courseStats.map((stat) => (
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
              {stat.completedStudents}/{totalStudents} mahasiswa tuntas 100% ({stat.totalSteps} langkah)
            </div>
          </div>
        ))}
      </section>

      {/* Filter Toolbar */}
      <search className="mt-7 bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-4 shadow-sm">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-wrap gap-3 items-end"
        >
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
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
        </form>
      </search>

      {/* Responsive Table */}
      <section className="mt-5 bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-sm overflow-hidden">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="tabel-progres-caption"
          className="table-wrapper"
        >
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
                  XP &amp; Level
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
                  Kejujuran
                </th>
                <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">
                  Aktivitas Terakhir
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
                      <div className="font-extrabold">{st.name}</div>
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
                        Lv.{st.level.level} · {st.overallPercent}% total
                      </div>
                    </td>
                    {courses.map((c) => {
                      const cs = st.courses.find((x) => x.courseId === c.id);
                      const pct = cs?.percent ?? 0;
                      return (
                        <td key={c.id} className="px-3 py-3 whitespace-nowrap">
                          <div className="font-mono font-bold text-xs">
                            {pct}%{" "}
                            <span className="text-[var(--muted)] font-normal">
                              ({cs?.doneCount ?? 0}/{cs?.totalSteps ?? 0})
                            </span>
                          </div>
                          <div className="w-20 h-1.5 rounded-full bg-[var(--surface-2)] mt-1 overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                      );
                    })}
                    <td className="px-3 py-3 whitespace-nowrap text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span
                          className={
                            st.pasteBlockedTotal > 0
                              ? "text-amber-700 dark:text-amber-300 font-bold"
                              : "text-[var(--muted)]"
                          }
                        >
                          Paste diblokir: {st.pasteBlockedTotal}x
                        </span>
                        <span className="text-[var(--muted)]">
                          Lihat jawaban: {st.viewedAnswerTotal} langkah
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
      </section>

      {/* Native <dialog> detail modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="detail-dialog-title"
        className="m-auto w-[min(94vw,48rem)] max-h-[88dvh] rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] p-0 shadow-2xl backdrop:bg-black/55"
      >
        {selectedStudent && (
          <div className="flex flex-col max-h-[88dvh]">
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
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3.5">
                  <div className="text-xs text-[var(--muted)] font-bold">Total XP</div>
                  <div className="text-xl font-extrabold font-mono mt-0.5">
                    {selectedStudent.totalXp}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3.5">
                  <div className="text-xs text-[var(--muted)] font-bold">Upaya Paste Diblokir</div>
                  <div className="text-xl font-extrabold font-mono mt-0.5 inline-flex items-center gap-1.5">
                    {selectedStudent.pasteBlockedTotal > 0 && (
                      <ShieldAlert className="w-4 h-4 text-amber-500" aria-hidden="true" />
                    )}
                    {selectedStudent.pasteBlockedTotal}x
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3.5">
                  <div className="text-xs text-[var(--muted)] font-bold">Lihat Jawaban</div>
                  <div className="text-xl font-extrabold font-mono mt-0.5">
                    {selectedStudent.viewedAnswerTotal} langkah
                  </div>
                </div>
              </div>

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
                            {item.doneCount}/{item.totalSteps}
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

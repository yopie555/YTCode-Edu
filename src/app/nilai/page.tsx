import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, Bell, CalendarClock, CheckCircle2, MessageSquare, Sparkles } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getAllowedCoursesForUser } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function NilaiPage() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "superadmin") redirect("/admin");
  if (user.role === "lecturer") redirect("/dosen");

  const progress = getStudentProgressData(user.id);
  const allowedCourses = getAllowedCoursesForUser(user);

  return (
    <>
      <Navbar user={user} totalXp={progress.totalXp} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Nilai, Riwayat &amp; Tenggat
            </h1>
            <p className="text-sm text-[var(--muted)] mt-0.5">
              Ringkasan pencapaian kursus, hasil ujian akhir, tenggat kelas, dan catatan dosen.
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--navy)] text-white px-5 py-3 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#f7df1e]" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#d1d7f5] font-semibold">Total Capaian</div>
              <div className="font-extrabold text-base">
                {progress.totalXp} XP · Tingkat {progress.level.level} ({progress.level.title})
              </div>
            </div>
          </div>
        </div>

        {/* Grade table per course */}
        <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--line)] flex items-center gap-2 font-extrabold">
            <Award className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            Rincian Nilai per Kursus
          </div>
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Nilai per kursus">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-[var(--surface-2)] text-xs uppercase text-[var(--muted)]">
                <tr>
                  <th scope="col" className="border-b border-[var(--line)] px-4 py-3 text-left">Kursus</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Langkah Tuntas</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Kompetensi Siap</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">XP Kursus</th>
                  <th scope="col" className="border-b border-[var(--line)] px-3 py-3 text-left">Skor Ujian Akhir</th>
                  <th scope="col" className="border-b border-[var(--line)] px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {allowedCourses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-[var(--muted)]">
                      Belum ada kursus yang diaktifkan untuk kelas Anda.
                    </td>
                  </tr>
                ) : (
                  allowedCourses.map((course) => {
                  const cp = progress.perCourse.find((c) => c.courseId === course.id);
                  return (
                    <tr key={course.id} className="border-b border-[var(--line)] last:border-b-0">
                      <th scope="row" className="px-4 py-3 text-left font-extrabold">
                        {course.title}
                      </th>
                      <td className="px-3 py-3 font-mono">
                        {cp?.doneCount ?? 0}/{cp?.totalSteps ?? 0} ({cp?.percent ?? 0}%)
                      </td>
                      <td className="px-3 py-3 font-mono">
                        {cp?.readinessReady ?? 0}/{cp?.readinessTotal ?? 0} siap
                      </td>
                      <td className="px-3 py-3 font-mono font-bold">
                        {cp?.xp ?? 0}/{cp?.maxXp ?? 0} XP
                      </td>
                      <td className="px-3 py-3">
                        {cp && cp.exam.attemptsUsed > 0 ? (
                          <span
                            className={`inline-flex items-center gap-1 font-bold text-xs px-2.5 py-1 rounded-full ${
                              cp.exam.passed
                                ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                                : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                            }`}
                          >
                            {cp.exam.passed && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                            {cp.exam.bestScore}% ({cp.exam.attemptsUsed}/3 coba)
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--muted)]">Belum mengikuti ujian</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/courses/${course.slug}`}
                          className="px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold hover:border-[var(--accent)]"
                        >
                          Buka Kursus
                        </Link>
                      </td>
                    </tr>
                  );
                }))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Deadlines */}
          <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-base flex items-center gap-2 mb-3">
              <CalendarClock className="w-4.5 h-4.5 text-[var(--accent)]" aria-hidden="true" />
              Tenggat Kelas
            </h2>
            {progress.deadlines.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Belum ada tenggat tugas untuk kelasmu.</p>
            ) : (
              <ul className="space-y-3">
                {progress.deadlines.map((dl) => (
                  <li key={dl.courseId} className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 text-xs">
                    <div className="font-extrabold">{dl.courseTitle}</div>
                    <div className={dl.overdue ? "text-red-700 dark:text-red-300 font-bold mt-0.5" : "text-[var(--muted)] mt-0.5"}>
                      {dl.overdue ? "Terlambat · " : "Batas: "}
                      {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(
                        new Date(dl.dueAt)
                      )}
                    </div>
                    {dl.note && <div className="text-[var(--muted)] mt-0.5">{dl.note}</div>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Announcements */}
          <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-base flex items-center gap-2 mb-3">
              <Bell className="w-4.5 h-4.5 text-[var(--accent)]" aria-hidden="true" />
              Pengumuman
            </h2>
            {progress.announcements.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Belum ada pengumuman.</p>
            ) : (
              <ul className="space-y-3">
                {progress.announcements.map((a) => (
                  <li key={a.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 text-xs">
                    <div className="font-extrabold">{a.title}</div>
                    <p className="text-[var(--muted)] mt-1">{a.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Lecturer Feedback */}
          <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
            <h2 className="font-extrabold text-base flex items-center gap-2 mb-3">
              <MessageSquare className="w-4.5 h-4.5 text-emerald-600" aria-hidden="true" />
              Komentar Dosen
            </h2>
            {progress.feedback.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Belum ada komentar atau umpan balik dari dosen.</p>
            ) : (
              <ul className="space-y-3">
                {progress.feedback.map((f) => (
                  <li key={f.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-3 text-xs">
                    <div className="font-extrabold text-[var(--accent)]">{f.courseTitle}</div>
                    <p className="mt-1">{f.comment}</p>
                    <div className="text-[var(--muted)] mt-1">— {f.lecturerName}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
      <Footer user={user} />
    </>
  );
}

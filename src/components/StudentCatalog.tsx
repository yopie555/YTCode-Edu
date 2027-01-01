"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  Code2,
  Info,
  Keyboard,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import type { CourseDefinition, UserPublic } from "@/types/course";
import { getLevelFromXp, type UnifiedCourseProgress } from "@/lib/course-utils";
import type {
  StudentAnnouncementItem,
  StudentDeadlineItem,
  StudentExamSummary,
  StudentFeedbackItem,
} from "@/lib/progress";

interface StudentCatalogProps {
  user: UserPublic | null;
  courses: CourseDefinition[];
  totalXp: number;
  perCourse: Array<UnifiedCourseProgress & { exam: StudentExamSummary }>;
  deadlines: StudentDeadlineItem[];
  announcements: StudentAnnouncementItem[];
  feedback: StudentFeedbackItem[];
}

export function StudentCatalog({
  user,
  courses,
  totalXp,
  perCourse,
  deadlines,
  announcements,
  feedback,
}: StudentCatalogProps) {
  const router = useRouter();

  useEffect(() => {
    function syncIfDirty() {
      try {
        if (sessionStorage.getItem("ytcode:progress-dirty") === "1") {
          sessionStorage.removeItem("ytcode:progress-dirty");
          router.refresh();
        }
      } catch {
        // ignore storage errors
      }
    }
    syncIfDirty();
    window.addEventListener("pageshow", syncIfDirty);
    return () => window.removeEventListener("pageshow", syncIfDirty);
  }, [router]);

  const level = getLevelFromXp(totalXp);
  const byCourse = new Map(perCourse.map((c) => [c.courseId, c]));
  const deadlineByCourse = new Map(deadlines.map((d) => [d.courseId, d]));

  const totalStepsDone = perCourse.reduce((s, c) => s + c.doneCount, 0);
  const totalStepsAll = perCourse.reduce((s, c) => s + c.totalSteps, 0);
  const overallPercent = totalStepsAll
    ? Math.round((totalStepsDone / totalStepsAll) * 100)
    : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 w-full">
      {/* Hero */}
      <section className="relative rounded-3xl bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] text-[var(--ink)] p-6 sm:p-9 shadow-md overflow-hidden border border-[var(--hero-border)]">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.95fr_auto] items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--tag-bg)] border border-[#FF7F5C]/45 text-[var(--tag-fg)] text-xs font-extrabold tracking-wide uppercase">
              <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
              Praktik Ketik Langsung · Anti Tempel Kode
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mt-4 leading-[1.15] text-[var(--ink)]">
              Kuasai Fondasi Pemrograman{" "}
              <span className="text-[var(--salmon-fg)]">Selangkah demi Selangkah.</span>
            </h1>
            <p className="text-[var(--body-ink)] mt-3 max-w-xl text-sm sm:text-base leading-relaxed">
              Baca materi singkat, ketik sintaksnya langsung di editor tanpa copy-paste, jalankan di sandbox, dan dapatkan umpan balik otomatis. Semua progresmu tercatat untuk evaluasi dosen.
            </p>
            <div className="flex flex-wrap gap-2.5 mt-5 text-xs font-bold text-[var(--ink)]">
              <span className="inline-flex items-center gap-1.5 bg-[var(--surface)] border border-[var(--line)] px-3.5 py-1.5 rounded-full shadow-xs">
                <Code2 className="w-4 h-4 text-[var(--salmon-fg)]" aria-hidden="true" />
                HTML5 · CSS3 · JavaScript (Piston)
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[var(--surface)] border border-[var(--line)] px-3.5 py-1.5 rounded-full shadow-xs">
                <Lock className="w-4 h-4 text-[var(--ink)]" aria-hidden="true" />
                Editor Blokir Paste
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[var(--surface)] border border-[var(--line)] px-3.5 py-1.5 rounded-full shadow-xs">
                <ShieldCheck className="w-4 h-4 text-[var(--gold-fg)]" aria-hidden="true" />
                Uji Output &amp; DOM Otomatis
              </span>
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 shadow-sm">
            {user ? (
              user.role === "superadmin" ? (
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">Halo, {user.name}</h2>
                  <p className="text-sm text-[var(--body-ink)] mt-1">
                    Anda masuk sebagai <strong>Superadmin</strong>. Kelola daftar dosen dan mahasiswa atau buka dashboard monitoring kelas.
                  </p>
                  <div className="grid gap-2.5 mt-4">
                    <Link
                      href="/admin"
                      className="w-full min-h-11 rounded-full bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      Buka Panel Superadmin
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/dosen"
                      className="w-full min-h-11 rounded-full border-2 border-[var(--line)] text-[var(--ink)] font-bold text-sm inline-flex items-center justify-center hover:bg-[var(--surface-2)]"
                    >
                      Dashboard Monitoring Dosen
                    </Link>
                  </div>
                </div>
              ) : user.role === "lecturer" ? (
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">Halo, {user.name}</h2>
                  <p className="text-sm text-[var(--body-ink)] mt-1">
                    Anda masuk sebagai <strong>Dosen Pengampu</strong>. Pantau capaian belajar mahasiswa per kelas dan kursus.
                  </p>
                  <Link
                    href="/dosen"
                    className="mt-4 w-full min-h-11 rounded-full bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    Buka Dashboard Monitoring Dosen
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                      Progres Mahasiswa
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--gold-pill-fg)] bg-[var(--gold-pill-bg)] px-2.5 py-0.5 rounded-full">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      Tingkat {level.level} · {level.title}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
                    {user.name}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    NIM {user.nim} · Kelas {user.className}
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-bold mb-1.5 text-[var(--ink)]">
                      <span>Ketuntasan Semua Kursus</span>
                      <span className="text-[var(--salmon-fg)]">{overallPercent}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] overflow-hidden">
                      <div
                        className="h-full bg-[#FF7F5C] rounded-full transition-all"
                        style={{ width: `${overallPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-[var(--muted)] mt-2">
                      <span>{totalStepsDone}/{totalStepsAll} langkah tuntas</span>
                      <span className="font-extrabold text-[var(--ink)]">{totalXp} Total XP</span>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div>
                <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">Mulai Praktikum</h2>
                <p className="text-sm text-[var(--body-ink)] mt-1">
                  Masuk dengan akun mahasiswa untuk menyimpan progres otomatis, atau daftar dengan kode kelas resmi dari dosen.
                </p>
                <div className="grid gap-2.5 mt-4">
                  <Link
                    href="/login"
                    className="w-full min-h-11 rounded-full bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    Masuk ke Akun
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/register"
                    className="w-full min-h-11 rounded-full border-2 border-[var(--line)] text-[var(--ink)] font-bold text-sm inline-flex items-center justify-center hover:bg-[var(--surface-2)]"
                  >
                    Daftar dengan Kode Kelas
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Yoti mascot companion visual inside dashboard hero */}
          <div className="hidden lg:flex justify-center">
            <img
              src={overallPercent === 100 ? "/assets/yoti-yes-400.webp" : "/assets/yoti-semangat-400.webp"}
              alt={
                overallPercent === 100
                  ? "Yoti merayakan ketuntasan seluruh kursus"
                  : "Yoti menyemangati mahasiswa melanjutkan praktikum"
              }
              width={160}
              height={260}
              fetchPriority="high"
              className={`w-36 h-auto drop-shadow-[0_14px_20px_rgba(22,46,90,0.18)] ${
                overallPercent === 100
                  ? "[clip-path:inset(0_16%_0_0)] translate-x-[8%]"
                  : "[clip-path:inset(0_0_0_4%)]"
              }`}
            />
          </div>
        </div>
      </section>

      {/* Announcements & Feedback for logged-in student */}
      {user?.role === "student" && (announcements.length > 0 || feedback.length > 0) && (
        <section className="mt-7 grid gap-4 lg:grid-cols-2" aria-label="Pengumuman dan umpan balik">
          {announcements.length > 0 && (
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
              <h2 className="font-extrabold text-base flex items-center gap-2 mb-3">
                <Bell className="w-4.5 h-4.5 text-[var(--accent)]" aria-hidden="true" />
                Pengumuman Kelas
              </h2>
              <div className="space-y-3">
                {announcements.slice(0, 3).map((a) => (
                  <article key={a.id} className="border-t border-[var(--line)] pt-2.5 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-sm">{a.title}</h3>
                      <span className="text-[11px] font-semibold text-[var(--muted)]">
                        {a.className ?? "Semua Kelas"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">{a.body}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {feedback.length > 0 && (
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm">
              <h2 className="font-extrabold text-base flex items-center gap-2 mb-3">
                <MessageSquare className="w-4.5 h-4.5 text-emerald-600" aria-hidden="true" />
                Umpan Balik Dosen
              </h2>
              <div className="space-y-3">
                {feedback.slice(0, 3).map((fb) => (
                  <article key={fb.id} className="border-t border-[var(--line)] pt-2.5 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[var(--accent)]">
                        {fb.courseTitle}
                      </span>
                      <span className="text-[11px] text-[var(--muted)]">{fb.lecturerName}</span>
                    </div>
                    <p className="text-xs sm:text-sm mt-1">{fb.comment}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Course list */}
      <section className="mt-9" aria-labelledby="katalog-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h2 id="katalog-heading" className="text-2xl font-extrabold tracking-tight">
              Daftar Kursus Fundamental
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Disarankan mulai berurutan dari HTML5 → CSS3 → JavaScript.
            </p>
          </div>
          <Link
            href="/bantuan"
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
          >
            <Info className="w-3.5 h-3.5" aria-hidden="true" />
            Penjelasan aturan XP, Tingkat &amp; label Siap
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const stat = byCourse.get(course.id);
            const dl = deadlineByCourse.get(course.id);
            const percent = stat?.percent ?? 0;
            const doneCount = stat?.doneCount ?? 0;
            const totalSteps = stat?.totalSteps ?? 0;
            const readyCount = stat?.readinessReady ?? 0;
            const readyTotal = stat?.readinessTotal ?? course.readiness.length;

            return (
              <article
                key={course.id}
                className="flex flex-col bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-6 shadow-sm hover:border-[var(--accent)] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-11 h-11 rounded-xl font-mono font-extrabold text-sm grid place-items-center text-white shrink-0"
                      style={{ backgroundColor: course.accentColor }}
                    >
                      {course.badgeText}
                    </span>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                        Kursus {idx + 1} · {course.estimatedMeetings}
                      </span>
                      <h3 className="text-lg font-extrabold leading-snug">{course.title}</h3>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[var(--muted)] mt-3 flex-1">{course.description}</p>

                {/* Course-specific topic chips */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {course.topics.map((topic) => (
                    <span
                      key={topic}
                      className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-[var(--muted)]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>

                {dl && (
                  <div
                    className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-2 border ${
                      dl.overdue
                        ? "bg-red-500/10 border-red-500/40 text-red-700 dark:text-red-300"
                        : "bg-amber-500/10 border-amber-500/35 text-amber-800 dark:text-amber-200"
                    }`}
                  >
                    <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {dl.overdue ? "Terlambat · " : "Tenggat: "}
                      {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(
                        new Date(dl.dueAt)
                      )}
                    </span>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-[var(--line)]">
                  {user?.role === "student" && (
                    <div className="mb-3">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>
                          {doneCount}/{totalSteps} langkah ({percent}%)
                        </span>
                        <span
                          title="Jumlah kompetensi yang semua latihan & kuis pembuktinya sudah selesai"
                          className="inline-flex items-center gap-1 font-extrabold text-[var(--gold-fg)]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          {readyCount}/{readyTotal} siap
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <Link
                    href={user ? `/courses/${course.slug}` : "/login"}
                    className="w-full min-h-11 rounded-full bg-[#162E5A] border border-[#2d4c87] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#1f3d73] transition-colors"
                  >
                    {!user
                      ? "Masuk untuk Mulai"
                      : percent === 100
                      ? "Ulangi & Ujian Akhir"
                      : doneCount > 0
                      ? "Lanjutkan Kursus"
                      : "Mulai Kursus"}
                    <ArrowRight className="w-4 h-4 text-[#FF7F5C]" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Full-width roadmap banner so the 3-column grid stays balanced with no orphan row */}
        <article className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--surface-2)] border border-dashed border-[#E9B44C]/65 rounded-2xl p-5 sm:px-6">
          <div className="flex items-center gap-4">
            <img
              src="/assets/kukuk-netral-200.webp"
              alt="Ikon maskot Kukuk bersiap untuk modul bahasa pemrograman berikutnya"
              width={48}
              height={90}
              loading="lazy"
              className="w-10 h-auto shrink-0"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--gold-fg)]">
                <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                Pengembangan Berikutnya
              </span>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-[var(--ink)] mt-0.5">
                Python, SQL &amp; Algoritma
              </h3>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
                Server sandbox Piston sudah aktif dan arsitektur evaluator siap menampung bahasa pemrograman baru pada rilis semester berikutnya.
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center shrink-0 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] text-xs font-extrabold text-[var(--ink)]">
            Segera hadir
          </span>
        </article>
      </section>
    </main>
  );
}

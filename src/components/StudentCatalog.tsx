"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Keyboard, Lock, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import type { CourseDefinition, UserPublic } from "@/types/course";
import { getLevelFromXp } from "@/lib/course-utils";

interface CourseProgressSummary {
  courseId: string;
  doneCount: number;
  skippedCount: number;
  totalSteps: number;
  percent: number;
  xp: number;
  maxXp: number;
  readinessReady: number;
  readinessTotal: number;
}

interface StudentCatalogProps {
  user: UserPublic | null;
  courses: CourseDefinition[];
  totalXp: number;
  perCourse: CourseProgressSummary[];
}

export function StudentCatalog({
  user,
  courses,
  totalXp,
  perCourse,
}: StudentCatalogProps) {
  const level = getLevelFromXp(totalXp);
  const byCourse = new Map(perCourse.map((c) => [c.courseId, c]));

  const totalStepsDone = perCourse.reduce((s, c) => s + c.doneCount, 0);
  const totalStepsAll = perCourse.reduce((s, c) => s + c.totalSteps, 0);
  const overallPercent = totalStepsAll ? Math.round((totalStepsDone / totalStepsAll) * 100) : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 w-full">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[var(--navy)] via-[#121a42] to-[#1d2760] text-[#eef1ff] p-6 sm:p-10 shadow-xl">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f7df1e] text-[#2b2604] text-xs font-extrabold tracking-wide uppercase">
              <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
              Praktik Ketik Langsung · Anti Copy-Paste
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-4 leading-[1.15]">
              Kuasai Fondasi Pemrograman{" "}
              <span className="text-[#f7df1e]">Selangkah demi Selangkah.</span>
            </h1>
            <p className="text-[#c3cbf2] mt-3 max-w-2xl text-base sm:text-lg">
              Baca materi singkat, ketik sintaksnya langsung di editor tanpa copy-paste, jalankan di sandbox, dan dapatkan umpan balik otomatis. Semua progresmu tercatat untuk evaluasi dosen.
            </p>
            <div className="flex flex-wrap gap-3 mt-5 text-xs sm:text-sm font-semibold text-[#dbe1ff]">
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full">
                <Code2 className="w-4 h-4 text-[#f7df1e]" aria-hidden="true" />
                HTML5 · CSS3 · JavaScript
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full">
                <Lock className="w-4 h-4 text-[#f7df1e]" aria-hidden="true" />
                Editor Blokir Paste
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-4 h-4 text-[#f7df1e]" aria-hidden="true" />
                Uji Output &amp; DOM Otomatis
              </span>
            </div>
          </div>

          <div className="bg-white/5 border border-[#39437a] rounded-2xl p-5 sm:p-6">
            {user ? (
              user.role === "lecturer" ? (
                <div>
                  <h2 className="text-lg font-extrabold">Halo, {user.name}</h2>
                  <p className="text-sm text-[#c3cbf2] mt-1">
                    Anda masuk sebagai <strong>Dosen Pengampu</strong>. Pantau capaian belajar mahasiswa per kelas dan course.
                  </p>
                  <Link
                    href="/dosen"
                    className="mt-4 w-full min-h-11 rounded-xl bg-[#f7df1e] text-[#2b2604] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#ffe94a]"
                  >
                    Buka Dashboard Monitoring Dosen
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#a7b0d4]">
                      Progres Mahasiswa
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f7df1e]">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      Lv.{level.level} · {level.title}
                    </span>
                  </div>
                  <div className="mt-2 text-2xl font-extrabold">{user.name}</div>
                  <div className="text-xs text-[#a7b0d4]">
                    NIM {user.nim} · Kelas {user.className}
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>Ketuntasan Semua Course</span>
                      <span className="text-[#f7df1e]">{overallPercent}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#242e61] overflow-hidden">
                      <div
                        className="h-full bg-[#f7df1e] rounded-full transition-all"
                        style={{ width: `${overallPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-[#a7b0d4] mt-2">
                      <span>{totalStepsDone}/{totalStepsAll} langkah tuntas</span>
                      <span>{totalXp} Total XP</span>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div>
                <h2 className="text-lg font-extrabold">Mulai Praktikum</h2>
                <p className="text-sm text-[#c3cbf2] mt-1">
                  Masuk dengan akun mahasiswa untuk menyimpan progres otomatis, atau masuk sebagai dosen untuk memantau kelas.
                </p>
                <div className="grid gap-2.5 mt-4">
                  <Link
                    href="/login"
                    className="w-full min-h-11 rounded-xl bg-[#f7df1e] text-[#2b2604] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#ffe94a]"
                  >
                    Masuk ke Akun
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/register"
                    className="w-full min-h-11 rounded-xl border border-[#39437a] text-white font-bold text-sm inline-flex items-center justify-center hover:bg-white/10"
                  >
                    Daftar Mahasiswa Baru
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Course list */}
      <section className="mt-10" aria-labelledby="katalog-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <div>
            <h2 id="katalog-heading" className="text-2xl font-extrabold tracking-tight">
              Daftar Course Fundamental
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Disarankan mulai berurutan dari HTML5 → CSS3 → JavaScript. Arsitektur runner siap diperluas ke Python &amp; bahasa lainnya.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const stat = byCourse.get(course.id);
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
                        Course {idx + 1} · {course.estimatedMeetings}
                      </span>
                      <h3 className="text-lg font-extrabold leading-snug">{course.title}</h3>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[var(--muted)] mt-3 flex-1">{course.description}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {course.roadmap.slice(0, 3).map((step) => (
                    <span
                      key={step}
                      className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-[var(--muted)]"
                    >
                      {step}
                    </span>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--line)]">
                  {user?.role === "student" && (
                    <div className="mb-3">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>
                          {doneCount}/{totalSteps} langkah
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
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
                    className="w-full min-h-11 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95"
                  >
                    {!user
                      ? "Masuk untuk Mulai"
                      : percent === 100
                      ? "Ulangi Materi"
                      : doneCount > 0
                      ? "Lanjutkan Course"
                      : "Mulai Course"}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}

          {/* Extensibility card */}
          <article className="flex flex-col justify-between bg-[var(--surface-2)] border border-dashed border-[var(--line)] rounded-2xl p-6 opacity-90">
            <div>
              <span className="w-11 h-11 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-[var(--muted)] grid place-items-center mb-3">
                <Terminal className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Roadmap Ekspansi Bahasa
              </span>
              <h3 className="text-lg font-extrabold mt-0.5">Python, SQL &amp; Algoritma</h3>
              <p className="text-sm text-[var(--muted)] mt-2">
                Arsitektur evaluator sudah modular. Bahasa pemrograman baru tinggal menambahkan runner &amp; definisi modul tanpa mengubah dashboard dosen maupun sistem progres.
              </p>
            </div>
            <div className="mt-5 text-xs font-bold text-[var(--muted)]">
              Siap ditambahkan pada fase berikutnya
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

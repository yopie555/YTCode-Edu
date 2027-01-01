import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { CoursePlayer } from "@/components/CoursePlayer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCourseBySlug } from "@/data/courses";
import { canUserAccessCourse } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  ensureSeeded();
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) {
    notFound();
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const progress = getStudentProgressData(user.id);

  if (!canUserAccessCourse(user, course.id)) {
    return (
      <>
        <Navbar user={user} totalXp={progress.totalXp} />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 py-16 flex-1 w-full">
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-3xl p-8 text-center shadow-sm space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <Lock className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Akses Kursus Dibatasi
            </h1>
            <p className="text-sm text-[var(--muted)] leading-relaxed">
              Kursus <strong>{course.title}</strong> saat ini tidak termasuk dalam daftar kursus aktif untuk kelas Anda
              {user.className ? ` (${user.className})` : ""}. Hubungi dosen pengampu apabila kursus ini perlu dibuka.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[var(--navy)] text-[#f7df1e] text-sm font-extrabold"
              >
                Kembali ke Katalog Kursus
              </Link>
            </div>
          </div>
        </main>
        <Footer user={user} />
      </>
    );
  }

  const courseStat = progress.perCourse.find((c) => c.courseId === course.id);

  return (
    <>
      <Navbar user={user} totalXp={progress.totalXp} />
      <CoursePlayer
        user={user}
        course={course}
        initialRecords={progress.records}
        initialDrafts={progress.drafts}
        initialTotalXp={progress.totalXp}
        initialExamPassed={courseStat?.exam.passed ?? false}
      />
      <Footer user={user} />
    </>
  );
}

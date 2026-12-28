import { notFound, redirect } from "next/navigation";
import { CoursePlayer } from "@/components/CoursePlayer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCourseBySlug } from "@/data/courses";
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

import { redirect } from "next/navigation";
import { LecturerDashboard } from "@/components/LecturerDashboard";
import { Navbar } from "@/components/Navbar";
import { COURSES } from "@/data/courses";
import { getCurrentUser } from "@/lib/auth";
import { getLecturerOverviewData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function LecturerPage() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "lecturer") {
    redirect("/");
  }

  const overview = getLecturerOverviewData();

  return (
    <>
      <Navbar user={user} />
      <LecturerDashboard
        courses={COURSES}
        totalStudents={overview.totalStudents}
        classes={overview.classes}
        courseStats={overview.courseStats}
        students={overview.students}
      />
    </>
  );
}

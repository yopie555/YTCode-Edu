import { Footer } from "@/components/Footer";
import { LandingPage } from "@/components/LandingPage";
import { Navbar } from "@/components/Navbar";
import { StudentCatalog } from "@/components/StudentCatalog";
import { COURSES } from "@/data/courses";
import { getCurrentUser } from "@/lib/auth";
import { getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  ensureSeeded();
  const user = await getCurrentUser();
  const progress = user ? getStudentProgressData(user.id) : null;

  return (
    <>
      <Navbar user={user} totalXp={progress?.totalXp ?? 0} />
      {user ? (
        <StudentCatalog
          user={user}
          courses={COURSES}
          totalXp={progress?.totalXp ?? 0}
          perCourse={progress?.perCourse ?? []}
          deadlines={progress?.deadlines ?? []}
          announcements={progress?.announcements ?? []}
          feedback={progress?.feedback ?? []}
        />
      ) : (
        <LandingPage courses={COURSES} />
      )}
      <Footer user={user} />
    </>
  );
}

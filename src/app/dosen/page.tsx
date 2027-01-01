import { redirect } from "next/navigation";
import { Footer } from "@/components/Footer";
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
  if (user.role !== "lecturer" && user.role !== "superadmin") {
    redirect("/");
  }

  const overview = getLecturerOverviewData(user);

  return (
    <>
      <Navbar user={user} />
      <LecturerDashboard courses={COURSES} initialOverview={overview} />
      <Footer user={user} />
    </>
  );
}

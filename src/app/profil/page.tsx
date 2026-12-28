import { redirect } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ProfileClient } from "@/components/ProfileClient";
import { getCurrentUser } from "@/lib/auth";
import { getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const progress = user.role === "student" ? getStudentProgressData(user.id) : null;

  return (
    <>
      <Navbar user={user} totalXp={progress?.totalXp ?? 0} />
      <ProfileClient user={user} />
      <Footer user={user} />
    </>
  );
}

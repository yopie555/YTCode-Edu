import { redirect } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SuperadminDashboard } from "@/components/SuperadminDashboard";
import { getSuperadminDirectoryData } from "@/lib/admin";
import { getCurrentUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "superadmin") {
    redirect(user.role === "lecturer" ? "/dosen" : "/");
  }

  const directory = getSuperadminDirectoryData();

  return (
    <>
      <Navbar user={user} />
      <SuperadminDashboard initialDirectory={directory} />
      <Footer user={user} />
    </>
  );
}

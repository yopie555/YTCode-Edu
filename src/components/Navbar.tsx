"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, GraduationCap, LogOut, Sparkles, Terminal, Users } from "lucide-react";
import type { UserPublic } from "@/types/course";
import { getLevelFromXp } from "@/lib/course-utils";

interface NavbarProps {
  user: UserPublic | null;
  totalXp?: number;
}

export function Navbar({ user, totalXp = 0 }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const levelInfo = getLevelFromXp(totalXp);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 bg-[var(--navy)] text-[#eef1ff] border-b border-[#27315e] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center gap-3">
        <Link
          href={user?.role === "lecturer" ? "/dosen" : "/"}
          className="flex items-center gap-2.5 font-extrabold tracking-tight text-lg text-white hover:opacity-90"
        >
          <span className="w-8 h-8 rounded-lg bg-[#f7df1e] text-[#1f1c04] grid place-items-center">
            <Terminal className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <span>
            YTCode <span className="text-[#f7df1e]">Edu</span>
          </span>
        </Link>

        <nav aria-label="Utama" className="hidden sm:flex items-center gap-1 ml-4">
          {user?.role !== "lecturer" && (
            <Link
              href="/"
              aria-current={pathname === "/" || pathname.startsWith("/courses") ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                pathname === "/" || pathname.startsWith("/courses")
                  ? "bg-[#1a2350] text-[#f7df1e]"
                  : "text-[#c3cbf2] hover:bg-[#1a2350] hover:text-white"
              }`}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Course
            </Link>
          )}
          {user?.role === "lecturer" && (
            <Link
              href="/dosen"
              aria-current={pathname.startsWith("/dosen") ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                pathname.startsWith("/dosen")
                  ? "bg-[#1a2350] text-[#f7df1e]"
                  : "text-[#c3cbf2] hover:bg-[#1a2350] hover:text-white"
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              Monitoring Dosen
            </Link>
          )}
        </nav>

        <div className="flex-1" />

        {user ? (
          <div className="flex items-center gap-2.5">
            {user.role === "student" && (
              <div
                className="inline-flex items-center gap-1.5 bg-[#1a2350] border border-[#39437a] rounded-full px-3 py-1 text-xs sm:text-sm font-bold text-white"
                aria-label={`Total ${totalXp} XP, Level ${levelInfo.level}`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#f7df1e]" aria-hidden="true" />
                <span>{totalXp} XP</span>
                <span className="hidden md:inline text-[#a7b0d4] font-semibold">
                  · Lv.{levelInfo.level} {levelInfo.title}
                </span>
              </div>
            )}

            <div className="hidden md:flex items-center gap-2 text-right pl-1">
              <div className="leading-tight">
                <div className="text-sm font-bold text-white">{user.name}</div>
                <div className="text-xs text-[#a7b0d4]">
                  {user.role === "lecturer"
                    ? "Dosen Pengampu"
                    : `${user.nim ?? ""} · ${user.className ?? ""}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#39437a] text-xs sm:text-sm font-semibold text-[#dbe1ff] hover:bg-[#1a2350] cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-lg border border-[#39437a] text-sm font-semibold text-[#dbe1ff] hover:bg-[#1a2350]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#f7df1e] text-[#2b2604] text-sm font-extrabold hover:bg-[#ffe94a]"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              Daftar Mahasiswa
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

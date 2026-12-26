"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  GraduationCap,
  HelpCircle,
  LogOut,
  Menu,
  Sparkles,
  Terminal,
  User,
  Users,
  X,
} from "lucide-react";
import type { UserPublic } from "@/types/course";
import { getLevelFromXp } from "@/lib/course-utils";

interface NavbarProps {
  user: UserPublic | null;
  totalXp?: number;
}

export function Navbar({ user, totalXp = 0 }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [liveXp, setLiveXp] = useState(totalXp);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setLiveXp(totalXp);
  }, [totalXp]);

  useEffect(() => {
    function onXpUpdate(ev: Event) {
      const custom = ev as CustomEvent<{ totalXp?: number }>;
      if (typeof custom.detail?.totalXp === "number") {
        setLiveXp(custom.detail.totalXp);
      }
    }
    window.addEventListener("ytcode:xp-update", onXpUpdate);
    return () => window.removeEventListener("ytcode:xp-update", onXpUpdate);
  }, []);

  const levelInfo = getLevelFromXp(liveXp);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems =
    user?.role === "lecturer"
      ? [
          { href: "/dosen", label: "Dashboard Dosen", icon: Users, match: (p: string) => p.startsWith("/dosen") },
          { href: "/bantuan", label: "Bantuan", icon: HelpCircle, match: (p: string) => p.startsWith("/bantuan") },
          { href: "/profil", label: "Profil", icon: User, match: (p: string) => p.startsWith("/profil") },
        ]
      : [
          {
            href: "/",
            label: "Kursus",
            icon: BookOpen,
            match: (p: string) => p === "/" || p.startsWith("/courses"),
          },
          ...(user
            ? [
                {
                  href: "/nilai",
                  label: "Nilai & Riwayat",
                  icon: Award,
                  match: (p: string) => p.startsWith("/nilai"),
                },
                {
                  href: "/profil",
                  label: "Profil",
                  icon: User,
                  match: (p: string) => p.startsWith("/profil"),
                },
              ]
            : []),
          {
            href: "/bantuan",
            label: "Bantuan",
            icon: HelpCircle,
            match: (p: string) => p.startsWith("/bantuan"),
          },
        ];

  return (
    <header className="sticky top-0 z-50 bg-[var(--navy)] text-[#eef1ff] border-b border-[#27315e] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center gap-3">
        <Link
          href={user?.role === "lecturer" ? "/dosen" : "/"}
          className="flex items-center gap-2.5 font-extrabold tracking-tight text-lg text-white hover:opacity-90 shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#f7df1e] text-[#1f1c04] grid place-items-center">
            <Terminal className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <span>
            YTCode <span className="text-[#f7df1e]">Edu</span>
          </span>
        </Link>

        <nav aria-label="Utama" className="hidden md:flex items-center gap-1 ml-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#1a2350] text-[#f7df1e]"
                    : "text-[#dbe1ff] hover:bg-[#1a2350] hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        {user ? (
          <div className="flex items-center gap-2">
            {user.role === "student" && (
              <div
                className="inline-flex items-center gap-1.5 bg-[#1a2350] border border-[#39437a] rounded-full px-3 py-1 text-xs sm:text-sm font-bold text-white"
                aria-label={`Total ${liveXp} XP, Tingkat ${levelInfo.level} ${levelInfo.title}`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#f7df1e]" aria-hidden="true" />
                <span>{liveXp} XP</span>
                <span className="hidden lg:inline text-[#d1d7f5] font-semibold">
                  · Tingkat {levelInfo.level} ({levelInfo.title})
                </span>
              </div>
            )}

            <div className="hidden lg:flex items-center gap-2 text-right pl-1">
              <div className="leading-tight">
                <div className="text-sm font-bold text-white">{user.name}</div>
                <div className="text-xs text-[#d1d7f5]">
                  {user.role === "lecturer"
                    ? "Dosen Pengampu"
                    : `${user.nim ?? ""} · ${user.className ?? ""}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#39437a] text-xs sm:text-sm font-semibold text-[#eef1ff] hover:bg-[#1a2350] cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-lg border border-[#39437a] text-sm font-semibold text-[#eef1ff] hover:bg-[#1a2350]"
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

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden p-2 rounded-lg border border-[#39437a] text-white cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[#27315e] bg-[#0a1029] px-4 py-3 space-y-1.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-[#eef1ff] hover:bg-[#1a2350]"
              >
                <Icon className="w-4 h-4 text-[#f7df1e]" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-300 hover:bg-[#1a2350] cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Keluar ({user.name})
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-lg border border-[#39437a] text-sm font-bold text-white"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-lg bg-[#f7df1e] text-[#2b2604] text-sm font-extrabold"
              >
                Daftar
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}

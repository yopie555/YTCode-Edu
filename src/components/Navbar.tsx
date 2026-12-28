"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  HelpCircle,
  LogOut,
  Menu,
  Sparkles,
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

  const publicLinks = [
    { href: "/#kursus", label: "Kursus" },
    { href: "/#fitur", label: "Fitur" },
    { href: "/#cara-kerja", label: "Cara Kerja" },
    { href: "/#untuk-dosen", label: "Untuk Dosen" },
  ];

  const authNavItems =
    user?.role === "lecturer"
      ? [
          {
            href: "/dosen",
            label: "Dashboard Dosen",
            icon: Users,
            match: (p: string) => p.startsWith("/dosen"),
          },
          {
            href: "/bantuan",
            label: "Bantuan",
            icon: HelpCircle,
            match: (p: string) => p.startsWith("/bantuan"),
          },
          {
            href: "/profil",
            label: "Profil",
            icon: User,
            match: (p: string) => p.startsWith("/profil"),
          },
        ]
      : [
          {
            href: "/",
            label: "Kursus",
            icon: BookOpen,
            match: (p: string) => p === "/" || p.startsWith("/courses"),
          },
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
          {
            href: "/bantuan",
            label: "Bantuan",
            icon: HelpCircle,
            match: (p: string) => p.startsWith("/bantuan"),
          },
        ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#0f1b35]/95 backdrop-blur border-b border-[var(--line)] text-[#162E5A] dark:text-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-16 py-2 flex items-center gap-3">
        <Link
          href={user?.role === "lecturer" ? "/dosen" : "/"}
          className="flex items-center gap-2.5 font-display font-extrabold tracking-tight text-lg text-[#162E5A] dark:text-white hover:opacity-90 shrink-0"
        >
          <img
            src="/assets/logo-yt-monogram.png"
            alt=""
            width={36}
            height={36}
            className="w-9 h-9 rounded-full bg-white p-0.5 object-contain shrink-0 ring-1 ring-[#162E5A]/15"
          />
          <span>
            YTCode <span className="text-[#C24121] dark:text-[#FF7F5C]">Edu</span>
          </span>
        </Link>

        <nav aria-label="Utama" className="hidden md:flex items-center gap-1 ml-4">
          {user
            ? authNavItems.map((item) => {
                const Icon = item.icon;
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-colors ${
                      active
                        ? "bg-[#162E5A] text-[#E9B44C]"
                        : "text-[#162E5A] dark:text-[#dbe4f7] hover:bg-[#eef2fa] dark:hover:bg-[#1a2c54]"
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })
            : publicLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-2 rounded-xl text-sm font-bold text-[#162E5A] dark:text-[#dbe4f7] hover:bg-[#FFF7EC] dark:hover:bg-[#1a2c54] hover:text-[#C24121] dark:hover:text-[#FF7F5C] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
        </nav>

        <div className="flex-1" />

        {user ? (
          <div className="flex items-center gap-2">
            {user.role === "student" && (
              <div
                className="inline-flex items-center gap-1.5 bg-[#162E5A] text-white rounded-full px-3 py-1 text-xs sm:text-sm font-bold shadow-xs"
                aria-label={`Total ${liveXp} XP, Tingkat ${levelInfo.level} ${levelInfo.title}`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E9B44C]" aria-hidden="true" />
                <span>{liveXp} XP</span>
                <span className="hidden lg:inline text-[#dbe4f7] font-semibold">
                  · Tingkat {levelInfo.level} ({levelInfo.title})
                </span>
              </div>
            )}

            <div className="hidden lg:flex items-center gap-2 text-right pl-1">
              <div className="leading-tight">
                <div className="text-sm font-bold text-[#162E5A] dark:text-white">{user.name}</div>
                <div className="text-xs text-[var(--muted)]">
                  {user.role === "lecturer"
                    ? "Dosen Pengampu"
                    : `${user.nim ?? ""} · ${user.className ?? ""}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden md:inline-flex items-center gap-1.5 min-h-10 px-3.5 py-1.5 rounded-xl border border-[var(--line)] text-xs sm:text-sm font-bold text-[#162E5A] dark:text-white hover:bg-[#eef2fa] dark:hover:bg-[#1a2c54] cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2.5">
            <Link
              href="/login"
              className="min-h-10 px-4 py-2 rounded-xl border border-[#162E5A]/25 dark:border-white/25 text-sm font-bold text-[#162E5A] dark:text-white hover:bg-[#eef2fa] dark:hover:bg-[#1a2c54] inline-flex items-center"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="min-h-10 px-4 py-2 rounded-xl bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] text-sm font-extrabold shadow-sm inline-flex items-center transition-colors"
            >
              Daftar
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden min-w-11 min-h-11 grid place-items-center rounded-xl border border-[var(--line)] text-[#162E5A] dark:text-white cursor-pointer"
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
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[var(--line)] bg-white dark:bg-[#0f1b35] px-4 py-3 space-y-1.5"
        >
          {user
            ? authNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-[#162E5A] dark:text-white hover:bg-[#eef2fa] dark:hover:bg-[#1a2c54]"
                  >
                    <Icon className="w-4 h-4 text-[#C24121] dark:text-[#FF7F5C]" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })
            : publicLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-bold text-[#162E5A] dark:text-white hover:bg-[#FFF7EC] dark:hover:bg-[#1a2c54]"
                >
                  {item.label}
                </Link>
              ))}

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Keluar ({user.name})
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl border border-[#162E5A]/30 dark:border-white/30 text-sm font-bold text-[#162E5A] dark:text-white"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl bg-[#FF7F5C] text-[#162E5A] text-sm font-extrabold"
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

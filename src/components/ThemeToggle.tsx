"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== "color-scheme") return;
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (!meta) return;
      meta.setAttribute(
        "content",
        e.newValue === "light" || e.newValue === "dark" ? e.newValue : "light dark"
      );
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function handleToggle() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) return;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const currentContent = meta.getAttribute("content");
    const currentlyDark =
      currentContent === "dark" || (currentContent !== "light" && systemDark);
    const target = currentlyDark ? "light" : "dark";
    const systemScheme = systemDark ? "dark" : "light";

    try {
      if (target !== systemScheme) {
        localStorage.setItem("color-scheme", target);
        meta.setAttribute("content", target);
      } else {
        localStorage.removeItem("color-scheme");
        meta.setAttribute("content", "light dark");
      }
    } catch {
      meta.setAttribute("content", target);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="min-w-10 min-h-10 px-2.5 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--nav-hover)] inline-flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
      title="Ganti tema terang / gelap"
    >
      <span className="theme-when-light items-center gap-1.5">
        <Moon className="w-4 h-4 text-[var(--ink)]" aria-hidden="true" />
        <span className="sr-only">Aktifkan mode gelap</span>
      </span>
      <span className="theme-when-dark items-center gap-1.5">
        <Sun className="w-4 h-4 text-[#E9B44C]" aria-hidden="true" />
        <span className="sr-only">Aktifkan mode terang</span>
      </span>
    </button>
  );
}

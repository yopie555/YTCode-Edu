"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [website, setWebsite] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, website }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: "student" | "lecturer" | "superadmin" };
      };
      if (!res.ok) {
        setError(data.error ?? "Gagal masuk.");
        return;
      }
      if (data.user?.role === "superadmin") {
        router.push("/admin");
      } else if (data.user?.role === "lecturer") {
        router.push("/dosen");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col justify-center items-center px-4 py-10 bg-[var(--bg)]">
      <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-lg p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-full bg-white p-0.5 ring-1 ring-[#162E5A]/20 grid place-items-center shrink-0"
              aria-label="Kembali ke beranda"
            >
              <img
                src="/assets/logo-yt-monogram.png"
                alt=""
                width={36}
                height={36}
                className="w-9 h-9 object-contain"
              />
            </Link>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight">Masuk ke YTCode Edu</h1>
              <p className="text-xs text-[var(--muted)]">
                Platform praktikum pemrograman fundamental mahasiswa &amp; dosen
              </p>
            </div>
          </div>
          <img
            src="/assets/yoti-semangat-200.webp"
            alt="Yoti menyemangati mahasiswa untuk masuk dan melanjutkan latihan"
            width={56}
            height={91}
            className="w-12 h-auto shrink-0 [clip-path:inset(0_0_0_4%)]"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={submitLogin} className="space-y-4">
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="website">Situs web</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-bold">
              Email Kampus
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@kampus.ac.id"
              className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-bold">
                Kata Sandi
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                onClick={() => setShowPassword((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> Sembunyikan
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Tampilkan
                  </>
                )}
              </button>
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
            />
            <div className="text-right">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Lupa kata sandi?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-12 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-base inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="w-4.5 h-4.5" aria-hidden="true" />
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Mahasiswa baru?{" "}
          <Link href="/register" className="font-bold text-[var(--accent)] hover:underline">
            Daftar akun dengan kode kelas
          </Link>
        </p>
      </div>
    </div>
  );
}

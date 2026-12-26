"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, Terminal } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: "student" | "lecturer" };
      };
      if (!res.ok) {
        setError(data.error ?? "Login gagal.");
        return;
      }
      if (data.user?.role === "lecturer") {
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

  function fillDemo(role: "student" | "lecturer") {
    setError("");
    if (role === "lecturer") {
      setEmail("dosen@ytcode.ac.id");
      setPassword("dosen123");
    } else {
      setEmail("sari@student.ac.id");
      setPassword("mahasiswa123");
    }
  }

  return (
    <div className="min-h-dvh flex flex-col justify-center items-center px-4 py-10 bg-[var(--bg)]">
      <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-lg p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="w-9 h-9 rounded-xl bg-[var(--navy)] text-[#f7df1e] grid place-items-center">
            <Terminal className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">Masuk ke YTCode Edu</h1>
            <p className="text-xs text-[var(--muted)]">
              Platform praktikum programming fundamental mahasiswa &amp; dosen
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-600 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={submitLogin} className="space-y-4">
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
              placeholder="nama@student.ac.id"
              className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-bold">
                Password
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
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

        <div className="mt-5 pt-5 border-t border-[var(--line)]">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-2.5">
            Akun Demo Cepat
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("student")}
              className="px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] text-xs font-bold hover:border-[var(--accent)] cursor-pointer"
            >
              Isi Demo Mahasiswa
            </button>
            <button
              type="button"
              onClick={() => fillDemo("lecturer")}
              className="px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] text-xs font-bold hover:border-[var(--accent)] cursor-pointer"
            >
              Isi Demo Dosen
            </button>
          </div>
          <p className="text-xs text-[var(--muted)] mt-2">
            Mahasiswa: <code>sari@student.ac.id</code> / <code>mahasiswa123</code>
            <br />
            Dosen: <code>dosen@ytcode.ac.id</code> / <code>dosen123</code>
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Mahasiswa baru?{" "}
          <Link href="/register" className="font-bold text-[var(--accent)] hover:underline">
            Daftar akun di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

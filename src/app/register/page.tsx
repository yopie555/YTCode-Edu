"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, GraduationCap, Terminal } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nim, setNim] = useState("");
  const [className, setClassName] = useState("RPL-1A");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, nim, className, email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal mendaftar.");
        return;
      }
      router.push("/");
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
        <div className="flex items-center gap-2.5 mb-6">
          <span className="w-9 h-9 rounded-xl bg-[var(--navy)] text-[#f7df1e] grid place-items-center">
            <Terminal className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">Daftar Akun Mahasiswa</h1>
            <p className="text-xs text-[var(--muted)]">
              Progres belajar dan sertifikat kesiapan akan tersimpan ke NIM kamu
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="full-name" className="text-sm font-bold">
              Nama Lengkap
            </label>
            <input
              id="full-name"
              name="full-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Dewi Anggraini"
              className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="nim" className="text-sm font-bold">
                NIM
              </label>
              <input
                id="nim"
                name="nim"
                type="text"
                inputMode="numeric"
                spellCheck={false}
                required
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="2401010"
                className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="class-name" className="text-sm font-bold">
                Kelas
              </label>
              <input
                id="class-name"
                name="className"
                type="text"
                spellCheck={false}
                required
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="RPL-1A"
                className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-bold">
              Email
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
              placeholder="dewi@student.ac.id"
              className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="new-password" className="text-sm font-bold">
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
              id="new-password"
              name="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={6}
              aria-describedby="pwd-hint"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
            />
            <span id="pwd-hint" className="text-xs text-[var(--muted)]">
              Minimal 6 karakter.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-12 rounded-xl bg-[#f7df1e] text-[#2b2604] font-extrabold text-base inline-flex items-center justify-center gap-2 hover:bg-[#ffe94a] disabled:opacity-60 cursor-pointer"
          >
            <GraduationCap className="w-4.5 h-4.5" aria-hidden="true" />
            {loading ? "Mendaftarkan..." : "Buat Akun Mahasiswa"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-bold text-[var(--accent)] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

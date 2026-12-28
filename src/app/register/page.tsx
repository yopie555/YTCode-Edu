"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, GraduationCap } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nim, setNim] = useState("");
  const [classCode, setClassCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [website, setWebsite] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pendingMsg, setPendingMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setPendingMsg("");

    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          nim,
          classCode,
          email,
          password,
          confirmPassword,
          website,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        pendingApproval?: boolean;
        message?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Gagal mendaftar.");
        return;
      }
      if (data.pendingApproval) {
        setPendingMsg(
          data.message ??
            "Pendaftaran berhasil! Akun Anda menunggu persetujuan dosen pengampu sebelum dapat masuk."
        );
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
              <h1 className="font-display text-xl font-extrabold tracking-tight">Daftar Akun Mahasiswa</h1>
              <p className="text-xs text-[var(--muted)]">
                Gunakan kode kelas resmi yang dibagikan dosen pengampu
              </p>
            </div>
          </div>
          <img
            src="/assets/yoti-halo-200.webp"
            alt="Yoti menyambut mahasiswa baru"
            width={56}
            height={91}
            className="w-12 h-auto shrink-0"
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

        {pendingMsg ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-600/40 bg-emerald-500/10 p-5 text-sm space-y-3"
          >
            <div className="flex items-center gap-2 font-extrabold text-emerald-700 dark:text-emerald-300 text-base">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              Pendaftaran Tercatat
            </div>
            <p className="text-[var(--ink)]">{pendingMsg}</p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center w-full min-h-11 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm"
            >
              Ke Halaman Masuk
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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
                <label htmlFor="class-code" className="text-sm font-bold">
                  Kode Kelas
                </label>
                <input
                  id="class-code"
                  name="class-code"
                  type="text"
                  spellCheck={false}
                  autoCapitalize="characters"
                  required
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                  placeholder="KODE-KELAS"
                  aria-describedby="class-code-hint"
                  className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base font-mono uppercase"
                />
              </div>
            </div>
            <p id="class-code-hint" className="text-xs text-[var(--muted)] -mt-2">
              Kode kelas diperoleh dari dosen pengampu mata kuliah.
            </p>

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
                placeholder="dewi@student.ac.id"
                className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="new-password" className="text-sm font-bold">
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
                id="new-password"
                name="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                aria-describedby="pwd-hint"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
              />
              <span id="pwd-hint" className="text-xs text-[var(--muted)]">
                Minimal 8 karakter.
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="confirm-password" className="text-sm font-bold">
                Konfirmasi Kata Sandi
              </label>
              <input
                id="confirm-password"
                name="confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
              />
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
        )}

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

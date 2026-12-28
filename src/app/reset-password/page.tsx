"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [doneMsg, setDoneMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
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
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal mengatur ulang kata sandi.");
        return;
      }
      setDoneMsg(data.message ?? "Kata sandi berhasil diperbarui.");
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-2xl shadow-lg p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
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
          <h1 className="font-display text-xl font-extrabold tracking-tight">Buat Kata Sandi Baru</h1>
          <p className="text-xs text-[var(--muted)]">Minimal 8 karakter dengan konfirmasi</p>
        </div>
      </div>

      {!token && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300"
        >
          Token atur ulang kata sandi tidak ditemukan di URL.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {doneMsg ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-600/40 bg-emerald-500/10 p-5 text-sm space-y-3"
        >
          <div className="flex items-center gap-2 font-extrabold text-emerald-700 dark:text-emerald-300 text-base">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            Berhasil!
          </div>
          <p>{doneMsg}</p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center w-full min-h-11 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm"
          >
            Masuk Sekarang
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="new-pwd" className="text-sm font-bold">
                Kata Sandi Baru
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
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
              id="new-pwd"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-base"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm-pwd" className="text-sm font-bold">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="confirm-pwd"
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
            disabled={loading || !token}
            className="w-full min-h-12 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-dvh flex flex-col justify-center items-center px-4 py-10 bg-[var(--bg)]">
      <Suspense fallback={<div className="text-sm text-[var(--muted)]">Memuat...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}

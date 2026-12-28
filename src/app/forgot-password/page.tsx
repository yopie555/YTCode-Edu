"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal memproses permintaan.");
        return;
      }
      setStatusMsg(data.message ?? "Permintaan diterima.");
    } catch {
      setError("Terjadi gangguan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col justify-center items-center px-4 py-10 bg-[var(--bg)]">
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
            <h1 className="font-display text-xl font-extrabold tracking-tight">Lupa Kata Sandi</h1>
            <p className="text-xs text-[var(--muted)]">
              Masukkan email kampus untuk mengatur ulang kata sandi Anda
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {statusMsg ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-600/40 bg-emerald-500/10 p-4 text-sm space-y-3"
          >
            <p className="font-semibold">{statusMsg}</p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center w-full min-h-11 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm"
            >
              Kembali ke Halaman Masuk
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reset-email" className="text-sm font-bold">
                Email Terdaftar
              </label>
              <input
                id="reset-email"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              {loading ? "Mengirim..." : "Kirim Tautan Atur Ulang"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent)] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke halaman masuk
          </Link>
        </div>
      </div>
    </div>
  );
}

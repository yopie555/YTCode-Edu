"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, User } from "lucide-react";
import type { UserPublic } from "@/types/course";

export function ProfileClient({ user }: { user: UserPublic }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword) {
      if (newPassword.length < 8) {
        setError("Kata sandi baru minimal 8 karakter.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("Konfirmasi kata sandi baru tidak cocok.");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
          confirmPassword: confirmPassword || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui profil.");
        return;
      }
      setSuccess(data.message ?? "Profil berhasil diperbarui.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-11 h-11 rounded-xl bg-[var(--navy)] text-[#f7df1e] grid place-items-center">
            <User className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Profil &amp; Pengaturan Akun</h1>
            <p className="text-xs text-[var(--muted)]">
              {user.email} ·{" "}
              {user.role === "lecturer"
                ? "Dosen Pengampu"
                : `NIM ${user.nim ?? "-"} · Kelas ${user.className ?? "-"}`}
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

        {success && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-600/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="profile-name" className="text-sm font-bold">
              Nama Tampilan
            </label>
            <input
              id="profile-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base"
            />
          </div>

          <div className="border-t border-[var(--line)] pt-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                Ganti Kata Sandi (Opsional)
              </h2>
              <button
                type="button"
                aria-pressed={showPwd}
                onClick={() => setShowPwd((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] cursor-pointer"
              >
                {showPwd ? (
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

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cur-pwd" className="text-sm font-bold">
                Kata Sandi Saat Ini
              </label>
              <input
                id="cur-pwd"
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="new-pwd" className="text-sm font-bold">
                  Kata Sandi Baru (min. 8 karakter)
                </label>
                <input
                  id="new-pwd"
                  type={showPwd ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="conf-pwd" className="text-sm font-bold">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  id="conf-pwd"
                  type={showPwd ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="min-h-12 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-12 px-6 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </form>
      </div>
    </main>
  );
}

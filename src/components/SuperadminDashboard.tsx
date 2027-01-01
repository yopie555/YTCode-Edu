"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import type { SuperadminDirectoryData } from "@/lib/admin";

interface SuperadminDashboardProps {
  initialDirectory: SuperadminDirectoryData;
}

function generateReadablePassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let out = "Yt#";
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  active: {
    label: "Aktif",
    className: "bg-emerald-500/15 text-emerald-800 border-emerald-500/35",
  },
  pending: {
    label: "Menunggu",
    className: "bg-amber-500/15 text-amber-800 border-amber-500/35",
  },
  rejected: {
    label: "Ditolak",
    className: "bg-red-500/15 text-red-700 border-red-500/35",
  },
  removed: {
    label: "Nonaktif",
    className: "bg-slate-500/15 text-slate-700 border-slate-500/30",
  },
};

export function SuperadminDashboard({ initialDirectory }: SuperadminDashboardProps) {
  const [directory, setDirectory] = useState<SuperadminDirectoryData>(initialDirectory);
  const [activeTab, setActiveTab] = useState<"lecturers" | "students">("lecturers");
  const [searchQuery, setSearchQuery] = useState("");
  const [studentClassFilter, setStudentClassFilter] = useState("ALL");
  const [studentStatusFilter, setStudentStatusFilter] = useState("ALL");

  // Lecturer creation form
  const [lectName, setLectName] = useState("");
  const [lectEmail, setLectEmail] = useState("");
  const [lectPassword, setLectPassword] = useState("");
  const [showLectPwd, setShowLectPwd] = useState(false);

  // Student creation form
  const [studName, setStudName] = useState("");
  const [studNim, setStudNim] = useState("");
  const [studEmail, setStudEmail] = useState("");
  const [studClassId, setStudClassId] = useState(initialDirectory.classes[0]?.id ?? "");
  const [studPassword, setStudPassword] = useState("");
  const [showStudPwd, setShowStudPwd] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [resetBanner, setResetBanner] = useState<{ name: string; url: string } | null>(null);

  const filteredLecturers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return directory.lecturers.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q)
    );
  }, [directory.lecturers, searchQuery]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return directory.students.filter((s) => {
      if (studentClassFilter !== "ALL" && s.classId !== studentClassFilter) return false;
      if (studentStatusFilter !== "ALL" && s.status !== studentStatusFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q)
      );
    });
  }, [directory.students, searchQuery, studentClassFilter, studentStatusFilter]);

  async function refreshDirectory() {
    setBusy(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/users");
      const data = (await res.json()) as SuperadminDirectoryData & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal memuat direktori pengguna.");
        return;
      }
      setDirectory(data);
    } catch {
      setErrorMsg("Gagal terhubung ke server.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateLecturer(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_lecturer",
          name: lectName,
          email: lectEmail,
          password: lectPassword,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        directory?: SuperadminDirectoryData;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal menambahkan akun dosen.");
        return;
      }
      if (data.directory) setDirectory(data.directory);
      setStatusMsg(
        `Akun dosen ${lectName.trim()} (${lectEmail.trim().toLowerCase()}) berhasil ditambahkan dan langsung aktif.`
      );
      setLectName("");
      setLectEmail("");
      setLectPassword("");
    } catch {
      setErrorMsg("Terjadi gangguan jaringan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateStudent(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_student",
          name: studName,
          nim: studNim,
          email: studEmail,
          classId: studClassId,
          password: studPassword,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        directory?: SuperadminDirectoryData;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal menambahkan akun mahasiswa.");
        return;
      }
      if (data.directory) setDirectory(data.directory);
      setStatusMsg(
        `Akun mahasiswa ${studName.trim()} (NIM ${studNim.trim()}) berhasil ditambahkan dan langsung aktif.`
      );
      setStudName("");
      setStudNim("");
      setStudEmail("");
      setStudPassword("");
    } catch {
      setErrorMsg("Terjadi gangguan jaringan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSetStatus(userId: string, nextStatus: "active" | "removed", label: string) {
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set_status",
          userId,
          status: nextStatus,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        directory?: SuperadminDirectoryData;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal mengubah status akun.");
        return;
      }
      if (data.directory) setDirectory(data.directory);
      setStatusMsg(
        `Status ${label} diperbarui menjadi ${nextStatus === "active" ? "Aktif" : "Nonaktif"}.`
      );
    } catch {
      setErrorMsg("Terjadi gangguan jaringan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResetLink(userId: string) {
    setBusy(true);
    setErrorMsg("");
    setResetBanner(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_reset_link", userId }),
      });
      const data = (await res.json()) as {
        error?: string;
        resetUrl?: string;
        targetName?: string;
      };
      if (!res.ok || !data.resetUrl) {
        setErrorMsg(data.error ?? "Gagal membuat tautan atur ulang sandi.");
        return;
      }
      setResetBanner({ name: data.targetName ?? "Pengguna", url: data.resetUrl });
    } catch {
      setErrorMsg("Terjadi gangguan jaringan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResetProgress(userId: string, name: string) {
    if (!window.confirm(`Reset seluruh progres belajar, draf kode, dan riwayat ujian milik ${name}?`)) {
      return;
    }
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_progress", userId }),
      });
      const data = (await res.json()) as {
        error?: string;
        directory?: SuperadminDirectoryData;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal mereset progres mahasiswa.");
        return;
      }
      if (data.directory) setDirectory(data.directory);
      setStatusMsg(`Progres belajar ${name} berhasil direset ke 0 XP.`);
    } catch {
      setErrorMsg("Terjadi gangguan jaringan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--salmon-fg)] bg-[var(--tag-bg)] px-3 py-1 rounded-full">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            Panel Superadmin YTCode Edu
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-2 text-[var(--ink)]">
            Direktori &amp; Penambahan Dosen dan Mahasiswa
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            Kelola akun pengajar dan peserta didik di seluruh kelas pada satu tempat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dosen"
            className="min-h-10 px-4 py-2 rounded-full bg-[#162E5A] border border-[#2d4c87] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 hover:bg-[#1f3d73]"
          >
            <Users className="w-4 h-4 text-[#E9B44C]" aria-hidden="true" />
            Dashboard Monitoring Dosen
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={refreshDirectory}
            className="min-h-10 px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${busy ? "animate-spin" : ""}`} aria-hidden="true" />
            Muat Ulang
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Ringkasan akun">
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 shadow-xs">
          <div className="text-xs font-bold text-[var(--muted)]">Total Dosen</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--ink)]">
            {directory.stats.totalLecturers}
          </div>
          <div className="text-xs text-[var(--muted)] mt-0.5">
            {directory.stats.activeLecturers} aktif mengajar
          </div>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 shadow-xs">
          <div className="text-xs font-bold text-[var(--muted)]">Mahasiswa Aktif</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--ink)]">
            {directory.stats.activeStudents}
          </div>
          <div className="text-xs text-[var(--muted)] mt-0.5">
            dari {directory.stats.totalStudents} terdaftar
          </div>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 shadow-xs">
          <div className="text-xs font-bold text-[var(--muted)]">Menunggu Persetujuan</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--salmon-fg)]">
            {directory.stats.pendingStudents}
          </div>
          <div className="text-xs text-[var(--muted)] mt-0.5">pendaftar baru</div>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 shadow-xs">
          <div className="text-xs font-bold text-[var(--muted)]">Kelas Aktif</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--gold-fg)]">
            {directory.stats.totalClasses}
          </div>
          <div className="text-xs text-[var(--muted)] mt-0.5">terhubung ke dosen</div>
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-600/40 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-800 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {resetBanner && (
        <div
          role="status"
          className="rounded-2xl border border-[#E9B44C] bg-[var(--gold-pill-bg)] px-4 py-3 text-sm space-y-2"
        >
          <div className="font-extrabold text-[var(--ink)]">
            Tautan Reset Kata Sandi untuk {resetBanner.name} (berlaku 1 jam):
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <code className="text-xs bg-[var(--surface)] border border-[var(--line)] px-2.5 py-1.5 rounded-lg break-all flex-1">
              {resetBanner.url}
            </code>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(resetBanner.url);
                setStatusMsg(`Tautan reset untuk ${resetBanner.name} disalin ke clipboard.`);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#162E5A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Salin
            </button>
          </div>
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori pengguna">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "lecturers"}
            onClick={() => setActiveTab("lecturers")}
            className={`min-h-10 px-5 py-2 rounded-full text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "lecturers"
                ? "bg-[#162E5A] text-white shadow-xs"
                : "bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-2)]"
            }`}
          >
            <Users className="w-4 h-4 text-[#FF7F5C]" aria-hidden="true" />
            Daftar &amp; Tambah Dosen ({directory.lecturers.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "students"}
            onClick={() => setActiveTab("students")}
            className={`min-h-10 px-5 py-2 rounded-full text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "students"
                ? "bg-[#162E5A] text-white shadow-xs"
                : "bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-2)]"
            }`}
          >
            <GraduationCap className="w-4 h-4 text-[#E9B44C]" aria-hidden="true" />
            Daftar &amp; Tambah Mahasiswa ({directory.students.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === "lecturers" ? "Cari nama atau email dosen..." : "Cari nama, NIM, email, kelas..."
            }
            aria-label="Cari pengguna"
            className="w-full min-h-10 rounded-full border border-[var(--line)] bg-[var(--surface)] pl-9 pr-4 py-1.5 text-sm text-[var(--ink)]"
          />
        </div>
      </div>

      {activeTab === "lecturers" ? (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr] items-start">
          {/* Add Lecturer Form */}
          <section className="rounded-3xl bg-[var(--surface)] border border-[var(--line)] p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[var(--salmon-fg)]" aria-hidden="true" />
              Tambah Akun Dosen
            </h2>
            <p className="text-xs text-[var(--muted)] mt-1">
              Dosen baru dapat langsung masuk ke portal `/dosen` dan membuat kode kelas sendiri.
            </p>

            <form onSubmit={handleCreateLecturer} className="mt-5 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="lect-name" className="text-xs font-extrabold text-[var(--ink)]">
                  Nama Lengkap &amp; Gelar
                </label>
                <input
                  id="lect-name"
                  type="text"
                  required
                  value={lectName}
                  onChange={(e) => setLectName(e.target.value)}
                  placeholder="Contoh: Dr. Rina Kartika, M.Kom."
                  className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-sm text-[var(--ink)]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="lect-email" className="text-xs font-extrabold text-[var(--ink)]">
                  Email Dosen
                </label>
                <input
                  id="lect-email"
                  type="email"
                  required
                  spellCheck={false}
                  value={lectEmail}
                  onChange={(e) => setLectEmail(e.target.value)}
                  placeholder="nama@uvers.ac.id"
                  className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-sm text-[var(--ink)]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="lect-pwd" className="text-xs font-extrabold text-[var(--ink)]">
                    Kata Sandi Awal
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLectPassword(generateReadablePassword());
                      setShowLectPwd(true);
                    }}
                    className="text-xs font-extrabold text-[var(--salmon-fg)] hover:underline cursor-pointer"
                  >
                    Acak Sandi
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="lect-pwd"
                    type={showLectPwd ? "text" : "password"}
                    required
                    minLength={8}
                    value={lectPassword}
                    onChange={(e) => setLectPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 pr-10 text-sm text-[var(--ink)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLectPwd((v) => !v)}
                    aria-label={showLectPwd ? "Sembunyikan sandi" : "Tampilkan sandi"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] cursor-pointer"
                  >
                    {showLectPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-11 rounded-full bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer transition-colors"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                Simpan Akun Dosen
              </button>
            </form>
          </section>

          {/* Lecturer List Table */}
          <section className="rounded-3xl bg-[var(--surface)] border border-[var(--line)] p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-[var(--ink)] mb-4">
              Daftar Dosen ({filteredLecturers.length})
            </h2>
            <div className="table-wrapper">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--line)] text-xs font-extrabold text-[var(--muted)] uppercase">
                    <th className="py-2.5 pr-4">Nama &amp; Email</th>
                    <th className="py-2.5 px-3">Kelas</th>
                    <th className="py-2.5 px-3">Mhs Aktif</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLecturers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-[var(--muted)]">
                        Tidak ada dosen yang cocok dengan pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredLecturers.map((l) => {
                      const badge = STATUS_BADGE[l.status] ?? STATUS_BADGE.active;
                      return (
                        <tr key={l.id} className="border-b border-[var(--line)] last:border-b-0">
                          <td className="py-3 pr-4">
                            <div className="font-extrabold text-[var(--ink)]">{l.name}</div>
                            <div className="text-xs text-[var(--muted)]">{l.email}</div>
                          </td>
                          <td className="py-3 px-3 font-bold">{l.classCount}</td>
                          <td className="py-3 px-3 font-bold">{l.studentCount}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full border text-xs font-bold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3 pl-3">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleResetLink(l.id)}
                                title="Buat tautan atur ulang sandi"
                                className="px-2.5 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold hover:bg-[var(--surface-2)] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                                Reset
                              </button>
                              {l.status === "active" ? (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleSetStatus(l.id, "removed", l.name)}
                                  className="px-2.5 py-1.5 rounded-lg border border-red-500/35 text-xs font-bold text-red-700 hover:bg-red-500/10 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                                  Nonaktifkan
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleSetStatus(l.id, "active", l.name)}
                                  className="px-2.5 py-1.5 rounded-lg border border-emerald-600/35 text-xs font-bold text-emerald-700 hover:bg-emerald-500/10 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  Aktifkan
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr] items-start">
          {/* Add Student Form */}
          <section className="rounded-3xl bg-[var(--surface)] border border-[var(--line)] p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[var(--salmon-fg)]" aria-hidden="true" />
              Tambah Akun Mahasiswa
            </h2>
            <p className="text-xs text-[var(--muted)] mt-1">
              Mahasiswa yang ditambahkan superadmin langsung berstatus aktif tanpa antrean persetujuan.
            </p>

            <form onSubmit={handleCreateStudent} className="mt-5 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="stud-name" className="text-xs font-extrabold text-[var(--ink)]">
                  Nama Lengkap Mahasiswa
                </label>
                <input
                  id="stud-name"
                  type="text"
                  required
                  value={studName}
                  onChange={(e) => setStudName(e.target.value)}
                  placeholder="Contoh: Dewi Anggraini"
                  className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-sm text-[var(--ink)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="stud-nim" className="text-xs font-extrabold text-[var(--ink)]">
                    NIM
                  </label>
                  <input
                    id="stud-nim"
                    type="text"
                    required
                    minLength={4}
                    value={studNim}
                    onChange={(e) => setStudNim(e.target.value)}
                    placeholder="2401010"
                    className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-sm font-mono text-[var(--ink)]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="stud-class" className="text-xs font-extrabold text-[var(--ink)]">
                    Kelas
                  </label>
                  <select
                    id="stud-class"
                    value={studClassId}
                    onChange={(e) => setStudClassId(e.target.value)}
                    className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--ink)]"
                  >
                    <option value="">Tanpa Kelas</option>
                    {directory.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.lecturerName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="stud-email" className="text-xs font-extrabold text-[var(--ink)]">
                  Email Mahasiswa
                </label>
                <input
                  id="stud-email"
                  type="email"
                  required
                  spellCheck={false}
                  value={studEmail}
                  onChange={(e) => setStudEmail(e.target.value)}
                  placeholder="dewi@student.uvers.ac.id"
                  className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-sm text-[var(--ink)]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="stud-pwd" className="text-xs font-extrabold text-[var(--ink)]">
                    Kata Sandi Awal
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStudPassword(generateReadablePassword());
                      setShowStudPwd(true);
                    }}
                    className="text-xs font-extrabold text-[var(--salmon-fg)] hover:underline cursor-pointer"
                  >
                    Acak Sandi
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="stud-pwd"
                    type={showStudPwd ? "text" : "password"}
                    required
                    minLength={8}
                    value={studPassword}
                    onChange={(e) => setStudPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 pr-10 text-sm text-[var(--ink)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowStudPwd((v) => !v)}
                    aria-label={showStudPwd ? "Sembunyikan sandi" : "Tampilkan sandi"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] cursor-pointer"
                  >
                    {showStudPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-11 rounded-full bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer transition-colors"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                Simpan Akun Mahasiswa
              </button>
            </form>
          </section>

          {/* Student List Table */}
          <section className="rounded-3xl bg-[var(--surface)] border border-[var(--line)] p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
                Daftar Mahasiswa ({filteredStudents.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter kelas mahasiswa"
                  value={studentClassFilter}
                  onChange={(e) => setStudentClassFilter(e.target.value)}
                  className="min-h-9 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1 text-xs font-bold text-[var(--ink)]"
                >
                  <option value="ALL">Semua Kelas</option>
                  {directory.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter status mahasiswa"
                  value={studentStatusFilter}
                  onChange={(e) => setStudentStatusFilter(e.target.value)}
                  className="min-h-9 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1 text-xs font-bold text-[var(--ink)]"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="pending">Menunggu</option>
                  <option value="rejected">Ditolak</option>
                  <option value="removed">Nonaktif</option>
                </select>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--line)] text-xs font-extrabold text-[var(--muted)] uppercase">
                    <th className="py-2.5 pr-4">Mahasiswa</th>
                    <th className="py-2.5 px-3">NIM &amp; Kelas</th>
                    <th className="py-2.5 px-3">XP / Langkah</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-[var(--muted)]">
                        Tidak ada mahasiswa yang cocok dengan filter.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s) => {
                      const badge = STATUS_BADGE[s.status] ?? STATUS_BADGE.active;
                      return (
                        <tr key={s.id} className="border-b border-[var(--line)] last:border-b-0">
                          <td className="py-3 pr-4">
                            <div className="font-extrabold text-[var(--ink)]">{s.name}</div>
                            <div className="text-xs text-[var(--muted)]">{s.email}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-mono text-xs font-bold">{s.nim}</div>
                            <div className="text-xs text-[var(--muted)]">{s.className}</div>
                          </td>
                          <td className="py-3 px-3 text-xs font-bold">
                            {s.totalXp} XP · {s.doneSteps} langkah
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full border text-xs font-bold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3 pl-3">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleResetLink(s.id)}
                                title="Buat tautan atur ulang sandi"
                                className="px-2.5 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold hover:bg-[var(--surface-2)] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                                Reset Sandi
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleResetProgress(s.id, s.name)}
                                title="Hapus seluruh progres, draf, dan riwayat ujian mahasiswa"
                                className="px-2.5 py-1.5 rounded-lg border border-amber-500/40 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                Reset Progres
                              </button>
                              {s.status === "active" ? (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleSetStatus(s.id, "removed", s.name)}
                                  className="px-2.5 py-1.5 rounded-lg border border-red-500/35 text-xs font-bold text-red-700 hover:bg-red-500/10 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                                  Nonaktifkan
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleSetStatus(s.id, "active", s.name)}
                                  className="px-2.5 py-1.5 rounded-lg border border-emerald-600/35 text-xs font-bold text-emerald-700 hover:bg-emerald-500/10 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  {s.status === "pending" ? "Setujui" : "Aktifkan"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

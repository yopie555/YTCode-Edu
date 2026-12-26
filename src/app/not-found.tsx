import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="min-h-dvh flex flex-col justify-center items-center px-4 py-12 bg-[var(--bg)] text-center">
      <div className="max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-8 shadow-lg">
        <span className="w-12 h-12 rounded-2xl bg-[var(--navy)] text-[#f7df1e] grid place-items-center mx-auto mb-4">
          <FileQuestion className="w-6 h-6" aria-hidden="true" />
        </span>
        <div className="font-mono font-extrabold text-sm text-[var(--accent)]">404</div>
        <h1 className="text-2xl font-extrabold tracking-tight mt-1">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-[var(--muted)] mt-2">
          Maaf, halaman yang Anda cari tidak tersedia atau alamat URL telah berubah.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-2 w-full min-h-11 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}

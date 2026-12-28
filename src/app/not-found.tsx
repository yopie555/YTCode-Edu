import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="min-h-dvh flex flex-col justify-center items-center px-4 py-12 bg-[var(--bg)] text-center">
      <div className="max-w-md w-full bg-[var(--surface)] border border-[var(--line)] rounded-3xl p-8 shadow-lg">
        <div className="flex justify-center mb-3">
          <img
            src="/assets/kukuk-pusing-400.webp"
            srcSet="/assets/kukuk-pusing-200.webp 200w, /assets/kukuk-pusing-400.webp 400w"
            sizes="140px"
            alt="Kukuk tampak pusing karena halaman tidak ditemukan"
            width={150}
            height={194}
            className="w-36 h-auto drop-shadow-sm"
          />
        </div>
        <div className="font-mono font-extrabold text-sm text-[#C24121] dark:text-[#FF7F5C]">
          404 · Halaman Tersesat
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight mt-1 text-[#162E5A] dark:text-white">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-[var(--muted)] mt-2">
          Maaf, halaman yang Anda cari tidak tersedia atau alamat URL telah berubah.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-2 w-full min-h-11 rounded-2xl bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}

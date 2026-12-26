import Link from "next/link";
import { Terminal } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[var(--navy)] text-[#f7df1e] grid place-items-center shrink-0">
            <Terminal className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <div className="font-extrabold text-[var(--ink)]">
              YTCode Edu — Program Studi Rekayasa Perangkat Lunak
            </div>
            <div>
              Kontak akademik:{" "}
              <a
                href="mailto:akademik@ytcode.my.id"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                akademik@ytcode.my.id
              </a>
            </div>
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-4 font-semibold">
          <Link href="/bantuan" className="hover:text-[var(--accent)]">
            Bantuan &amp; FAQ
          </Link>
          <Link href="/ketentuan-privasi" className="hover:text-[var(--accent)]">
            Ketentuan &amp; Privasi
          </Link>
        </nav>
      </div>
    </footer>
  );
}

import Link from "next/link";
import type { UserPublic } from "@/types/course";

interface FooterProps {
  user?: UserPublic | null;
}

export function Footer({ user = null }: FooterProps) {
  return (
    <footer className="mt-auto bg-[#162E5A] text-[#eef3ff]">
      <div className="songket-divider" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] items-start">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/assets/logo-yt-monogram.png"
                alt=""
                width={40}
                height={40}
                loading="lazy"
                className="w-10 h-10 rounded-full bg-white p-1 object-contain shrink-0"
              />
              <div>
                <div className="font-display text-lg font-extrabold text-white tracking-tight">
                  YTCode <span className="text-[#FF7F5C]">Edu</span>
                </div>
                <div className="text-xs text-[#d7e2ff]">
                  Platform Belajar Pemrograman Dasar Mahasiswa
                </div>
              </div>
            </div>

            <p className="mt-3 text-sm text-[#dbe5ff] max-w-md leading-relaxed">
              Belajar Pemrograman langkah demi langkah dengan editor anti copy-paste, uji otomatis, dan pemantauan kelas untuk dosen.
            </p>

            <div className="mt-3 text-xs text-[#c7d6fa]">
              Kontak akademik:{" "}
              <a
                href="mailto:yopytribuana@uvers.ac.id"
                className="font-bold text-[#E9B44C] hover:underline"
              >
                yopytribuana@uvers.ac.id
              </a>
            </div>
          </div>

          <div className="md:justify-self-end space-y-4">
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
              <Link href="/bantuan" className="text-[#eef3ff] hover:text-[#E9B44C] transition-colors">
                Bantuan
              </Link>
              <Link
                href="/ketentuan-privasi"
                className="text-[#eef3ff] hover:text-[#E9B44C] transition-colors"
              >
                Privasi
              </Link>
              {user ? (
                <>
                  {user.role === "superadmin" ? (
                    <>
                      <Link href="/admin" className="text-[#eef3ff] hover:text-[#E9B44C] transition-colors">
                        Panel Superadmin
                      </Link>
                      <Link href="/dosen" className="text-[#eef3ff] hover:text-[#E9B44C] transition-colors">
                        Dashboard Dosen
                      </Link>
                    </>
                  ) : user.role === "lecturer" ? (
                    <Link href="/dosen" className="text-[#eef3ff] hover:text-[#E9B44C] transition-colors">
                      Dashboard Dosen
                    </Link>
                  ) : (
                    <Link href="/nilai" className="text-[#eef3ff] hover:text-[#E9B44C] transition-colors">
                      Nilai &amp; Riwayat
                    </Link>
                  )}
                  <Link href="/profil" className="text-[#E9B44C] hover:underline">
                    Profil
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-[#eef3ff] hover:text-[#E9B44C] transition-colors">
                    Masuk
                  </Link>
                  <Link href="/register" className="text-[#FF7F5C] hover:underline">
                    Daftar
                  </Link>
                </>
              )}
            </nav>

            <p className="text-xs text-[#c7d6fa]">
              Dibuat di Batam, Kepulauan Riau · Universitas Universal
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

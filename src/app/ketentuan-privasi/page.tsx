import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";
import { getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function KetentuanPrivasiPage() {
  ensureSeeded();
  const user = await getCurrentUser();
  const progress = user?.role === "student" ? getStudentProgressData(user.id) : null;

  return (
    <>
      <Navbar user={user} totalXp={progress?.totalXp ?? 0} />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Ketentuan Penggunaan &amp; Kebijakan Privasi
        </h1>
        <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-6 shadow-sm space-y-3 text-sm">
          <h2 className="font-extrabold text-base">1. Data Akademik yang Disimpan</h2>
          <p className="text-[var(--muted)]">
            YTCode Edu menyimpan nama, NIM, kelas, email kampus, draf kode latihan, nilai ujian akhir,
            serta indikator integritas pengerjaan (upaya tempel/paste yang diblokir, pembukaan referensi jawaban, dan langkah yang dilewati) untuk kepentingan evaluasi pembelajaran oleh dosen pengampu.
          </p>
          <h2 className="font-extrabold text-base pt-2">2. Integritas Pengerjaan</h2>
          <p className="text-[var(--muted)]">
            Mahasiswa diwajibkan mengerjakan latihan dan ujian secara mandiri tanpa menggunakan skrip otomasi maupun melewati mekanisme blokir tempel pada editor.
          </p>
          <h2 className="font-extrabold text-base pt-2">3. Keamanan Akun</h2>
          <p className="text-[var(--muted)]">
            Kata sandi disimpan menggunakan hash kriptografis ber-salt (<code>scrypt</code>) dan sesi autentikasi dilindungi cookie <code>HttpOnly</code>.
          </p>
        </section>
      </main>
      <Footer user={user} />
    </>
  );
}

import { HelpCircle } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";
import { EXAM_DURATION_MINUTES, EXAM_MAX_ATTEMPTS, EXAM_PASS_PERCENT, EXAM_PASS_XP } from "@/lib/course-utils";
import { getStudentProgressData } from "@/lib/progress";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

const FAQS = [
  {
    q: "Bagaimana cara kerja sistem XP dan Tingkat?",
    a: `Materi teori bernilai 0 XP agar XP mencerminkan latihan nyata. Latihan kode bernilai 30 XP (15 XP bila membuka Lihat Jawaban setelah 2x percobaan gagal), Kuis bernilai 20 XP, dan Ujian Akhir bernilai ${EXAM_PASS_XP} XP saat lulus (minimal ${EXAM_PASS_PERCENT}%, batas waktu ${EXAM_DURATION_MINUTES} menit, maks ${EXAM_MAX_ATTEMPTS}x percobaan). Tingkat naik setiap kelipatan 180 XP.`,
  },
  {
    q: "Apa arti label 'Siap' pada Cek Kesiapan Kompetensi?",
    a: "Setiap item kesiapan memetakan sekumpulan latihan dan kuis pembukti. Label 'Siap' otomatis aktif jika semua langkah pembukti tersebut selesai tanpa dilewati.",
  },
  {
    q: "Mengapa fitur Copy-Paste dimatikan di editor kode?",
    a: "Tujuan praktikum fundamental adalah melatih ingatan sintaks dan ketelitian membaca pesan error. Karena itu editor memblokir paste, seret-lepas, serta menyalin dari contoh jawaban.",
  },
  {
    q: "Mengapa pelajaran berikutnya terkunci?",
    a: "Materi disusun berurutan. Anda perlu menyelesaikan semua langkah pada pelajaran saat ini (tidak cukup sekadar dilewati) agar pelajaran berikutnya dan Ujian Akhir terbuka.",
  },
  {
    q: "Bagaimana jika lupa kata sandi atau akun belum disetujui?",
    a: "Gunakan menu Lupa Kata Sandi pada halaman masuk, atau hubungi dosen pengampu untuk dibuatkan tautan atur ulang kata sandi maupun persetujuan pendaftaran kelas.",
  },
];

export default async function BantuanPage() {
  ensureSeeded();
  const user = await getCurrentUser();
  const progress = user?.role === "student" ? getStudentProgressData(user.id) : null;

  return (
    <>
      <Navbar user={user} totalXp={progress?.totalXp ?? 0} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#162E5A] text-[#E9B44C] grid place-items-center shrink-0">
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Bantuan &amp; FAQ</h1>
              <p className="text-sm text-[var(--muted)]">
                Panduan aturan praktikum, penilaian, dan penggunaan platform YTCode Edu.
              </p>
            </div>
          </div>
          <img
            src="/assets/kukuk-netral-200.webp"
            alt="Maskot Kukuk di halaman bantuan"
            width={44}
            height={83}
            className="hidden sm:block w-11 h-auto shrink-0"
          />
        </div>

        <div className="space-y-4">
          {FAQS.map((item) => (
            <section
              key={item.q}
              className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 shadow-sm"
            >
              <h2 className="font-extrabold text-base">{item.q}</h2>
              <p className="text-sm text-[var(--muted)] mt-1.5">{item.a}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer user={user} />
    </>
  );
}

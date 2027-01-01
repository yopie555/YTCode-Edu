import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bug,
  CalendarClock,
  Code2,
  Database,
  FileCode2,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  Lightbulb,
  Palette,
  Quote,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import { flattenCourseSteps } from "@/lib/course-utils";
import type { CourseDefinition } from "@/types/course";

interface LandingPageProps {
  courses: CourseDefinition[];
}

function AwanLaratBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 420"
      className="pointer-events-none absolute -right-8 -top-4 w-[112%] max-w-none text-[var(--ink)]/[0.08]"
      fill="none"
    >
      <path
        d="M52 285c38-55 118-52 148-4 28-46 95-45 124 2 30-56 112-58 148-4 28-30 82-22 104 16"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M95 155c32-44 96-42 124-2 26-38 86-38 114 2 24-40 88-40 116-2"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="145" cy="96" r="24" stroke="#E9B44C" strokeOpacity="0.45" strokeWidth="2.5" />
      <path
        d="M412 88c18-16 46-12 58 8 10 18 2 40-18 46-16 5-32-5-34-21"
        stroke="#FF7F5C"
        strokeOpacity="0.4"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const FEATURES = [
  {
    icon: BookOpen,
    title: "Materi Pendek Satu Topik",
    desc: "Penjelasan ringkas dalam bahasa Indonesia yang langsung ke inti konsep, tanpa paragraf bertele-tele.",
    tone: "bg-[var(--tag-bg)] text-[var(--tag-fg)]",
  },
  {
    icon: Terminal,
    title: "Editor Langsung di Browser",
    desc: "Tulis HTML, CSS, dan JavaScript langsung di editor interaktif berpelindung anti copy-paste.",
    tone: "bg-[var(--surface-2)] text-[var(--ink)]",
  },
  {
    icon: ShieldCheck,
    title: "Pemeriksaan Otomatis",
    desc: "Output konsol, struktur DOM, style CSS, dan unit test JavaScript di Piston langsung dicek otomatis.",
    tone: "bg-[var(--gold-pill-bg)] text-[var(--gold-pill-fg)]",
  },
  {
    icon: Lightbulb,
    title: "Petunjuk Saat Belum Benar",
    desc: "Belum tepat bukan berarti buntu — baca petunjuk bertahap sebelum membuka kunci jawaban.",
    tone: "bg-[var(--tag-bg)] text-[var(--tag-fg)]",
  },
  {
    icon: Sparkles,
    title: "XP dan Naik Level",
    desc: "Kumpulkan XP di setiap latihan serta kuis, pantau level belajarmu, lalu taklukkan ujian akhir.",
    tone: "bg-[var(--gold-pill-bg)] text-[var(--gold-pill-fg)]",
  },
  {
    icon: Users,
    title: "Progres Terpantau Dosen",
    desc: "Capaian langkah, percobaan, dan skor ujian langsung terhubung ke dashboard dosen pengampu.",
    tone: "bg-[var(--surface-2)] text-[var(--ink)]",
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Daftar dengan Kode Kelas",
    desc: "Masukkan nama, NIM, dan kode kelas resmi dari dosen pengampu agar progresmu masuk ke kelas yang tepat.",
  },
  {
    step: "2",
    title: "Kerjakan Langkah demi Langkah",
    desc: "Ketik sintaks langsung tanpa copy-paste, uji kode secara otomatis, dan ikuti pelajaran secara berurutan.",
  },
  {
    step: "3",
    title: "Kumpulkan XP & Lulus Ujian Akhir",
    desc: "Selesaikan seluruh topik hingga 100%, kumpulkan XP, dan kerjakan ujian akhir 20 soal berbatas waktu.",
  },
];

const COURSE_META: Record<
  string,
  {
    icon: typeof FileCode2;
    levelBadge: string;
    barWidth: string;
    accentHex: string;
    softBg: string;
  }
> = {
  "html-dasar": {
    icon: FileCode2,
    levelBadge: "Pemula · Mulai di sini",
    barWidth: "100%",
    accentHex: "#FF7F5C",
    softBg: "bg-[var(--tag-bg)] text-[var(--tag-fg)]",
  },
  "css-dasar": {
    icon: Palette,
    levelBadge: "Pemula · Tata Letak",
    barWidth: "78%",
    accentHex: "#3E6BBF",
    softBg: "bg-[var(--surface-2)] text-[var(--ink)]",
  },
  "javascript-pemula": {
    icon: Code2,
    levelBadge: "Dasar → Menengah",
    barWidth: "62%",
    accentHex: "#E9B44C",
    softBg: "bg-[var(--gold-pill-bg)] text-[var(--gold-pill-fg)]",
  },
  "algoritma-python": {
    icon: Terminal,
    levelBadge: "Semester 1 · Python",
    barWidth: "55%",
    accentHex: "#2563EB",
    softBg: "bg-[var(--surface-2)] text-[var(--ink)]",
  },
  "basis-data-sql": {
    icon: Database,
    levelBadge: "SQL & Perancangan",
    barWidth: "60%",
    accentHex: "#0D9488",
    softBg: "bg-teal-500/15 text-teal-800 dark:text-teal-300",
  },
  "pbo-java": {
    icon: Layers,
    levelBadge: "OOP · Java 15",
    barWidth: "68%",
    accentHex: "#EA580C",
    softBg: "bg-orange-500/15 text-orange-800 dark:text-orange-300",
  },
};

const TESTIMONIALS = [
  {
    quote:
      "Karena tombol tempel dikunci, mahasiswa terpaksa mengetik tag dan kurung kurawal sendiri. Di kelas langsung terasa siapa yang sudah paham alur dan siapa yang masih tertukar sintaks.",
    name: "Dosen Pengampu Pemrograman Web",
    role: "Prodi Rekayasa Perangkat Lunak · Universitas Universal Batam",
  },
  {
    quote:
      "Awalnya sering lupa titik koma dan ketukar let dengan const. Setelah beberapa kali dibantu petunjuk dan ketik ulang, akhirnya lancar sampai lulus ujian akhir JavaScript.",
    name: "Mahasiswa Semester 2",
    role: "Kelas Pilot RPL-1A · Universitas Universal Batam",
  },
  {
    quote:
      "Analitik per langkah memudahkan dosen melihat di soal mana banyak mahasiswa mentok, jadi pembahasan di pertemuan tatap muka berikutnya jauh lebih tepat sasaran.",
    name: "Koordinator Praktikum",
    role: "Program Studi Rekayasa Perangkat Lunak · Batam",
  },
];

export function LandingPage({ courses }: LandingPageProps) {
  const totalCourses = courses.length;
  const totalSteps = courses.reduce((acc, c) => acc + flattenCourseSteps(c).length, 0);

  return (
    <main id="main-content" className="flex-1 w-full overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
      {/* Songket accent strip directly beneath sticky navbar */}
      <div className="songket-divider" aria-hidden="true" />

      {/* Section 2: Warm Hero (Light: Cream->Peach | Dark: Brand Navy Gradient) */}
      <section className="relative bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div className="relative z-10">
            <h1
              className="font-display font-extrabold tracking-tight text-[var(--ink)] leading-[1.09] text-balance"
              style={{ fontSize: "clamp(2.2rem, 1.4rem + 3.2vw, 3.6rem)" }}
            >
              Ngoding dari Nol,
              <br />
              <span className="text-[var(--salmon-fg)]">Dibimbing Sampai Bisa</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--body-ink)] max-w-xl leading-relaxed text-pretty">
              Belajar <strong>HTML</strong>, <strong>CSS</strong>, <strong>JavaScript</strong>,{" "}
              <strong>Algoritma Python</strong>, <strong>Basis Data SQL</strong>, hingga{" "}
              <strong>PBO Java</strong> langkah demi langkah dalam bahasa Indonesia. Baca materi
              singkat, langsung praktik di browser tanpa copy-paste, dan dapatkan pemeriksaan
              otomatis — tanpa takut salah.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="min-h-12 px-7 py-3 rounded-full bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm sm:text-base shadow-md inline-flex items-center gap-2 transition-colors"
              >
                Mulai Belajar
                <ArrowRight className="w-4.5 h-4.5" aria-hidden="true" />
              </Link>
              <a
                href="#kursus"
                className="min-h-12 px-7 py-3 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-2)] text-[var(--ink)] font-extrabold text-sm sm:text-base inline-flex items-center gap-2 transition-colors"
              >
                Lihat Kursus
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-bold text-[var(--ink)]">
              <span className="inline-flex items-center gap-2 bg-[var(--surface)] border border-[var(--line)] px-4 py-2 rounded-full shadow-xs">
                <GraduationCap className="w-4 h-4 text-[var(--salmon-fg)]" aria-hidden="true" />
                Universitas Universal Batam
              </span>
              <span className="inline-flex items-center gap-2 bg-[var(--surface)] border border-[var(--line)] px-4 py-2 rounded-full shadow-xs">
                <Sparkles className="w-4 h-4 text-[var(--gold-fg)]" aria-hidden="true" />
                XP &amp; Naik Level
              </span>
              <span className="inline-flex items-center gap-2 bg-[var(--surface)] border border-[var(--line)] px-4 py-2 rounded-full shadow-xs">
                <Award className="w-4 h-4 text-[var(--salmon-fg)]" aria-hidden="true" />
                Ditemani Yoti &amp; Kukuk
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md flex justify-center items-center py-2">
            <AwanLaratBackdrop />

            <div
              aria-hidden="true"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[var(--surface)] text-[var(--ink)] px-3.5 py-2 shadow-md border border-[var(--line)] absolute top-6 left-2 z-10"
            >
              <span className="font-mono text-xs font-extrabold text-[var(--salmon-fg)]">&lt;/&gt;</span>
              <span className="text-xs font-extrabold">Ketik Langsung</span>
            </div>

            <div
              aria-hidden="true"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#162E5A] border border-[#2d4c87] text-white px-3.5 py-2 shadow-md absolute bottom-8 right-2 z-10"
            >
              <Sparkles className="w-4 h-4 text-[#E9B44C]" />
              <span className="text-xs font-extrabold">+30 XP · Naik Level</span>
            </div>

            <img
              src="/assets/yoti-halo.webp"
              srcSet="/assets/yoti-halo-200.webp 200w, /assets/yoti-halo-400.webp 400w, /assets/yoti-halo-800.webp 800w"
              sizes="(max-width: 768px) 250px, 340px"
              alt="Yoti, maskot YTCode Edu berbaju teluk belanga navy dengan tanjak dan samping songket emas, melambaikan tangan menyapa mahasiswa"
              width={453}
              height={736}
              fetchPriority="high"
              className="relative z-0 w-60 sm:w-76 h-auto drop-shadow-[0_18px_24px_rgba(15,33,66,0.28)]"
            />
          </div>
        </div>
      </section>

      {/* Section 3: Navy Trust Strip */}
      <section aria-label="Statistik penggunaan platform" className="bg-[#162E5A] text-white py-7 border-y border-[#2d4c87]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#FF7F5C] text-[#162E5A] grid place-items-center shrink-0">
              <GraduationCap className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E9B44C]">
                Teruji di Kelas Nyata
              </p>
              <p className="font-display text-lg sm:text-xl font-extrabold text-white">
                Dipakai di kelas Universitas Universal Batam
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-8 text-center">
            <div>
              <dd className="font-display text-2xl sm:text-3xl font-extrabold text-[#E9B44C]">
                {totalCourses}
              </dd>
              <dt className="text-xs sm:text-sm font-semibold text-[#dbe5ff]">Kursus</dt>
            </div>
            <div>
              <dd className="font-display text-2xl sm:text-3xl font-extrabold text-[#E9B44C]">
                {totalSteps}+
              </dd>
              <dt className="text-xs sm:text-sm font-semibold text-[#dbe5ff]">Langkah Latihan</dt>
            </div>
            <div>
              <dd className="font-display text-2xl sm:text-3xl font-extrabold text-[#E9B44C]">
                20
              </dd>
              <dt className="text-xs sm:text-sm font-semibold text-[#dbe5ff]">Soal Ujian Akhir</dt>
            </div>
            <div>
              <dd className="font-display text-2xl sm:text-3xl font-extrabold text-[#E9B44C]">
                100%
              </dd>
              <dt className="text-xs sm:text-sm font-semibold text-[#dbe5ff]">Terpantau Dosen</dt>
            </div>
          </dl>
        </div>
      </section>

      {/* Section 4: Kenapa YTCode Edu */}
      <section id="fitur" className="py-14 sm:py-20 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[var(--salmon-fg)]">
              Kenapa YTCode Edu?
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[var(--ink)] tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.4rem)" }}
            >
              Dirancang Supaya Mahasiswa Benar-Benar Paham, Bukan Sekadar Copy-Paste
            </h2>
            <p className="mt-3 text-base text-[var(--body-ink)] leading-relaxed">
              Materi pendek, praktik langsung di editor anti tempel, dan umpan balik otomatis yang jelas di setiap langkah.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.title}
                  className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-7 shadow-sm"
                >
                  <span className={`w-12 h-12 rounded-2xl grid place-items-center ${feat.tone}`}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[var(--ink)]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--body-ink)] leading-relaxed">{feat.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Course Cards */}
      <section id="kursus" className="py-14 sm:py-20 bg-[var(--surface)] border-y border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[var(--salmon-fg)]">
              Kursus yang Tersedia
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[var(--ink)] tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.4rem)" }}
            >
              Enam Jalur Pemrograman &amp; Basis Data dari Nol Hingga OOP
            </h2>
            <p className="mt-2 text-base text-[var(--body-ink)]">
              Mulai dari fondasi web (HTML5, CSS3, JavaScript) hingga Algoritma Python, Basis Data SQL, dan PBO Java di sandbox Piston.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {courses.map((course, index) => {
              const meta = COURSE_META[course.id] ?? {
                icon: Layers,
                levelBadge: course.levelLabel,
                barWidth: "70%",
                accentHex: "#FF7F5C",
                softBg: "bg-[var(--tag-bg)] text-[var(--tag-fg)]",
              };
              const Icon = meta.icon;
              const stepsCount = flattenCourseSteps(course).length;

              return (
                <article
                  key={course.id}
                  className="flex flex-col rounded-[22px] bg-[var(--card-alt)] border border-[var(--line-warm)] p-7 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`w-12 h-12 rounded-2xl grid place-items-center shrink-0 ${meta.softBg}`}>
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--tag-bg)] text-[var(--tag-fg)] text-xs font-extrabold">
                      {meta.levelBadge}
                    </span>
                  </div>

                  <div className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    Kursus {index + 1} · {course.estimatedMeetings}
                  </div>
                  <h3 className="mt-1 font-display text-xl font-extrabold text-[var(--ink)]">
                    {course.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--body-ink)] flex-1 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {course.topics.map((topic) => (
                      <span
                        key={topic}
                        className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[var(--line-warm)]">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[var(--ink)] mb-2">
                      <span>{course.lessons.length} Pelajaran</span>
                      <span>{stepsCount} Langkah + Ujian Akhir</span>
                    </div>
                    <div
                      className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: meta.barWidth, backgroundColor: meta.accentHex }}
                      />
                    </div>

                    <Link
                      href="/register"
                      className="mt-5 w-full min-h-11 rounded-full bg-[#162E5A] border border-[#2d4c87] hover:bg-[#1f3d73] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      Pelajari {course.badgeText}
                      <ArrowRight className="w-4 h-4 text-[#FF7F5C]" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Cara Kerja */}
      <section id="cara-kerja" className="py-14 sm:py-20 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[var(--salmon-fg)]">
              Cara Kerja
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[var(--ink)] tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.4rem)" }}
            >
              Tiga Langkah Praktikum dari Awal Semester Sampai Lulus
            </h2>

            <ol className="mt-8 space-y-4">
              {HOW_IT_WORKS.map((item) => (
                <li
                  key={item.step}
                  className="flex items-start gap-4 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 shadow-sm"
                >
                  <span className="w-11 h-11 rounded-full bg-[#FF7F5C] text-[#162E5A] font-display font-extrabold text-lg grid place-items-center shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[var(--ink)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--body-ink)] leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="mx-auto w-full max-w-sm lg:max-w-md flex flex-col items-center">
            <img
              src="/assets/yoti-berpikir.webp"
              srcSet="/assets/yoti-berpikir-200.webp 200w, /assets/yoti-berpikir-400.webp 400w, /assets/yoti-berpikir-800.webp 800w"
              sizes="(max-width: 768px) 220px, 300px"
              alt="Yoti sedang berpikir sambil memegang laptop bertanda kurung sudut kode"
              width={420}
              height={724}
              loading="lazy"
              className="w-56 sm:w-72 h-auto [clip-path:inset(0_4%_0_4%)] drop-shadow-[0_14px_20px_rgba(15,33,66,0.22)]"
            />
            <p className="mt-3 rounded-2xl bg-[var(--surface)] border border-[var(--line)] px-5 py-3 text-center text-sm font-bold text-[var(--ink)] shadow-sm max-w-sm">
              &ldquo;Salah ketik itu biasa — baca petunjuknya, perbaiki kodenya, dan ulangi sampai lulus!&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Section 7: Untuk Dosen */}
      <section id="untuk-dosen" className="py-14 sm:py-20 bg-[var(--surface)] border-y border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] items-center">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[var(--salmon-fg)]">
              Untuk Dosen Pengampu
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[var(--ink)] tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.4rem)" }}
            >
              Pantau Kelas, Nilai, dan Titik Sulit Mahasiswa dalam Satu Dashboard
            </h2>
            <p className="mt-3 text-base text-[var(--body-ink)] leading-relaxed">
              Setiap kelas dilengkapi kode pendaftaran terkendali dan persetujuan dosen. Setelah kelas berjalan, Anda bisa langsung membaca progres riil seluruh mahasiswa.
            </p>

            <ul className="mt-6 space-y-3.5 text-sm font-semibold text-[var(--ink)]">
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-[var(--tag-bg)] grid place-items-center shrink-0 text-[var(--tag-fg)]">
                  <Users className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Pantau progres per mahasiswa &amp; penanda mahasiswa berisiko tertinggal.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-[var(--surface-2)] grid place-items-center shrink-0 text-[var(--ink)]">
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Buku nilai (gradebook) per kursus dan ekspor CSV siap olah untuk penilaian kampus.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-[var(--gold-pill-bg)] grid place-items-center shrink-0 text-[var(--gold-pill-fg)]">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Analitik per langkah: lihat soal mana yang paling banyak percobaan &amp; butuh petunjuk.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-[var(--tag-bg)] grid place-items-center shrink-0 text-[var(--tag-fg)]">
                  <Bell className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Pengumuman kelas, tenggat tugas per kursus, dan catatan umpan balik dosen.</span>
              </li>
            </ul>

            <div className="mt-7">
              <Link
                href="/login"
                className="min-h-11 px-6 py-2.5 rounded-full bg-[#162E5A] border border-[#2d4c87] hover:bg-[#1f3d73] text-white font-extrabold text-sm inline-flex items-center gap-2 transition-colors"
              >
                Masuk ke Portal Dosen
                <ArrowRight className="w-4 h-4 text-[#E9B44C]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div
            aria-label="Pratinjau antarmuka dashboard dosen"
            className="rounded-[26px] bg-[var(--card-alt)] border border-[var(--line-warm)] shadow-lg overflow-hidden"
          >
            <div className="bg-[#162E5A] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#2d4c87]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF7F5C]" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E9B44C]" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="ml-1 text-xs font-extrabold tracking-wide text-[#dbe5ff]">
                  Dashboard Dosen · Kelas RPL-1A
                </span>
              </div>
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#E9B44C]">
                Ekspor Gradebook CSV
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 shadow-xs">
                  <div className="text-[11px] font-bold text-[var(--muted)]">Mahasiswa Aktif</div>
                  <div className="mt-1 font-display text-xl font-extrabold text-[var(--ink)]">32</div>
                </div>
                <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 shadow-xs">
                  <div className="text-[11px] font-bold text-[var(--muted)]">Rata-rata Tuntas</div>
                  <div className="mt-1 font-display text-xl font-extrabold text-[var(--gold-fg)]">84%</div>
                </div>
                <div className="rounded-2xl bg-[var(--tag-bg)] border border-[#FF7F5C]/40 p-3.5">
                  <div className="text-[11px] font-bold text-[var(--tag-fg)]">Perlu Perhatian</div>
                  <div className="mt-1 font-display text-xl font-extrabold text-[var(--tag-fg)]">3 Mhs</div>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between text-xs font-extrabold border-b border-[var(--line)] pb-2 text-[var(--ink)]">
                  <span>Ringkasan Buku Nilai</span>
                  <span className="text-[var(--muted)]">HTML · CSS · JS · Ujian</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <div className="font-extrabold text-[var(--ink)]">Sari Dewi</div>
                    <div className="text-[var(--muted)]">20250101 · 540 XP</div>
                  </div>
                  <div className="flex items-center gap-2 font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--ink)]">100%</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--gold-pill-bg)] text-[var(--gold-pill-fg)]">
                      Ujian 90
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs border-t border-[var(--line)] pt-2.5">
                  <div>
                    <div className="font-extrabold text-[var(--ink)]">Budi Pratama</div>
                    <div className="text-[var(--muted)]">20250104 · 360 XP</div>
                  </div>
                  <div className="flex items-center gap-2 font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--tag-bg)] text-[var(--tag-fg)]">72%</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--ink)]">
                      Siap Ujian
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 shadow-xs">
                  <div className="font-extrabold text-[var(--gold-fg)] flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Langkah Paling Menantang
                  </div>
                  <div className="mt-1 font-semibold text-[var(--ink)]">
                    JS · Spread &amp; Immutability (rata-rata 3,2x uji)
                  </div>
                </div>
                <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 shadow-xs">
                  <div className="font-extrabold text-[var(--salmon-fg)] flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                    Tenggat &amp; Pengumuman
                  </div>
                  <div className="mt-1 font-semibold text-[var(--ink)]">
                    Ujian Akhir JS ditutup Minggu, 23:59 WIB
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Meet the Mascots — Yoti & Kukuk */}
      <section className="py-14 sm:py-20 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[var(--salmon-fg)]">
              Kenalan dengan Maskot YTCode Edu
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[var(--ink)] tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.4rem)" }}
            >
              Belajar Bareng Yoti, Kalahkan Bug Usilnya Kukuk!
            </h2>
            <p className="mt-3 text-base text-[var(--body-ink)]">
              Yoti menemanimu belajar. Kukuk si burung hantu kecil suka menyembunyikan bug di kodemu — tugasmu mengalahkannya.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <article className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6 overflow-hidden">
              <img
                src="/assets/yoti-semangat.webp"
                srcSet="/assets/yoti-semangat-200.webp 200w, /assets/yoti-semangat-400.webp 400w, /assets/yoti-semangat-800.webp 800w"
                sizes="(max-width: 640px) 160px, 190px"
                alt="Yoti mengacungkan jempol memberi semangat dengan gelembung kata Kamu bisa!"
                width={451}
                height={734}
                loading="lazy"
                className="w-40 sm:w-44 h-auto shrink-0 [clip-path:inset(0_0_0_4%)] drop-shadow-md"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#162E5A] border border-[#2d4c87] text-[#E9B44C] text-xs font-extrabold">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  Sahabat Belajar · YOTI
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold text-[var(--ink)]">
                  Yoti Si Pembimbing Ceria
                </h3>
                <p className="mt-2 text-sm text-[var(--body-ink)] leading-relaxed">
                  Berbaju teluk belanga navy beraksen salmon dan tanjak songket emas, Yoti menemani kamu dari baris <code>console.log</code> pertama hingga merayakan setiap kenaikan level.
                </p>
              </div>
            </article>

            <article className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6 overflow-hidden">
              <img
                src="/assets/kukuk-jahil.webp"
                srcSet="/assets/kukuk-jahil-200.webp 200w, /assets/kukuk-jahil-400.webp 400w, /assets/kukuk-jahil-800.webp 800w"
                sizes="(max-width: 640px) 160px, 190px"
                alt="Kukuk, burung hantu kecil bertanjak songket yang tersenyum jahil merencanakan bug kode"
                width={437}
                height={617}
                loading="lazy"
                className="w-40 sm:w-44 h-auto shrink-0 [clip-path:inset(0_0_3%_0)] drop-shadow-md"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF7F5C] text-[#162E5A] text-xs font-extrabold">
                  <Bug className="w-3.5 h-3.5" aria-hidden="true" />
                  Pengganggu Kode · KUKUK
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold text-[var(--ink)]">
                  Kukuk Si Penggoda Bug
                </h3>
                <p className="mt-2 text-sm text-[var(--body-ink)] leading-relaxed">
                  Burung hantu kecil bertanjak ini suka menyembunyikan typo, lupa tanda kutip, atau mutasi array. Begitu tes otomatis lolos, Kukuk langsung pusing dan kabur!
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <img
                    src="/assets/kukuk-bingung.webp"
                    srcSet="/assets/kukuk-bingung-200.webp 200w, /assets/kukuk-bingung-400.webp 400w"
                    sizes="52px"
                    alt="Kukuk bingung melihat kode yang hampir benar"
                    width={450}
                    height={597}
                    loading="lazy"
                    className="w-12 h-auto rounded-xl bg-[var(--card-alt)] p-1 border border-[var(--line)]"
                  />
                  <img
                    src="/assets/kukuk-pusing.webp"
                    srcSet="/assets/kukuk-pusing-200.webp 200w, /assets/kukuk-pusing-400.webp 400w"
                    sizes="52px"
                    alt="Kukuk pusing saat error ditemukan"
                    width={450}
                    height={583}
                    loading="lazy"
                    className="w-12 h-auto rounded-xl bg-[var(--card-alt)] p-1 border border-[var(--line)]"
                  />
                  <img
                    src="/assets/kukuk-kabur.webp"
                    srcSet="/assets/kukuk-kabur-200.webp 200w, /assets/kukuk-kabur-400.webp 400w"
                    sizes="52px"
                    alt="Kukuk kabur ketika bug berhasil diperbaiki mahasiswa"
                    width={394}
                    height={556}
                    loading="lazy"
                    className="w-12 h-auto rounded-xl bg-[var(--card-alt)] p-1 border border-[var(--line)]"
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 9: Testimonials */}
      <section className="py-14 sm:py-20 bg-[var(--surface)] border-t border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[var(--salmon-fg)]">
              Cerita dari Kelas
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[var(--ink)] tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.4rem)" }}
            >
              Pengalaman Belajar di Universitas Universal Batam
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col justify-between rounded-[22px] bg-[var(--card-alt)] border border-[var(--line-warm)] p-6 shadow-xs"
              >
                <div>
                  <Quote className="w-7 h-7 text-[#FF7F5C]" aria-hidden="true" />
                  <blockquote className="mt-3 text-sm sm:text-base text-[var(--body-ink)] leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-[var(--line-warm)]">
                  <div className="font-display font-extrabold text-sm text-[var(--ink)]">
                    {item.name}
                  </div>
                  <div className="text-xs text-[var(--muted)]">{item.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: Final CTA Band */}
      <section className="py-14 sm:py-16 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-[28px] bg-[#162E5A] border border-[#2d4c87] text-white overflow-hidden shadow-xl">
            <div className="pucuk-rebung-trim opacity-80" aria-hidden="true" />
            <div className="px-6 py-10 sm:px-12 sm:py-12 grid gap-8 md:grid-cols-[1.2fr_0.8fr] items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-extrabold text-[#E9B44C]">
                  <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                  Raih Level &amp; Lulus Ujian Akhir
                </span>
                <h2
                  className="mt-4 font-display font-extrabold tracking-tight text-white text-balance"
                  style={{ fontSize: "clamp(1.85rem, 1.35rem + 2.2vw, 2.8rem)" }}
                >
                  Siap Mulai Ngoding?
                </h2>
                <p className="mt-3 text-base text-[#dbe5ff] max-w-xl leading-relaxed">
                  Minta kode kelas ke dosenmu, buat akun dalam satu menit, lalu mulai langkah pertamamu bersama Yoti hari ini.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/register"
                    className="min-h-12 px-7 py-3 rounded-full bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm sm:text-base shadow-lg inline-flex items-center gap-2 transition-colors"
                  >
                    Daftar Sekarang
                    <ArrowRight className="w-4.5 h-4.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/login"
                    className="min-h-12 px-6 py-3 rounded-full border border-white/30 text-white hover:bg-white/10 font-bold text-sm sm:text-base inline-flex items-center"
                  >
                    Sudah punya akun? Masuk
                  </Link>
                </div>
              </div>

              <div className="flex justify-center overflow-hidden">
                <img
                  src="/assets/yoti-yes.webp"
                  srcSet="/assets/yoti-yes-200.webp 200w, /assets/yoti-yes-400.webp 400w, /assets/yoti-yes-800.webp 800w"
                  sizes="(max-width: 768px) 220px, 270px"
                  alt="Yoti melompat gembira merayakan keberhasilan dengan tulisan Yes!"
                  width={490}
                  height={748}
                  loading="lazy"
                  className="w-52 sm:w-64 h-auto [clip-path:inset(0_16%_0_0)] translate-x-[8%] drop-shadow-[0_18px_24px_rgba(0,0,0,0.35)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

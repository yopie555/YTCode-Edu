import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bug,
  CalendarClock,
  CheckCircle2,
  Code2,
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
      className="pointer-events-none absolute -right-10 -top-6 w-[115%] max-w-none text-[#162E5A]/[0.06] dark:text-[#E9B44C]/[0.09]"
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
      <circle cx="145" cy="96" r="24" stroke="#E9B44C" strokeOpacity="0.35" strokeWidth="2.5" />
      <path
        d="M412 88c18-16 46-12 58 8 10 18 2 40-18 46-16 5-32-5-34-21"
        stroke="#FF7F5C"
        strokeOpacity="0.32"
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
    tone: "bg-[#FFF1EA] text-[#C24121] dark:bg-[#2a1c24] dark:text-[#FF9E82]",
  },
  {
    icon: Terminal,
    title: "Editor Langsung di Browser",
    desc: "Tulis HTML, CSS, dan JavaScript langsung di editor interaktif berpelindung anti copy-paste.",
    tone: "bg-[#EEF2FA] text-[#162E5A] dark:bg-[#1a2c54] dark:text-[#dbe4f7]",
  },
  {
    icon: ShieldCheck,
    title: "Pemeriksaan Otomatis",
    desc: "Output konsol, struktur DOM, style CSS, dan unit test JavaScript di Piston langsung dicek otomatis.",
    tone: "bg-[#FDF6E4] text-[#9A6506] dark:bg-[#2b2416] dark:text-[#E9B44C]",
  },
  {
    icon: Lightbulb,
    title: "Petunjuk Saat Belum Benar",
    desc: "Belum tepat bukan berarti buntu — baca petunjuk bertahap sebelum membuka kunci jawaban.",
    tone: "bg-[#FFF1EA] text-[#C24121] dark:bg-[#2a1c24] dark:text-[#FF9E82]",
  },
  {
    icon: Sparkles,
    title: "XP dan Naik Level",
    desc: "Kumpulkan XP di setiap latihan serta kuis, pantau level belajarmu, lalu taklukkan ujian akhir.",
    tone: "bg-[#FDF6E4] text-[#9A6506] dark:bg-[#2b2416] dark:text-[#E9B44C]",
  },
  {
    icon: Users,
    title: "Progres Terpantau Dosen",
    desc: "Capaian langkah, percobaan, dan skor ujian langsung terhubung ke dashboard dosen pengampu.",
    tone: "bg-[#EEF2FA] text-[#162E5A] dark:bg-[#1a2c54] dark:text-[#dbe4f7]",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Daftar dengan Kode Kelas",
    desc: "Masukkan nama, NIM, dan kode kelas resmi dari dosen pengampu agar progresmu masuk ke kelas yang tepat.",
  },
  {
    step: "02",
    title: "Kerjakan Langkah demi Langkah",
    desc: "Ketik sintaks langsung tanpa copy-paste, uji kode secara otomatis, dan ikuti pelajaran secara berurutan.",
  },
  {
    step: "03",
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
    levelBadge: "Dasar · Mulai di sini",
    barWidth: "100%",
    accentHex: "#FF7F5C",
    softBg: "bg-[#FFF1EA] text-[#C24121] dark:bg-[#2a1c24] dark:text-[#FF9E82]",
  },
  "css-dasar": {
    icon: Palette,
    levelBadge: "Dasar · Tata Letak",
    barWidth: "78%",
    accentHex: "#162E5A",
    softBg: "bg-[#EEF2FA] text-[#162E5A] dark:bg-[#1a2c54] dark:text-[#dbe4f7]",
  },
  "javascript-pemula": {
    icon: Code2,
    levelBadge: "Dasar → Menengah",
    barWidth: "62%",
    accentHex: "#E9B44C",
    softBg: "bg-[#FDF6E4] text-[#9A6506] dark:bg-[#2b2416] dark:text-[#E9B44C]",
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
    <main id="main-content" className="flex-1 w-full overflow-x-clip">
      {/* Section 2: Hero */}
      <section className="relative bg-gradient-to-b from-[#FFF7EC] via-[#FFFBF5] to-white dark:from-[#0d1830] dark:via-[#0b1428] dark:to-[#0b1428] pt-8 pb-14 sm:pt-12 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] items-center">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9B44C]/60 bg-[#FDF6E4] dark:bg-[#1a2c54] px-3.5 py-1.5 text-xs font-extrabold text-[#162E5A] dark:text-[#E9B44C]">
              <Sparkles className="w-3.5 h-3.5 text-[#C24121] dark:text-[#FF7F5C]" aria-hidden="true" />
              <span>Platform Praktikum Coding Mahasiswa</span>
            </div>

            <h1
              className="mt-4 font-display font-extrabold tracking-tight text-[#162E5A] dark:text-white leading-[1.12] text-balance"
              style={{ fontSize: "clamp(2.1rem, 1.35rem + 3.2vw, 3.5rem)" }}
            >
              Ngoding dari Nol,{" "}
              <span className="relative inline-block text-[#162E5A] dark:text-[#FF7F5C]">
                Dibimbing Sampai Bisa
                <span
                  aria-hidden="true"
                  className="block h-2 w-full rounded-full bg-[#FF7F5C]/55 -mt-1.5"
                />
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--body-ink)] dark:text-[#dbe4f7] max-w-xl leading-relaxed text-pretty">
              Pelajari fondasi <strong>HTML</strong>, <strong>CSS</strong>, dan{" "}
              <strong>JavaScript</strong> langkah demi langkah dalam bahasa Indonesia. Ketik kode
              sendiri di browser tanpa copy-paste, dapatkan umpan balik otomatis, dan kumpulkan XP
              sampai siap masuk ke proyek nyata.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="min-h-12 px-6 py-3 rounded-2xl bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm sm:text-base shadow-md inline-flex items-center gap-2 transition-colors"
              >
                Mulai Belajar
                <ArrowRight className="w-4.5 h-4.5" aria-hidden="true" />
              </Link>
              <a
                href="#kursus"
                className="min-h-12 px-6 py-3 rounded-2xl border-2 border-[#162E5A]/25 dark:border-white/25 bg-white/80 dark:bg-[#132140] hover:border-[#162E5A] text-[#162E5A] dark:text-white font-extrabold text-sm sm:text-base inline-flex items-center gap-2 transition-colors"
              >
                Lihat Kursus
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-bold text-[#162E5A]/80 dark:text-[#dbe4f7]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#C24121] dark:text-[#FF7F5C]" aria-hidden="true" />
                Gratis untuk kelas terdaftar
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#C24121] dark:text-[#FF7F5C]" aria-hidden="true" />
                Langsung jalan tanpa instalasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#C24121] dark:text-[#FF7F5C]" aria-hidden="true" />
                Sandbox server Piston untuk JS
              </span>
            </div>
          </div>

          {/* Hero visual with Yoti */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative rounded-[2rem] bg-gradient-to-br from-[#FFF1DF] via-[#FFF9F2] to-white dark:from-[#162E5A] dark:to-[#112042] border border-[#E9B44C]/45 p-6 sm:p-8 shadow-xl overflow-hidden">
              <AwanLaratBackdrop />

              {/* Floating code-bracket decoration */}
              <div
                aria-hidden="true"
                className="absolute top-5 left-5 z-10 inline-flex items-center gap-2 rounded-2xl bg-[#162E5A] text-white px-3.5 py-2 shadow-lg border border-[#E9B44C]/40"
              >
                <span className="font-mono text-xs font-extrabold text-[#FF7F5C]">&lt;/&gt;</span>
                <span className="text-xs font-bold">Ketik Langsung</span>
              </div>

              {/* Floating XP badge decoration */}
              <div
                aria-hidden="true"
                className="absolute bottom-6 right-5 z-10 inline-flex items-center gap-1.5 rounded-2xl bg-white dark:bg-[#0f1b35] text-[#162E5A] dark:text-white px-3.5 py-2 shadow-lg border border-[#FF7F5C]/50"
              >
                <Sparkles className="w-4 h-4 text-[#E9B44C]" />
                <span className="text-xs font-extrabold">+30 XP · Naik Level</span>
              </div>

              <div className="relative z-0 flex justify-center pt-6 pb-2">
                <img
                  src="/assets/yoti-halo.webp"
                  srcSet="/assets/yoti-halo-200.webp 200w, /assets/yoti-halo-400.webp 400w, /assets/yoti-halo-800.webp 800w"
                  sizes="(max-width: 768px) 240px, 320px"
                  alt="Yoti, maskot YTCode Edu berbaju teluk belanga navy dengan tanjak dan samping songket emas, melambaikan tangan menyapa mahasiswa"
                  width={453}
                  height={736}
                  fetchPriority="high"
                  className="w-56 sm:w-68 h-auto drop-shadow-[0_18px_24px_rgba(22,46,90,0.18)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Trust Strip + Songket Pattern Divider */}
      <div className="songket-divider" aria-hidden="true" />
      <section aria-label="Statistik penggunaan platform" className="bg-[#162E5A] text-white py-8">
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

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3">
              <dt className="text-xs font-semibold text-[#dbe5ff]">Kursus Inti</dt>
              <dd className="font-display text-xl sm:text-2xl font-extrabold text-[#E9B44C]">
                {totalCourses} Kursus
              </dd>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3">
              <dt className="text-xs font-semibold text-[#dbe5ff]">Kurikulum Aktif</dt>
              <dd className="font-display text-xl sm:text-2xl font-extrabold text-[#FF7F5C]">
                {totalSteps}+ Langkah
              </dd>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3">
              <dt className="text-xs font-semibold text-[#dbe5ff]">Evaluasi Akhir</dt>
              <dd className="font-display text-xl sm:text-2xl font-extrabold text-white">
                Ujian 20 Soal
              </dd>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3">
              <dt className="text-xs font-semibold text-[#dbe5ff]">Akademik</dt>
              <dd className="font-display text-xl sm:text-2xl font-extrabold text-[#E9B44C]">
                Pantauan Dosen
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <div className="songket-divider" aria-hidden="true" />

      {/* Section 4: Kenapa YTCode Edu */}
      <section id="fitur" className="py-14 sm:py-20 bg-white dark:bg-[#0b1428]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#C24121] dark:text-[#FF7F5C]">
              Kenapa YTCode Edu
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[#162E5A] dark:text-white tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.35rem)" }}
            >
              Dirancang Supaya Mahasiswa Benar-Benar Paham, Bukan Sekadar Copy-Paste
            </h2>
            <p className="mt-3 text-base text-[var(--muted)] leading-relaxed">
              Setiap fitur dibangun dari kebutuhan nyata kelas pemrograman dasar: latihan singkat yang konsisten, umpan balik cepat, dan visibilitas penuh bagi dosen.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.title}
                  className="rounded-3xl bg-[#FFFBF5] dark:bg-[#132140] border border-[var(--line)] p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <span
                    className={`w-12 h-12 rounded-2xl grid place-items-center ${feat.tone}`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[#162E5A] dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--body-ink)] dark:text-[#dbe4f7] leading-relaxed">
                    {feat.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Course Cards */}
      <section id="kursus" className="py-14 sm:py-20 bg-[#FFF7EC] dark:bg-[#101c36] border-y border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#C24121] dark:text-[#FF7F5C]">
                Jalur Belajar Terstruktur
              </span>
              <h2
                className="mt-2 font-display font-extrabold text-[#162E5A] dark:text-white tracking-tight text-balance"
                style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.35rem)" }}
              >
                Tiga Kursus Inti Fondasi Web &amp; Logika
              </h2>
              <p className="mt-2 text-base text-[var(--muted)]">
                Mulai dari struktur halaman HTML5, tata letak CSS3, hingga logika JavaScript untuk bekal React dan React Native.
              </p>
            </div>
            <Link
              href="/register"
              className="self-start md:self-auto min-h-11 px-5 py-2.5 rounded-2xl bg-[#162E5A] text-white font-extrabold text-sm inline-flex items-center gap-2 hover:opacity-95"
            >
              Daftar Kelas Sekarang
              <ArrowRight className="w-4 h-4 text-[#E9B44C]" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {courses.map((course, index) => {
              const meta = COURSE_META[course.id] ?? {
                icon: Layers,
                levelBadge: course.levelLabel,
                barWidth: "70%",
                accentHex: "#FF7F5C",
                softBg: "bg-[#EEF2FA] text-[#162E5A]",
              };
              const Icon = meta.icon;
              const stepsCount = flattenCourseSteps(course).length;

              return (
                <article
                  key={course.id}
                  className="flex flex-col rounded-3xl bg-white dark:bg-[#132140] border border-[var(--line)] p-6 shadow-sm hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`w-12 h-12 rounded-2xl grid place-items-center shrink-0 ${meta.softBg}`}>
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FDF6E4] dark:bg-[#1a2c54] border border-[#E9B44C]/50 text-xs font-extrabold text-[#162E5A] dark:text-[#E9B44C]">
                      {meta.levelBadge}
                    </span>
                  </div>

                  <div className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    Kursus {index + 1} · {course.estimatedMeetings}
                  </div>
                  <h3 className="mt-1 font-display text-xl font-extrabold text-[#162E5A] dark:text-white">
                    {course.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--body-ink)] dark:text-[#dbe4f7] flex-1 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {course.topics.map((topic) => (
                      <span
                        key={topic}
                        className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFF7EC] dark:bg-[#1a2c54] border border-[var(--line)] text-[#162E5A] dark:text-[#dbe4f7]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[var(--line)]">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#162E5A] dark:text-white mb-2">
                      <span>{course.lessons.length} Pelajaran</span>
                      <span>{stepsCount} Langkah + Ujian Akhir</span>
                    </div>
                    {/* Decorative curriculum progress bar */}
                    <div
                      className="h-2.5 rounded-full bg-[#EEF2FA] dark:bg-[#1a2c54] overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: meta.barWidth, backgroundColor: meta.accentHex }}
                      />
                    </div>

                    <Link
                      href="/register"
                      className="mt-5 w-full min-h-11 rounded-2xl bg-[#FFF7EC] dark:bg-[#1a2c54] hover:bg-[#FF7F5C] text-[#162E5A] dark:text-white hover:text-[#162E5A] border border-[#162E5A]/15 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      Pelajari {course.badgeText}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Cara Kerja (3 steps + Yoti thinking) */}
      <section id="cara-kerja" className="py-14 sm:py-20 bg-white dark:bg-[#0b1428]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] items-center">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#C24121] dark:text-[#FF7F5C]">
              Cara Kerja
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[#162E5A] dark:text-white tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.35rem)" }}
            >
              Tiga Langkah Praktikum dari Awal Semester Sampai Lulus
            </h2>

            <ol className="mt-8 space-y-4">
              {HOW_IT_WORKS.map((item) => (
                <li
                  key={item.step}
                  className="flex items-start gap-4 rounded-3xl bg-[#FFFBF5] dark:bg-[#132140] border border-[var(--line)] p-5 shadow-sm"
                >
                  <span className="w-12 h-12 rounded-2xl bg-[#162E5A] text-[#E9B44C] font-display font-extrabold text-lg grid place-items-center shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#162E5A] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--body-ink)] dark:text-[#dbe4f7] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="mx-auto w-full max-w-sm lg:max-w-md">
            <div className="rounded-[2rem] bg-gradient-to-b from-[#FFF7EC] to-[#FDF1DE] dark:from-[#162E5A] dark:to-[#101c36] border border-[#E9B44C]/50 shadow-lg overflow-hidden">
              <div className="px-6 pt-7 pb-3 flex justify-center">
                <img
                  src="/assets/yoti-berpikir.webp"
                  srcSet="/assets/yoti-berpikir-200.webp 200w, /assets/yoti-berpikir-400.webp 400w, /assets/yoti-berpikir-800.webp 800w"
                  sizes="(max-width: 768px) 220px, 280px"
                  alt="Yoti sedang berpikir sambil memegang laptop bertanda kurung sudut kode"
                  width={420}
                  height={724}
                  loading="lazy"
                  className="w-56 sm:w-64 h-auto [clip-path:inset(0_4%_0_4%)] drop-shadow-[0_14px_20px_rgba(22,46,90,0.16)]"
                />
              </div>
              <div className="px-6 pb-4 text-center">
                <p className="text-sm font-bold text-[#162E5A] dark:text-white">
                  &ldquo;Salah ketik itu biasa — baca petunjuknya, perbaiki kodenya, dan ulangi sampai lulus!&rdquo;
                </p>
              </div>
              <div className="pucuk-rebung-trim" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Untuk Dosen + Dashboard Mockup */}
      <section
        id="untuk-dosen"
        className="py-14 sm:py-20 bg-[#FFF7EC] dark:bg-[#101c36] border-y border-[var(--line)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] items-center">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#C24121] dark:text-[#FF7F5C]">
              Untuk Dosen Pengampu
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[#162E5A] dark:text-white tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.35rem)" }}
            >
              Pantau Kelas, Nilai, dan Titik Sulit Mahasiswa Tanpa Cek Satu per Satu
            </h2>
            <p className="mt-3 text-base text-[var(--body-ink)] dark:text-[#dbe4f7] leading-relaxed">
              Setiap kelas dilengkapi kode pendaftaran terkendali dan persetujuan dosen. Setelah kelas berjalan, Anda bisa langsung membaca progres riil seluruh mahasiswa.
            </p>

            <ul className="mt-6 space-y-3.5 text-sm font-semibold text-[#162E5A] dark:text-[#eef3ff]">
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-white dark:bg-[#1a2c54] border border-[var(--line)] grid place-items-center shrink-0 text-[#C24121] dark:text-[#FF7F5C]">
                  <Users className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Pantau progres per mahasiswa &amp; penanda mahasiswa berisiko tertinggal.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-white dark:bg-[#1a2c54] border border-[var(--line)] grid place-items-center shrink-0 text-[#162E5A] dark:text-[#E9B44C]">
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Buku nilai (gradebook) per kursus dan ekspor CSV siap olah untuk penilaian kampus.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-white dark:bg-[#1a2c54] border border-[var(--line)] grid place-items-center shrink-0 text-[#9A6506] dark:text-[#E9B44C]">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Analitik per langkah: lihat soal mana yang paling banyak percobaan &amp; butuh petunjuk.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-white dark:bg-[#1a2c54] border border-[var(--line)] grid place-items-center shrink-0 text-[#C24121] dark:text-[#FF7F5C]">
                  <Bell className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>Pengumuman kelas, tenggat tugas per kursus, dan catatan umpan balik dosen.</span>
              </li>
            </ul>

            <div className="mt-7">
              <Link
                href="/login"
                className="min-h-11 px-5 py-2.5 rounded-2xl bg-[#162E5A] text-white font-extrabold text-sm inline-flex items-center gap-2 hover:opacity-95"
              >
                Masuk ke Portal Dosen
                <ArrowRight className="w-4 h-4 text-[#E9B44C]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Dashboard preview mockup */}
          <div
            aria-label="Pratinjau antarmuka dashboard dosen"
            className="rounded-[2rem] bg-[#162E5A] text-white p-5 sm:p-7 shadow-2xl border border-[#2c4a82]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/15">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF7F5C]" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E9B44C]" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="ml-1 text-xs font-extrabold tracking-wide text-[#dbe5ff]">
                  Dashboard Dosen · Kelas RPL-1A
                </span>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-[#E9B44C]">
                Ekspor Gradebook CSV
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/10 p-3.5">
                <div className="text-[11px] text-[#c7d6fa]">Mahasiswa Aktif</div>
                <div className="mt-1 font-display text-xl font-extrabold">32</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5">
                <div className="text-[11px] text-[#c7d6fa]">Rata-rata Tuntas</div>
                <div className="mt-1 font-display text-xl font-extrabold text-[#E9B44C]">84%</div>
              </div>
              <div className="rounded-2xl bg-[#FF7F5C]/20 border border-[#FF7F5C]/45 p-3.5">
                <div className="text-[11px] text-[#ffd4c7]">Perlu Perhatian</div>
                <div className="mt-1 font-display text-xl font-extrabold text-[#FF7F5C]">3 Mhs</div>
              </div>
            </div>

            {/* Mockup Gradebook rows */}
            <div className="mt-5 rounded-2xl bg-white text-[#162E5A] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-extrabold border-b border-[#e5ebf5] pb-2">
                <span>Ringkasan Buku Nilai</span>
                <span className="text-[#4b5d82]">HTML · CSS · JS · Ujian</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div>
                  <div className="font-extrabold">Sari Dewi</div>
                  <div className="text-[#4b5d82]">20250101 · 540 XP</div>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  <span className="px-2 py-0.5 rounded-full bg-[#EEF2FA]">100%</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FDF6E4] text-[#9A6506]">
                    Ujian 90
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs border-t border-[#eef2fa] pt-2.5">
                <div>
                  <div className="font-extrabold">Budi Pratama</div>
                  <div className="text-[#4b5d82]">20250104 · 360 XP</div>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF1EA] text-[#C24121]">72%</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FA]">Siap Ujian</span>
                </div>
              </div>
            </div>

            {/* Mockup Step Analytics & Deadlines */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-2xl bg-white/10 p-3.5">
                <div className="font-bold text-[#E9B44C] flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                  Langkah Paling Menantang
                </div>
                <div className="mt-1.5 font-semibold text-white">
                  JS · Spread &amp; Immutability (rata-rata 3,2x uji)
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5">
                <div className="font-bold text-[#FF7F5C] flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                  Tenggat &amp; Pengumuman
                </div>
                <div className="mt-1.5 font-semibold text-white">
                  Ujian Akhir JS ditutup Minggu, 23:59 WIB
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Meet the Mascots — Yoti & Kukuk */}
      <section className="py-14 sm:py-20 bg-white dark:bg-[#0b1428]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#C24121] dark:text-[#FF7F5C]">
              Kenalan dengan Maskot YTCode Edu
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[#162E5A] dark:text-white tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.35rem)" }}
            >
              Belajar Bareng Yoti, Kalahkan Bug Usilnya Kukuk!
            </h2>
            <p className="mt-3 text-base text-[var(--muted)]">
              Pemrograman terasa lebih bersahabat saat setiap error berubah jadi tantangan seru yang bisa dipecahkan.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Yoti Card */}
            <article className="rounded-[2rem] bg-gradient-to-br from-[#FFF7EC] to-white dark:from-[#162E5A] dark:to-[#132140] border border-[#E9B44C]/45 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6 overflow-hidden">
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
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#162E5A] text-[#E9B44C] text-xs font-extrabold">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  Sahabat Belajar · YOTI
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold text-[#162E5A] dark:text-white">
                  Yoti Si Pembimbing Ceria
                </h3>
                <p className="mt-2 text-sm text-[var(--body-ink)] dark:text-[#dbe4f7] leading-relaxed">
                  Berbaju teluk belanga navy beraksen salmon dan tanjak songket emas, Yoti menemani kamu dari baris <code>console.log</code> pertama hingga merayakan setiap kenaikan level.
                </p>
              </div>
            </article>

            {/* Kukuk Card */}
            <article className="rounded-[2rem] bg-gradient-to-br from-[#EEF2FA] to-white dark:from-[#1a2c54] dark:to-[#132140] border border-[#162E5A]/20 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6 overflow-hidden">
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
                <h3 className="mt-3 font-display text-2xl font-extrabold text-[#162E5A] dark:text-white">
                  Kukuk Si Penggoda Bug
                </h3>
                <p className="mt-2 text-sm text-[var(--body-ink)] dark:text-[#dbe4f7] leading-relaxed">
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
                    className="w-12 h-auto rounded-xl bg-white/80 p-1 border border-[var(--line)]"
                  />
                  <img
                    src="/assets/kukuk-pusing.webp"
                    srcSet="/assets/kukuk-pusing-200.webp 200w, /assets/kukuk-pusing-400.webp 400w"
                    sizes="52px"
                    alt="Kukuk pusing saat error ditemukan"
                    width={450}
                    height={583}
                    loading="lazy"
                    className="w-12 h-auto rounded-xl bg-white/80 p-1 border border-[var(--line)]"
                  />
                  <img
                    src="/assets/kukuk-kabur.webp"
                    srcSet="/assets/kukuk-kabur-200.webp 200w, /assets/kukuk-kabur-400.webp 400w"
                    sizes="52px"
                    alt="Kukuk kabur ketika bug berhasil diperbaiki mahasiswa"
                    width={394}
                    height={556}
                    loading="lazy"
                    className="w-12 h-auto rounded-xl bg-white/80 p-1 border border-[var(--line)]"
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 9: Testimonials / Quotes */}
      <section className="py-14 sm:py-20 bg-[#FFF7EC] dark:bg-[#101c36] border-t border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#C24121] dark:text-[#FF7F5C]">
              Cerita dari Kelas
            </span>
            <h2
              className="mt-2 font-display font-extrabold text-[#162E5A] dark:text-white tracking-tight text-balance"
              style={{ fontSize: "clamp(1.65rem, 1.2rem + 1.8vw, 2.35rem)" }}
            >
              Pengalaman Belajar di Universitas Universal Batam
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col justify-between rounded-3xl bg-white dark:bg-[#132140] border border-[var(--line)] p-6 shadow-sm"
              >
                <div>
                  <Quote className="w-7 h-7 text-[#FF7F5C]" aria-hidden="true" />
                  <blockquote className="mt-3 text-sm sm:text-base text-[var(--body-ink)] dark:text-[#dbe4f7] leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-[var(--line)]">
                  <div className="font-display font-extrabold text-sm text-[#162E5A] dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-xs text-[var(--muted)]">{item.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: Final CTA Band in Navy with Yoti Celebrating */}
      <section className="py-14 sm:py-16 bg-white dark:bg-[#0b1428]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-[2.25rem] bg-[#162E5A] text-white overflow-hidden shadow-2xl border border-[#2c4a82]">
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
                  Siap mulai ngoding?
                </h2>
                <p className="mt-3 text-base text-[#dbe5ff] max-w-xl leading-relaxed">
                  Siapkan kode kelas dari dosen pengampu, buat akun dalam satu menit, dan mulai kerjakan langkah pertama bersama Yoti hari ini.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/register"
                    className="min-h-12 px-7 py-3 rounded-2xl bg-[#FF7F5C] hover:bg-[#ff6c45] text-[#162E5A] font-extrabold text-sm sm:text-base shadow-lg inline-flex items-center gap-2 transition-colors"
                  >
                    Daftar Sekarang
                    <ArrowRight className="w-4.5 h-4.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/login"
                    className="min-h-12 px-6 py-3 rounded-2xl border border-white/30 text-white hover:bg-white/10 font-bold text-sm sm:text-base inline-flex items-center"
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

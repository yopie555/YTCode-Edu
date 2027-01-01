import type { CourseDefinition } from "@/types/course";
import { cssExamQuestions } from "@/data/exams/css-exam";

export const cssCourse: CourseDefinition = {
  id: "css-dasar",
  slug: "css-dasar",
  title: "CSS3 Layout & Styling Modern",
  subtitle: "Box model, Flexbox, Grid, dan desain komponen rapi",
  description:
    "Kuasai cara menata tampilan web modern langsung di live preview: selector, warna & tipografi, box model, Flexbox, hingga CSS Grid dengan pemeriksaan computed style otomatis.",
  language: "css",
  levelLabel: "Dasar · 5 Pelajaran",
  estimatedMeetings: "±4 pertemuan",
  accentColor: "#264de4",
  badgeText: "CSS",
  topics: ["Box Model", "Flexbox", "CSS Grid"],
  roadmap: ["1 · Selector & Teks", "2 · Box Model", "3 · Flexbox", "4 · Grid"],
  examQuestions: cssExamQuestions,
  glossary: [
    { term: "Selector", meaning: "Pola penunjuk elemen HTML yang akan diberi gaya (elemen, .class, #id)." },
    { term: "Box Model", meaning: "Konsep bahwa setiap elemen adalah kotak: content, padding, border, dan margin." },
    { term: "box-sizing: border-box", meaning: "Membuat width/height sudah termasuk padding dan border agar ukuran tidak meluber." },
    { term: "Flexbox", meaning: "Layout 1 dimensi (baris atau kolom) untuk meratakan elemen dan jarak (gap)." },
    { term: "CSS Grid", meaning: "Layout 2 dimensi (baris dan kolom sekaligus) dengan grid-template-columns." },
  ],
  readiness: [
    {
      judul: "Selector, warna & tipografi",
      bisa: "Menarget elemen/class dengan CSS dan mengatur color, background-color, serta font-size.",
      langkah: ["c2"],
    },
    {
      judul: "Box Model & border-radius",
      bisa: "Mengatur padding, border, margin, dan border-box agar kartu rapi.",
      langkah: ["c4", "c5"],
    },
    {
      judul: "Flexbox untuk navbar & baris kartu",
      bisa: "Mengatur display: flex, justify-content, align-items, dan gap.",
      langkah: ["c7"],
    },
    {
      judul: "CSS Grid multi-kolom",
      bisa: "Menyusun tata letak grid dengan grid-template-columns dan gap.",
      langkah: ["c9", "c10"],
    },
    {
      judul: "Proyek mini kartu profil",
      bisa: "Menggabungkan box model, tipografi, dan flexbox dalam satu komponen kartu utuh.",
      langkah: ["c11", "c12"],
    },
  ],
  lessons: [
    {
      id: "css-dasar-1",
      judul: "Selector, Warna & Tipografi",
      ringkas: "Menarget elemen dan class untuk mengatur warna dan ukuran huruf.",
      langkah: [
        {
          id: "c1",
          jenis: "materi",
          fileName: "style.css",
          judul: "Anatomi aturan CSS",
          isi: `<p>CSS memberi gaya pada elemen HTML dengan format <code>selector { properti: nilai; }</code>.</p>
  <ul>
    <li><code>h1 { ... }</code> — menarget semua elemen <code>&lt;h1&gt;</code>.</li>
    <li><code>.kartu { ... }</code> — menarget elemen dengan atribut <code>class="kartu"</code>.</li>
  </ul>
  <p>Di latihan CSS, HTML kerangkanya sudah disiapkan dan kamu cukup menulis kode CSS-nya. Coba ubah warna pada contoh lalu klik <strong>Jalankan</strong>.</p>`,
          starterHtml: `<div class="kartu">\n  <h1>Belajar CSS3</h1>\n  <p class="deskripsi">Mengatur tampilan jadi mudah dan konsisten.</p>\n</div>`,
          kode: `body {\n  font-family: system-ui, sans-serif;\n  padding: 16px;\n}\n\n.kartu {\n  background-color: #eef2ff;\n  padding: 16px;\n  border-radius: 12px;\n}\n\nh1 {\n  color: #1e3a8a;\n  margin: 0 0 8px;\n}`,
        },
        {
          id: "c2",
          jenis: "latihan",
          fileName: "latihan.css",
          judul: "Latihan: gaya banner pengumuman",
          isi: `<p>Beri gaya pada kerangka HTML banner pengumuman berikut agar kontras dan terbaca jelas.</p>`,
          starterHtml: `<section class="banner">\n  <h1 class="judul">Info Kuliah</h1>\n  <p>Materi CSS telah tersedia di portal.</p>\n</section>`,
          tugas: [
            `Pada <code>.banner</code>: atur <code>background-color: #1e293b;</code> dan warna teks <code>color: #ffffff;</code>.`,
            `Pada <code>.judul</code>: atur <code>font-size: 24px;</code>.`,
          ],
          kodeAwal: `.banner {\n  /* atur background-color dan color */\n  \n}\n\n.judul {\n  /* atur font-size */\n  \n}`,
          domAssertions: [
            {
              selector: ".banner",
              style: { prop: "background-color", expected: "rgb(30, 41, 59)" },
              description: ".banner memiliki background-color #1e293b",
            },
            {
              selector: ".banner",
              style: { prop: "color", expected: "rgb(255, 255, 255)" },
              description: ".banner memiliki warna teks putih (#ffffff)",
            },
            {
              selector: ".judul",
              style: { prop: "font-size", expected: "24px" },
              description: ".judul memiliki font-size 24px",
            },
          ],
          petunjuk: `Isi properti di dalam kurung kurawal: <code>background-color: #1e293b;</code> dan <code>color: #ffffff;</code> pada <code>.banner</code>, lalu <code>font-size: 24px;</code> pada <code>.judul</code>.`,
          jawaban: `.banner {\n  background-color: #1e293b;\n  color: #ffffff;\n  padding: 16px;\n}\n\n.judul {\n  font-size: 24px;\n}`,
        },
        {
          id: "c2b",
          jenis: "materi-teks",
          judul: "Specificity, Satuan Ukuran, Pseudo-class & Variabel CSS",
          isi: `<p>Beberapa konsep inti CSS yang menjaga gaya tetap konsisten pada proyek besar:</p>
  <ul>
    <li><strong>Cascade &amp; Specificity</strong>: urutan penulisan dan bobot selector menentukan aturan mana yang menang — selector ID (<code>#id</code>) lebih kuat daripada class (<code>.class</code>), dan class lebih kuat daripada tag elemen (<code>p</code>).</li>
    <li><strong>Satuan ukuran</strong>: gunakan <code>rem</code> (relatif terhadap ukuran huruf root <code>&lt;html&gt;</code>) untuk tipografi &amp; spasi, <code>%</code> untuk lebar relatif induk, dan <code>dvh</code> untuk tinggi layar seluler yang dinamis.</li>
    <li><strong>Tipografi &amp; Position</strong>: atur keterbacaan dengan <code>font-weight</code> dan <code>line-height</code> (tanpa satuan, mis. <code>1.6</code>), serta <code>position: sticky</code> untuk header yang menempel saat digulir.</li>
    <li><strong>Pseudo-class &amp; Variabel</strong>: gunakan <code>:hover</code> untuk kursor mouse dan <code>:focus-visible</code> untuk navigasi keyboard dengan indikator <code>outline</code> yang jelas (hindari <code>outline: none</code> tanpa pengganti yang kontras), serta custom property <code>--warna-utama: #2563eb;</code> yang dipanggil via <code>var(--warna-utama)</code>.</li>
  </ul>
  <pre class="code-static">.tombol:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}</pre>`,
        },
        {
          id: "c2c",
          jenis: "latihan",
          fileName: "posisi.css",
          judul: "Latihan: variabel CSS, pseudo-class & position sticky",
          isi: `<p>Praktikkan variabel CSS (<code>var(--...)</code>), <code>position: sticky</code>, dan pseudo-class <code>:hover</code> dalam satu latihan.</p>`,
          starterHtml: `<header class="header-sticky">\n  <strong>Portal</strong>\n  <button class="tombol">Masuk</button>\n</header>`,
          tugas: [
            `Definisikan variabel <code>--warna-aksen: #2563eb;</code> di <code>:root</code>.`,
            `Pada <code>.header-sticky</code>: atur <code>position: sticky;</code>, <code>top: 0;</code>, dan <code>background-color: var(--warna-aksen);</code>.`,
            `Tambahkan aturan <code>.tombol:hover</code> yang mengubah <code>opacity: 0.85;</code>.`,
          ],
          kodeAwal: `:root {\n  /* definisikan --warna-aksen */\n  \n}\n\n.header-sticky {\n  color: #ffffff;\n  padding: 12px;\n  /* atur position sticky, top 0, dan background-color */\n  \n}\n\n/* Tambahkan .tombol:hover di sini */\n`,
          domAssertions: [
            {
              selector: ".header-sticky",
              style: { prop: "position", expected: "sticky" },
              description: ".header-sticky memakai position: sticky",
            },
            {
              selector: ".header-sticky",
              style: { prop: "top", expected: "0px" },
              description: ".header-sticky memiliki top: 0",
            },
            {
              selector: ".header-sticky",
              style: { prop: "background-color", expected: "rgb(37, 99, 235)" },
              description: ".header-sticky memakai warna var(--warna-aksen)",
            },
          ],
          pola: [
            { pola: "--warna-aksen\\s*:\\s*#2563eb", pesan: "Mendefinisikan variabel --warna-aksen: #2563eb" },
            { pola: "var\\(\\s*--warna-aksen\\s*\\)", pesan: "Menggunakan var(--warna-aksen)" },
            { pola: "\\.tombol:hover", pesan: "Menambahkan aturan pseudo-class .tombol:hover" },
          ],
          petunjuk: `Isi <code>:root { --warna-aksen: #2563eb; }</code>, lalu pada <code>.header-sticky</code> tulis <code>position: sticky; top: 0; background-color: var(--warna-aksen);</code>, dan tambahkan <code>.tombol:hover { opacity: 0.85; }</code>.`,
          jawaban: `:root {\n  --warna-aksen: #2563eb;\n}\n\n.header-sticky {\n  color: #ffffff;\n  padding: 12px;\n  position: sticky;\n  top: 0;\n  background-color: var(--warna-aksen);\n}\n\n.tombol:hover {\n  opacity: 0.85;\n}`,
        },
      ],
    },
    {
      id: "css-box-model",
      judul: "Box Model & Spacing",
      ringkas: "Memahami padding, border, margin, dan border-box.",
      langkah: [
        {
          id: "c3",
          jenis: "materi",
          fileName: "box.css",
          judul: "Padding vs Margin",
          isi: `<p>Setiap elemen di CSS adalah sebuah kotak:</p>
  <ul>
    <li><code>padding</code> — ruang di <strong>dalam</strong> kotak (antara isi dan garis tepi).</li>
    <li><code>border</code> — garis tepi kotak.</li>
    <li><code>margin</code> — jarak di <strong>luar</strong> kotak terhadap elemen lain.</li>
    <li><code>box-sizing: border-box</code> — membuat <code>width</code> mencakup padding &amp; border sehingga ukuran tidak melar tak terduga.</li>
  </ul>`,
          starterHtml: `<div class="kotak">Kotak Pertama</div>\n<div class="kotak">Kotak Kedua</div>`,
          kode: `* {\n  box-sizing: border-box;\n}\n\n.kotak {\n  width: 240px;\n  padding: 16px;\n  border: 2px solid #3b82f6;\n  margin-bottom: 12px;\n  border-radius: 10px;\n  background-color: #eff6ff;\n}`,
        },
        {
          id: "c4",
          jenis: "latihan",
          fileName: "latihan.css",
          judul: "Latihan: tombol & kartu box model",
          isi: `<p>Atur jarak dalam, sudut membulat, dan garis tepi sebuah kartu produk.</p>`,
          starterHtml: `<div class="kartu-produk">\n  <h2>Buku Algoritma</h2>\n  <p>Rp85.000</p>\n</div>`,
          tugas: [
            `Pertahankan <code>width: 260px;</code> dan atur <code>box-sizing: border-box;</code> pada <code>.kartu-produk</code>.`,
            `Beri <code>padding: 20px;</code> dan <code>border-radius: 12px;</code>.`,
            `Beri <code>border: 2px solid #0ea5e9;</code>.`,
          ],
          kodeAwal: `.kartu-produk {\n  width: 260px;\n  /* lengkapi properti box model di sini */\n  \n}`,
          domAssertions: [
            {
              selector: ".kartu-produk",
              style: { prop: "width", expected: "260px" },
              description: ".kartu-produk memiliki width: 260px",
            },
            {
              selector: ".kartu-produk",
              style: { prop: "box-sizing", expected: "border-box" },
              description: ".kartu-produk memakai box-sizing: border-box",
            },
            {
              selector: ".kartu-produk",
              style: { prop: "padding-top", expected: "20px" },
              description: ".kartu-produk memiliki padding 20px",
            },
            {
              selector: ".kartu-produk",
              style: { prop: "border-radius", expected: "12px" },
              description: ".kartu-produk memiliki border-radius 12px",
            },
            {
              selector: ".kartu-produk",
              style: { prop: "border-top-width", expected: "2px" },
              description: ".kartu-produk memiliki ketebalan border 2px",
            },
            {
              selector: ".kartu-produk",
              style: { prop: "border-top-style", expected: "solid" },
              description: ".kartu-produk memakai gaya border solid",
            },
            {
              selector: ".kartu-produk",
              style: { prop: "border-top-color", expected: "rgb(14, 165, 233)" },
              description: ".kartu-produk memakai warna border #0ea5e9",
            },
          ],
          petunjuk: `Tambahkan <code>box-sizing: border-box;</code>, <code>padding: 20px;</code>, <code>border-radius: 12px;</code>, dan <code>border: 2px solid #0ea5e9;</code>.`,
          jawaban: `.kartu-produk {\n  width: 260px;\n  box-sizing: border-box;\n  padding: 20px;\n  border-radius: 12px;\n  border: 2px solid #0ea5e9;\n}`,
        },
        {
          id: "c5",
          jenis: "kuis",
          judul: "Kuis: fungsi border-box",
          pertanyaan: `Jika sebuah elemen punya <code>width: 200px</code>, <code>padding: 20px</code>, dan <code>box-sizing: border-box</code>, berapakah lebar total kotaknya di layar?`,
          pilihan: ["240px", "220px", "200px", "160px"],
          jawabanBenar: 2,
          penjelasan: `Dengan border-box, padding dan border dihitung di dalam width, sehingga lebar total kotak tetap tepat 200px.`,
        },
      ],
    },
    {
      id: "css-flexbox",
      judul: "Flexbox Layout",
      ringkas: "Menyusun baris, navbar, dan perataan elemen tanpa trik rumit.",
      langkah: [
        {
          id: "c6",
          jenis: "materi",
          fileName: "flex.css",
          judul: "display: flex, justify-content & gap",
          isi: `<p>Flexbox menata elemen anak dalam satu baris atau kolom secara otomatis:</p>
  <ul>
    <li><code>display: flex</code> pada container induk.</li>
    <li><code>justify-content</code> mengatur posisi sepanjang sumbu utama (mis. <code>space-between</code> atau <code>center</code>).</li>
    <li><code>align-items: center</code> meratakan item sepanjang <strong>sumbu silang</strong> (<em>cross axis</em> — vertikal saat <code>flex-direction: row</code>, dan horizontal saat <code>column</code>).</li>
    <li><code>gap</code> memberi jarak antar item tanpa margin manual.</li>
  </ul>`,
          starterHtml: `<header class="navbar">\n  <strong class="brand">YTCode</strong>\n  <nav class="menu">\n    <a href="#">Course</a>\n    <a href="#">Progres</a>\n  </nav>\n</header>`,
          kode: `.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  padding: 12px 16px;\n  background-color: #0f172a;\n  color: #ffffff;\n  border-radius: 10px;\n}\n\n.menu {\n  display: flex;\n  gap: 16px;\n}\n\n.menu a {\n  color: #93c5fd;\n  text-decoration: none;\n}`,
        },
        {
          id: "c7",
          jenis: "latihan",
          fileName: "latihan.css",
          judul: "Latihan: navbar dengan Flexbox",
          isi: `<p>Jadikan elemen <code>.navbar</code> sebagai flex container agar logo di kiri dan menu di kanan sejajar rapi.</p>`,
          starterHtml: `<header class="navbar">\n  <span>KampusApp</span>\n  <nav class="links">\n    <a href="#">Beranda</a>\n    <a href="#">Kelas</a>\n  </nav>\n</header>`,
          tugas: [
            `Atur <code>.navbar</code> dengan <code>display: flex;</code>, <code>justify-content: space-between;</code>, dan <code>align-items: center;</code>.`,
            `Atur <code>.links</code> dengan <code>display: flex;</code> dan <code>gap: 12px;</code>.`,
          ],
          kodeAwal: `.navbar {\n  padding: 12px 16px;\n  background-color: #f1f5f9;\n  /* Lengkapi flexbox untuk .navbar */\n  \n}\n\n.links {\n  /* Lengkapi flexbox untuk .links */\n  \n}`,
          domAssertions: [
            {
              selector: ".navbar",
              style: { prop: "display", expected: "flex" },
              description: ".navbar menggunakan display: flex",
            },
            {
              selector: ".navbar",
              style: { prop: "justify-content", expected: "space-between" },
              description: ".navbar menggunakan justify-content: space-between",
            },
            {
              selector: ".navbar",
              style: { prop: "align-items", expected: "center" },
              description: ".navbar menggunakan align-items: center",
            },
            {
              selector: ".links",
              style: { prop: "display", expected: "flex" },
              description: ".links menggunakan display: flex",
            },
            {
              selector: ".links",
              style: { prop: "gap", expected: "12px" },
              description: ".links memiliki gap: 12px",
            },
          ],
          petunjuk: `Tambahkan <code>display: flex; justify-content: space-between; align-items: center;</code> di <code>.navbar</code>, dan <code>display: flex; gap: 12px;</code> di <code>.links</code>.`,
          jawaban: `.navbar {\n  padding: 12px 16px;\n  background-color: #f1f5f9;\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n\n.links {\n  display: flex;\n  gap: 12px;\n}`,
        },
      ],
    },
    {
      id: "css-grid",
      judul: "CSS Grid 2-Dimensi",
      ringkas: "Membagi layar menjadi kolom-kolom simetris untuk katalog kartu.",
      langkah: [
        {
          id: "c8",
          jenis: "materi",
          fileName: "grid.css",
          judul: "display: grid & grid-template-columns",
          isi: `<p>CSS Grid sangat ideal untuk daftar kartu course atau galeri produk. Satuan <code>1fr</code> membagi ruang tersisa secara proporsional.</p>
  <p><code>grid-template-columns: repeat(3, 1fr)</code> langsung membuat 3 kolom sama lebar!</p>`,
          starterHtml: `<div class="grid">\n  <div class="item">HTML</div>\n  <div class="item">CSS</div>\n  <div class="item">JS</div>\n</div>`,
          kode: `.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 12px;\n}\n\n.item {\n  background-color: #dbeafe;\n  padding: 16px;\n  text-align: center;\n  border-radius: 8px;\n  font-weight: bold;\n}`,
        },
        {
          id: "c9",
          jenis: "latihan",
          fileName: "latihan.css",
          judul: "Latihan: grid 2 kolom",
          isi: `<p>Susun 4 kartu mata kuliah menjadi grid 2 kolom yang rapi dengan jarak antar kartu.</p>`,
          starterHtml: `<div class="katalog">\n  <div class="card">Algoritma</div>\n  <div class="card">Basis Data</div>\n  <div class="card">Web Dasar</div>\n  <div class="card">Mobile App</div>\n</div>`,
          tugas: [
            `Pada <code>.katalog</code>: atur <code>display: grid;</code>.`,
            `Atur 2 kolom sama lebar dengan <code>grid-template-columns: repeat(2, 1fr);</code> (atau <code>1fr 1fr</code>).`,
            `Tambahkan <code>gap: 16px;</code>.`,
          ],
          kodeAwal: `.katalog {\n  /* Buat grid 2 kolom di sini */\n  \n}\n\n.card {\n  background-color: #f8fafc;\n  border: 1px solid #cbd5e1;\n  padding: 14px;\n  border-radius: 8px;\n}`,
          domAssertions: [
            {
              selector: ".katalog",
              style: { prop: "display", expected: "grid" },
              description: ".katalog menggunakan display: grid",
            },
            {
              selector: ".katalog",
              style: { prop: "gap", expected: "16px" },
              description: ".katalog memiliki gap: 16px",
            },
          ],
          pola: [
            {
              pola: "grid-template-columns\\s*:\\s*(repeat\\(\\s*2\\s*,\\s*1fr\\s*\\)|1fr\\s+1fr)",
              pesan: "Mengatur grid-template-columns 2 kolom (1fr)",
            },
          ],
          petunjuk: `Di dalam <code>.katalog</code> tulis: <code>display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;</code>`,
          jawaban: `.katalog {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}\n\n.card {\n  background-color: #f8fafc;\n  border: 1px solid #cbd5e1;\n  padding: 14px;\n  border-radius: 8px;\n}\n`,
        },
        {
          id: "c9b",
          jenis: "latihan",
          fileName: "responsif.css",
          judul: "Latihan: tata letak responsif @media & rem",
          isi: `<p>Buat grid 2 kolom yang otomatis berubah menjadi 1 kolom di layar kecil (<code>@media (max-width: 640px)</code>) serta memakai satuan <code>rem</code> dan variabel CSS.</p>`,
          starterHtml: `<div class="panel-info">\n  <h2>Jadwal</h2>\n  <p>Senin &amp; Kamis</p>\n</div>`,
          tugas: [
            `Definisikan variabel <code>--jarak: 1rem;</code> di <code>:root</code>.`,
            `Pada <code>.panel-info</code>: atur <code>display: grid;</code>, <code>grid-template-columns: 1fr 1fr;</code>, dan <code>gap: var(--jarak);</code>.`,
            `Tambahkan aturan <code>@media (max-width: 640px)</code> yang mengubah <code>.panel-info</code> menjadi <code>grid-template-columns: 1fr;</code>.`,
          ],
          kodeAwal: `:root {\n  /* definisikan variabel --jarak */\n  \n}\n\n.panel-info {\n  /* atur grid 2 kolom dan gap memakai var(--jarak) */\n  \n}\n\n/* Tambahkan @media (max-width: 640px) di bawah ini */\n`,
          domAssertions: [
            {
              selector: ".panel-info",
              style: { prop: "display", expected: "grid" },
              description: ".panel-info menggunakan display: grid",
            },
          ],
          pola: [
            { pola: "--jarak\\s*:\\s*1rem", pesan: "Mendefinisikan custom property --jarak: 1rem" },
            { pola: "var\\(\\s*--jarak\\s*\\)", pesan: "Menggunakan var(--jarak) untuk gap" },
            { pola: "@media\\s*\\(\\s*max-width\\s*:\\s*640px\\s*\\)", pesan: "Menambahkan aturan @media (max-width: 640px)" },
          ],
          petunjuk: `Isi <code>:root { --jarak: 1rem; }</code>, lalu di <code>.panel-info</code> tulis <code>display: grid; grid-template-columns: 1fr 1fr; gap: var(--jarak);</code>, dan bungkus <code>.panel-info { grid-template-columns: 1fr; }</code> di dalam <code>@media (max-width: 640px) { ... }</code>.`,
          jawaban: `:root {\n  --jarak: 1rem;\n}\n\n.panel-info {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: var(--jarak);\n}\n\n@media (max-width: 640px) {\n  .panel-info {\n    grid-template-columns: 1fr;\n  }\n}`,
        },
        {
          id: "c10",
          jenis: "kuis",
          judul: "Kuis: Flexbox vs CSS Grid",
          pertanyaan: `Kapan CSS Grid lebih tepat dipilih dibandingkan Flexbox?`,
          pilihan: [
            "Saat hanya ingin mengatur jarak dua tombol dalam satu baris",
            "Saat ingin menyusun tata letak 2 dimensi (baris dan kolom sekaligus)",
            "Saat ingin mengganti warna latar belakang",
            "Karena Flexbox tidak mendukung properti gap",
          ],
          jawabanBenar: 1,
          penjelasan: `Flexbox dirancang untuk tata letak 1 dimensi (baris atau kolom), sedangkan CSS Grid unggul untuk tata letak 2 dimensi.`,
        },
      ],
    },
    {
      id: "css-proyek",
      judul: "Proyek Mini & Kuis Penutup CSS",
      ringkas: "Mendesain komponen kartu profil mahasiswa dari nol sebelum Ujian Akhir.",
      langkah: [
        {
          id: "c11",
          jenis: "latihan",
          fileName: "profil.css",
          judul: "Proyek: kartu profil mahasiswa",
          isi: `<p>Gabungkan Flexbox, Box Model, dan warna untuk mempercantik kartu profil mahasiswa berikut.</p>`,
          starterHtml: `<article class="profil">\n  <div class="avatar">SW</div>\n  <div class="info">\n    <h2>Sari Wulandari</h2>\n    <p>RPL · Semester 3</p>\n  </div>\n</article>`,
          tugas: [
            `Pada <code>.profil</code>: buat sejajar horizontal dengan <code>display: flex;</code>, <code>align-items: center;</code>, <code>gap: 16px;</code>, <code>padding: 16px;</code>, dan <code>border-radius: 14px;</code>.`,
            `Pada <code>.avatar</code>: buat lingkaran berukuran <code>width: 48px;</code>, <code>height: 48px;</code>, <code>border-radius: 9999px;</code>, <code>display: flex;</code>, <code>align-items: center;</code>, <code>justify-content: center;</code>, dengan latar <code>background-color: #2563eb;</code> dan teks <code>color: #ffffff;</code>.`,
          ],
          kodeAwal: `.profil {\n  border: 1px solid #cbd5e1;\n  /* lengkapi tata letak kartu */\n  \n}\n\n.avatar {\n  font-weight: bold;\n  /* buat lingkaran avatar di tengah */\n  \n}`,
          domAssertions: [
            {
              selector: ".profil",
              style: { prop: "display", expected: "flex" },
              description: ".profil memakai display: flex",
            },
            {
              selector: ".profil",
              style: { prop: "gap", expected: "16px" },
              description: ".profil memiliki gap: 16px",
            },
            {
              selector: ".avatar",
              style: { prop: "width", expected: "48px" },
              description: ".avatar memiliki lebar 48px",
            },
            {
              selector: ".avatar",
              style: { prop: "background-color", expected: "rgb(37, 99, 235)" },
              description: ".avatar memiliki background-color #2563eb",
            },
          ],
          petunjuk: `Isi properti Flexbox dan Box Model di <code>.profil</code>, lalu ukuran 48px + border-radius bulat + flex center di <code>.avatar</code>.`,
          jawaban: `.profil {\n  border: 1px solid #cbd5e1;\n  display: flex;\n  align-items: center;\n  gap: 16px;\n  padding: 16px;\n  border-radius: 14px;\n}\n\n.avatar {\n  font-weight: bold;\n  width: 48px;\n  height: 48px;\n  border-radius: 9999px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background-color: #2563eb;\n  color: #ffffff;\n}`,
        },
        {
          id: "c12",
          jenis: "kuis",
          judul: "Kuis Penutup CSS",
          pertanyaan: `Mengapa lebih disarankan menggunakan properti <code>gap</code> pada flex/grid dibanding memberi <code>margin-right</code> pada tiap item?`,
          pilihan: [
            "Karena margin tidak bisa dipakai di dalam Flexbox",
            "Karena gap hanya memberi jarak di antara item tanpa meninggalkan celah berlebih di tepi/akhir baris",
            "Karena gap membuat font otomatis lebih rapi",
            "Karena margin tidak berfungsi di browser modern",
          ],
          jawabanBenar: 1,
          penjelasan: `Properti gap otomatis memberi jarak hanya antar-item (bukan di luar item pertama/terakhir), sehingga tata letak tetap presisi saat membungkus baris.`,
        },
      ],
    },
  ],
};

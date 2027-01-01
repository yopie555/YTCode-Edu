import type { CourseDefinition } from "@/types/course";
import { htmlExamQuestions } from "@/data/exams/html-exam";

export const htmlCourse: CourseDefinition = {
  id: "html-dasar",
  slug: "html-dasar",
  title: "HTML5 Semantik & Aksesibel",
  subtitle: "Struktur halaman web yang rapi & ramah screen reader",
  description:
    "Pelajari elemen inti HTML5 secara langsung dengan live preview dan pemeriksaan DOM otomatis: heading, daftar, tautan, gambar, landmark semantik, hingga formulir yang aksesibel.",
  language: "html",
  levelLabel: "Dasar · 5 Pelajaran",
  estimatedMeetings: "±4 pertemuan",
  accentColor: "#e34f26",
  badgeText: "HTML",
  topics: ["Heading & Teks", "Semantik HTML5", "Formulir & Aksesibilitas"],
  roadmap: ["1 · HTML5", "2 · CSS3", "3 · JavaScript", "4 · React"],
  examQuestions: htmlExamQuestions,
  glossary: [
    { term: "Elemen / Tag", meaning: "Blok pembangun HTML seperti <h1>, <p>, <main>." },
    { term: "Atribut", meaning: "Informasi tambahan pada tag pembuka, misalnya href, src, alt, for." },
    { term: "Semantik", meaning: "Memilih tag sesuai makna kontennya (bukan sekadar <div> untuk segalanya)." },
    { term: "Landmark", meaning: "Bagian utama halaman (<header>, <nav>, <main>, <footer>) agar mudah dinavigasi." },
    { term: "Labeling (for/id)", meaning: "Menghubungkan <label> dengan <input> agar aksesibel dan area kliknya luas." },
  ],
  readiness: [
    {
      judul: "Heading & paragraf berurutan",
      bisa: "Menyusun hierarki judul <h1> sampai <h3> tanpa melompati level dan membungkus teks dalam <p>.",
      langkah: ["h3"],
    },
    {
      judul: "Daftar, tautan & gambar aksesibel",
      bisa: "Membuat daftar <ul>/<ol>, tautan <a href>, serta gambar dengan atribut alt yang tepat.",
      langkah: ["h5", "h6"],
    },
    {
      judul: "Struktur halaman semantik",
      bisa: "Menggunakan <header>, <nav>, <main>, <article>, dan <footer> alih-alih <div> generik.",
      langkah: ["h8"],
    },
    {
      judul: "Formulir dengan label eksplisit",
      bisa: "Membuat <form> dengan <label for=...>, input bertipe sesuai, dan tombol submit.",
      langkah: ["h10", "h11"],
    },
    {
      judul: "Evaluasi akhir HTML",
      bisa: "Memahami perbedaan tag semantik dan aksesibilitas dasar halaman web.",
      langkah: ["h12"],
    },
  ],
  lessons: [
    {
      id: "html-struktur",
      judul: "Heading, Paragraf & Teks",
      ringkas: "Menyusun kerangka teks yang jelas dan berurutan.",
      langkah: [
        {
          id: "h1",
          jenis: "materi",
          fileName: "index.html",
          judul: "Tag HTML pertamamu",
          isi: `<p>HTML (<em>HyperText Markup Language</em>) adalah kerangka dari setiap halaman web. Sebagian besar elemen membungkus konten dengan <strong>tag pembuka dan penutup</strong>, misalnya <code>&lt;h1&gt;Judul&lt;/h1&gt;</code>, sedangkan <em>void element</em> seperti <code>&lt;img&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;br&gt;</code>, dan <code>&lt;meta&gt;</code> berdiri sendiri tanpa tag penutup.</p>
  <p>Pada dokumen HTML lengkap, tag paling luar <code>&lt;html lang="id"&gt;</code> menetapkan bahasa utama dokumen (<code>id</code> untuk Bahasa Indonesia) agar pembaca layar memilih pelafalan yang tepat dan mesin pencari mengenali bahasa halaman.</p>
  <p>Di sebelah kanan ada editor HTML sekaligus <strong>Pratinjau Langsung</strong>. Ubah teks di dalam <code>&lt;h1&gt;</code> atau <code>&lt;p&gt;</code> lalu tekan <strong>Jalankan Contoh</strong> untuk melihat hasilnya langsung.</p>`,
          kode: `<h1>Halo, Mahasiswa!</h1>\n<p>Ini adalah halaman HTML pertamaku di platform YTCode.</p>\n<p>Saya siap belajar membangun web dari fondasinya.</p>`,
        },
        {
          id: "h2",
          jenis: "materi",
          fileName: "heading.html",
          judul: "Hierarki Heading h1–h6",
          isi: `<p>Heading tidak dibuat agar teks sekadar besar, melainkan untuk menyusun <strong>outline dokumen</strong>:</p>
  <ul>
    <li>Praktik terbaik (<em>best practice</em>) aksesibilitas: gunakan satu <code>&lt;h1&gt;</code> sebagai judul utama halaman agar pembaca layar mudah memahami topik inti (bukan aturan sintaks yang bikin error jika lebih dari satu).</li>
    <li>Subbagian memakai <code>&lt;h2&gt;</code>, lalu anak subbagian memakai <code>&lt;h3&gt;</code>.</li>
    <li>Jangan melompati level (misalnya dari <code>&lt;h1&gt;</code> langsung ke <code>&lt;h4&gt;</code>) dan jangan memakai <code>&lt;div&gt;</code> sebagai pengganti heading.</li>
  </ul>`,
          kode: `<main>\n  <h1>Profil Mata Kuliah</h1>\n  <h2>Pemrograman Web Dasar</h2>\n  <p>Mempelajari HTML5, CSS3, dan JavaScript modern.</p>\n  <h3>Capaian Pembelajaran</h3>\n  <p>Mahasiswa mampu menyusun halaman web semantik dan responsif.</p>\n</main>`,
        },
        {
          id: "h3",
          jenis: "latihan",
          fileName: "latihan.html",
          judul: "Latihan: kartu pengumuman kampus",
          isi: `<p>Susun struktur pengumuman kampus dengan hierarki heading dan paragraf yang benar.</p>`,
          tugas: [
            `Buat satu judul utama <code>&lt;h1&gt;</code> berisi teks <code>Pengumuman Akademik</code>.`,
            `Buat subjudul <code>&lt;h2&gt;</code> berisi teks <code>Jadwal Praktikum</code>.`,
            `Tambahkan minimal dua elemen <code>&lt;p&gt;</code> untuk isi pengumuman dan tempat praktikum.`,
          ],
          kodeAwal: `<!-- Tulis struktur pengumuman di bawah ini -->\n<main>\n  \n</main>`,
          domAssertions: [
            { selector: "main", exists: true, description: "Menggunakan elemen <main> sebagai pembungkus utama" },
            { selector: "h1", exists: true, textIncludes: "Pengumuman Akademik", description: "Memiliki <h1> berisi 'Pengumuman Akademik'" },
            { selector: "h2", exists: true, textIncludes: "Jadwal Praktikum", description: "Memiliki <h2> berisi 'Jadwal Praktikum'" },
            { selector: "main h1 ~ h2", exists: true, description: "Menempatkan <h2> setelah <h1> (urutan heading benar)" },
            { selector: "p", minCount: 2, description: "Memiliki minimal 2 elemen paragraf <p>" },
          ],
          pola: [
            { pola: "<h1[^>]*>", pesan: "Menggunakan tag <h1>" },
            { pola: "<h2[^>]*>", pesan: "Menggunakan tag <h2>" },
          ],
          petunjuk: `Di dalam <code>&lt;main&gt;</code>, tulis <code>&lt;h1&gt;Pengumuman Akademik&lt;/h1&gt;</code>, diikuti <code>&lt;h2&gt;Jadwal Praktikum&lt;/h2&gt;</code>, lalu dua tag <code>&lt;p&gt;...&lt;/p&gt;</code>.`,
          jawaban: `<main>\n  <h1>Pengumuman Akademik</h1>\n  <h2>Jadwal Praktikum</h2>\n  <p>Praktikum Pemrograman Web dimulai hari Senin pukul 08.00 WIB.</p>\n  <p>Lokasi di Lab Rekayasa Perangkat Lunak lantai 2.</p>\n</main>`,
        },
      ],
    },
    {
      id: "html-list-link",
      judul: "Daftar, Tautan & Gambar",
      ringkas: "Menyajikan list, navigasi link, dan media yang punya alt text.",
      langkah: [
        {
          id: "h4",
          jenis: "materi",
          fileName: "daftar.html",
          judul: "ul, ol, a, dan img",
          isi: `<p>Empat elemen yang paling sering hadir di konten web:</p>
  <ul>
    <li><code>&lt;ul&gt;</code> + <code>&lt;li&gt;</code> — daftar tanpa urutan (bullet).</li>
    <li><code>&lt;ol&gt;</code> + <code>&lt;li&gt;</code> — daftar berurutan (langkah kerja / peringkat).</li>
    <li><code>&lt;a href="..."&gt;</code> — tautan ke halaman atau situs lain.</li>
    <li><code>&lt;img src="..." alt="..."&gt;</code> — gambar; untuk gambar informatif atribut <code>alt</code> wajib diisi deskripsinya, sedangkan gambar yang murni dekoratif memakai <code>alt=""</code> agar dilewati pembaca layar.</li>
  </ul>`,
          kode: `<h2>Alat Belajar</h2>\n<ul>\n  <li>Visual Studio Code</li>\n  <li>Browser Modern</li>\n</ul>\n\n<h2>Langkah Mulai</h2>\n<ol>\n  <li>Buka editor</li>\n  <li>Ketik kode HTML</li>\n</ol>\n\n<p>Referensi resmi: <a href="https://developer.mozilla.org" target="_blank" rel="noopener">MDN Web Docs</a></p>`,
        },
        {
          id: "h5",
          jenis: "latihan",
          fileName: "latihan.html",
          judul: "Latihan: daftar materi & tautan",
          isi: `<p>Buat daftar materi kuliah beserta tautan referensi resminya.</p>`,
          tugas: [
            `Buat daftar berurutan <code>&lt;ol&gt;</code> dengan minimal 3 item <code>&lt;li&gt;</code> (mis. HTML, CSS, JavaScript).`,
            `Tambahkan elemen tautan <code>&lt;a&gt;</code> dengan atribut <code>href="https://developer.mozilla.org"</code> dan teks yang jelas (mis. <code>Dokumentasi MDN</code>).`,
            `Tambahkan sebuah gambar <code>&lt;img&gt;</code> dengan atribut <code>src</code> dan <code>alt</code> yang deskriptif (tidak kosong).`,
          ],
          kodeAwal: `<section>\n  <h2>Silabus Fundamental</h2>\n  <!-- Buat daftar ol, tautan a, dan gambar img di sini -->\n  \n</section>`,
          domAssertions: [
            { selector: "ol", exists: true, description: "Menggunakan elemen <ol> untuk daftar berurutan" },
            { selector: "ol li", minCount: 3, description: "Memiliki minimal 3 item <li> di dalam <ol>" },
            {
              selector: "a[href]",
              exists: true,
              attr: { name: "href", includes: "developer.mozilla.org" },
              description: "Memiliki tautan <a> menuju developer.mozilla.org",
            },
            {
              selector: "img[alt]",
              exists: true,
              description: "Memiliki elemen <img> dengan atribut alt",
            },
          ],
          pola: [
            { pola: "alt\\s*=\\s*[\"'][^\"']+[\"']", pesan: "Atribut alt pada <img> terisi deskripsi" },
          ],
          petunjuk: `Untuk <code>&lt;img&gt;</code> bisa memakai SVG data URI atau URL placeholder, yang penting punya <code>src="..."</code> dan <code>alt="Ilustrasi belajar web"</code>.`,
          jawaban: `<section>\n  <h2>Silabus Fundamental</h2>\n  <ol>\n    <li>HTML5 Semantik</li>\n    <li>CSS3 Flexbox &amp; Grid</li>\n    <li>JavaScript Dasar</li>\n  </ol>\n  <p>Baca referensi di <a href="https://developer.mozilla.org">Dokumentasi MDN</a>.</p>\n  <img src="https://placehold.co/240x80?text=Web+Dev" alt="Banner kelas pemrograman web" />\n</section>`,
        },
        {
          id: "h6",
          jenis: "kuis",
          judul: "Kuis: fungsi atribut alt",
          pertanyaan: `Mengapa atribut <code>alt</code> wajib ditulis pada elemen <code>&lt;img&gt;</code> yang informatif?`,
          pilihan: [
            "Agar ukuran gambar otomatis mengecil di mobile",
            "Agar pengguna screen reader dan kondisi gambar gagal muat tetap mendapat informasi gambar",
            "Agar browser memberi border otomatis di sekitar gambar",
            "Karena HTML tidak bisa merender gambar tanpa alt",
          ],
          jawabanBenar: 1,
          penjelasan: `Atribut alt menyediakan alternatif teks bagi teknologi bantu (screen reader) dan tampil saat gambar gagal dimuat.`,
        },
      ],
    },
    {
      id: "html-semantik",
      judul: "HTML5 Semantik & Landmark",
      ringkas: "Mengganti sup <div> dengan tag bermakna: header, nav, main, article, footer.",
      langkah: [
        {
          id: "h7",
          jenis: "materi",
          fileName: "semantik.html",
          judul: "Landmark utama halaman web",
          isi: `<p>Daripada membungkus semuanya dengan <code>&lt;div&gt;</code>, HTML5 menyediakan tag landmark yang langsung menjelaskan peran bagian halaman:</p>
  <ul>
    <li><code>&lt;header&gt;</code> — kepala halaman / pengenal situs.</li>
    <li><code>&lt;nav&gt;</code> — kumpulan tautan navigasi utama.</li>
    <li><code>&lt;main&gt;</code> — konten inti halaman (hanya satu per halaman).</li>
    <li><code>&lt;article&gt;</code> — konten mandiri seperti kartu berita atau postingan.</li>
    <li><code>&lt;footer&gt;</code> — kaki halaman (hak cipta, info kontak).</li>
  </ul>`,
          kode: `<header>\n  <strong>Portal Kampus</strong>\n  <nav aria-label="Utama">\n    <a href="#beranda">Beranda</a> · <a href="#materi">Materi</a>\n  </nav>\n</header>\n\n<main>\n  <h1>Berita Fakultas</h1>\n  <article>\n    <h2>Workshop React &amp; Web Modern</h2>\n    <p>Terbuka untuk seluruh mahasiswa semester 1–4.</p>\n  </article>\n</main>\n\n<footer>\n  <small>&copy; 2026 Program Studi RPL</small>\n</footer>`,
        },
        {
          id: "h8",
          jenis: "latihan",
          fileName: "latihan.html",
          judul: "Latihan: halaman portal mini",
          isi: `<p>Bangun halaman portal mahasiswa sederhana memakai landmark HTML5 semantik yang lengkap.</p>`,
          tugas: [
            `Buat <code>&lt;header&gt;</code> yang di dalamnya terdapat elemen <code>&lt;nav&gt;</code> dengan minimal 2 tautan <code>&lt;a&gt;</code>.`,
            `Buat <code>&lt;main&gt;</code> berisi <code>&lt;h1&gt;</code> dan minimal 1 <code>&lt;article&gt;</code>.`,
            `Tambahkan <code>&lt;footer&gt;</code> di bagian bawah.`,
          ],
          kodeAwal: `<!-- Susun header, nav, main, article, dan footer -->\n`,
          domAssertions: [
            { selector: "header", exists: true, description: "Memiliki elemen <header>" },
            { selector: "header nav", exists: true, description: "Memiliki <nav> di dalam <header>" },
            { selector: "nav a", minCount: 2, description: "Memiliki minimal 2 tautan <a> di dalam <nav>" },
            { selector: "main h1", exists: true, description: "Memiliki <h1> di dalam <main>" },
            { selector: "main article", exists: true, description: "Memiliki <article> di dalam <main>" },
            { selector: "footer", exists: true, description: "Memiliki elemen <footer>" },
          ],
          petunjuk: `Susun berurutan dari atas ke bawah: <code>&lt;header&gt;...&lt;/header&gt;</code>, lalu <code>&lt;main&gt;...&lt;/main&gt;</code>, lalu <code>&lt;footer&gt;...&lt;/footer&gt;</code>.`,
          jawaban: `<header>\n  <strong>Portal Mahasiswa</strong>\n  <nav aria-label="Navigasi utama">\n    <a href="#jadwal">Jadwal</a>\n    <a href="#nilai">Nilai</a>\n  </nav>\n</header>\n<main>\n  <h1>Beranda Akademik</h1>\n  <article>\n    <h2>Pengisian KRS Dibuka</h2>\n    <p>Pastikan konsultasi dengan dosen wali sebelum batas akhir.</p>\n  </article>\n</main>\n<footer>\n  <p>Fakultas Ilmu Komputer</p>\n</footer>`,
        },
        {
          id: "h13",
          jenis: "materi-teks",
          judul: "Tabel, Meta Viewport & Atribut class/id",
          isi: `<p>Tiga fondasi HTML tambahan yang menjembatani ke CSS, JavaScript, dan tampilan seluler:</p>
  <ul>
    <li><strong>Meta viewport</strong>: <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> di dalam <code>&lt;head&gt;</code> memastikan lebar halaman mengikuti layar ponsel sehingga teks tidak mengecil otomatis.</li>
    <li><strong>Atribut <code>class</code> vs <code>id</code></strong>: <code>class="kartu"</code> dapat dipakai berulang pada banyak elemen (untuk CSS), sedangkan <code>id="nim"</code> harus unik per halaman (untuk pasangan <code>&lt;label for="nim"&gt;</code> atau target JavaScript).</li>
    <li><strong>Tabel data</strong>: gunakan <code>&lt;table&gt;</code>, <code>&lt;caption&gt;</code> (tepat setelah <code>&lt;table&gt;</code> untuk memberi judul/ringkasan tabel yang ramah pembaca layar), <code>&lt;thead&gt;</code>, <code>&lt;tbody&gt;</code>, <code>&lt;tr&gt;</code>, <code>&lt;th scope="col"&gt;</code>, dan <code>&lt;td&gt;</code> untuk data tabular (jangan dipakai untuk layout halaman).</li>
  </ul>
  <pre class="code-static">&lt;table&gt;
  &lt;caption&gt;Daftar Mata Kuliah Semester Ini&lt;/caption&gt;
  &lt;thead&gt;
    &lt;tr&gt;&lt;th scope="col"&gt;Mata Kuliah&lt;/th&gt;&lt;th scope="col"&gt;SKS&lt;/th&gt;&lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    &lt;tr&gt;&lt;td&gt;Pemrograman Web&lt;/td&gt;&lt;td&gt;3&lt;/td&gt;&lt;/tr&gt;
  &lt;/tbody&gt;
&lt;/table&gt;</pre>`,
        },
      ],
    },
    {
      id: "html-form",
      judul: "Formulir & Aksesibilitas",
      ringkas: "Membuat form input yang benar dengan label, type, dan tombol submit.",
      langkah: [
        {
          id: "h9",
          jenis: "materi",
          fileName: "form.html",
          judul: "Form, label for/id & tipe input",
          isi: `<p>Formulir yang baik selalu menghubungkan <code>&lt;label&gt;</code> dengan inputnya lewat pasangan <code>for</code> dan <code>id</code>. Jangan mengandalkan <code>placeholder</code> sebagai pengganti label, karena placeholder hilang saat diketik.</p>
  <ul>
    <li>Gunakan <code>type="email"</code> untuk email agar validasi dan keyboard mobile tepat.</li>
    <li>Gunakan <code>required</code> untuk kolom wajib isi.</li>
    <li>Tombol kirim memakai <code>&lt;button type="submit"&gt;</code>.</li>
  </ul>`,
          kode: `<form>\n  <div>\n    <label for="nama">Nama Lengkap</label>\n    <input id="nama" name="nama" type="text" required />\n  </div>\n  <div>\n    <label for="email">Email Kampus</label>\n    <input id="email" name="email" type="email" required />\n  </div>\n  <button type="submit">Daftar Kelas</button>\n</form>`,
        },
        {
          id: "h10",
          jenis: "latihan",
          fileName: "latihan.html",
          judul: "Latihan: form presensi mahasiswa",
          isi: `<p>Buat formulir presensi mahasiswa dengan label yang terhubung eksplisit ke setiap input.</p>`,
          tugas: [
            `Buat elemen <code>&lt;form&gt;</code>.`,
            `Tambahkan input NIM: <code>&lt;label for="nim"&gt;</code> dan <code>&lt;input id="nim" type="text" required&gt;</code>.`,
            `Tambahkan input Email: <code>&lt;label for="email"&gt;</code> dan <code>&lt;input id="email" type="email" required&gt;</code>.`,
            `Tambahkan tombol <code>&lt;button type="submit"&gt;Kirim Presensi&lt;/button&gt;</code>.`,
          ],
          kodeAwal: `<!-- Buat form presensi di bawah ini -->\n<form>\n  \n</form>`,
          domAssertions: [
            { selector: "form", exists: true, description: "Menggunakan elemen <form>" },
            { selector: 'label[for="nim"]', exists: true, description: 'Memiliki <label for="nim">' },
            { selector: "input#nim[required]", exists: true, description: "Memiliki <input id='nim' required>" },
            { selector: 'label[for="email"]', exists: true, description: 'Memiliki <label for="email">' },
            { selector: 'input#email[type="email"][required]', exists: true, description: "Memiliki <input id='email' type='email' required>" },
            { selector: 'button[type="submit"]', exists: true, description: 'Memiliki <button type="submit">' },
          ],
          petunjuk: `Pastikan nilai atribut <code>for</code> pada <code>&lt;label&gt;</code> sama persis dengan <code>id</code> pada <code>&lt;input&gt;</code>.`,
          jawaban: `<form>\n  <div>\n    <label for="nim">NIM</label>\n    <input id="nim" name="nim" type="text" required />\n  </div>\n  <div>\n    <label for="email">Email</label>\n    <input id="email" name="email" type="email" required />\n  </div>\n  <button type="submit">Kirim Presensi</button>\n</form>`,
        },
        {
          id: "h11",
          jenis: "kuis",
          judul: "Kuis: tombol di HTML",
          pertanyaan: `Elemen mana yang paling tepat untuk membuat tombol aksi yang bisa dioperasikan dengan keyboard (Enter/Space) secara bawaan?`,
          pilihan: [
            `<code>&lt;div class="btn"&gt;Simpan&lt;/div&gt;</code>`,
            `<code>&lt;span role="btn"&gt;Simpan&lt;/span&gt;</code>`,
            `<code>&lt;button type="button"&gt;Simpan&lt;/button&gt;</code>`,
            `<code>&lt;p onclick="simpan()"&gt;Simpan&lt;/p&gt;</code>`,
          ],
          jawabanBenar: 2,
          penjelasan: `Elemen native <button> sudah memiliki fokus keyboard, peran tombol, dan dukungan Enter/Space otomatis tanpa JavaScript tambahan.`,
        },
      ],
    },
    {
      id: "html-ujian",
      judul: "Kuis Penutup HTML",
      ringkas: "Menguji pemahaman struktur semantik dan aksesibilitas HTML5 sebelum Ujian Akhir.",
      langkah: [
        {
          id: "h12",
          jenis: "kuis",
          judul: "Kuis Penutup: pasangan label dan input",
          pertanyaan: `Apa keuntungan utama memasangkan <code>&lt;label for="pwd"&gt;</code> dengan <code>&lt;input id="pwd"&gt;</code> dibanding hanya memakai placeholder?`,
          pilihan: [
            "Input otomatis terenkripsi oleh browser",
            "Label tetap terlihat saat mengetik, terbaca screen reader, dan mengklik label memindahkan fokus ke input",
            "Placeholder tidak bisa digunakan di input bertipe password",
            "Mengurangi ukuran file HTML secara signifikan",
          ],
          jawabanBenar: 1,
          penjelasan: `Label eksplisit dengan for/id menjamin keterbacaan permanen, pengenalan oleh screen reader, dan memperluas area klik ke input.`,
        },
      ],
    },
  ],
};

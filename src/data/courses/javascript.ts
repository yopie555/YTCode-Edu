import type { CourseDefinition } from "@/types/course";
import { jsExamQuestions } from "@/data/exams/js-exam";

export const javascriptCourse: CourseDefinition = {
  id: "javascript-pemula",
  slug: "javascript-pemula",
  title: "JavaScript Fundamental",
  subtitle: "Fondasi sebelum React & React Native",
  description:
    "Belajar JavaScript langkah demi langkah secara interaktif: variabel, percabangan, fungsi & arrow function, array (map/filter/reduce), object & spread, modul, async/await, hingga proyek mini daftar tugas.",
  language: "javascript",
  levelLabel: "Dasar · 10 Pelajaran",
  estimatedMeetings: "±8 pertemuan",
  accentColor: "#f59e0b",
  badgeText: "JS",
  topics: ["Fungsi & Arrow", "Array map/filter", "Async & Fetch"],
  roadmap: ["1 · JavaScript", "2 · React", "3 · React Native", "4 · Aplikasi Nyata"],
  examQuestions: jsExamQuestions,
  glossary: [
    { term: "Variabel", meaning: "Nama untuk menyimpan nilai (const/let)." },
    { term: "Fungsi", meaning: "Blok kode yang bisa dipanggil berulang dengan masukan berbeda." },
    { term: "Parameter / argumen", meaning: "Parameter adalah nama masukan di definisi fungsi; argumen adalah nilai saat fungsi dipanggil." },
    { term: "Array", meaning: "Daftar nilai berurutan, diakses dengan indeks mulai dari 0." },
    { term: "Object", meaning: "Kumpulan pasangan kunci–nilai yang menggambarkan satu hal." },
    { term: "Immutable", meaning: "Tidak mengubah data asli; membuat versi baru (spread, map, filter)." },
    { term: "Promise", meaning: "Janji hasil operasi asinkron di masa depan." },
    { term: "API / JSON", meaning: "API adalah alamat layanan data; JSON format teks datanya." },
    { term: "Komponen", meaning: "Fungsi penghasil tampilan di React/React Native." },
    { term: "Props / State", meaning: "Props: data kiriman dari induk. State: data internal yang berubah." },
  ],
  readiness: [
    {
      judul: "Variabel & template literal",
      bisa: "Menyimpan data dengan const/let dan menyisipkannya ke teks dengan ${...}.",
      langkah: ["v3", "v5"],
    },
    {
      judul: "Percabangan & ternary",
      bisa: "Memilih label atau tampilan dengan if/else, ternary, &&, dan ||.",
      langkah: ["o2", "o4", "o5"],
    },
    {
      judul: "Arrow function",
      bisa: "Menulis fungsi ringkas dengan => dan return — bentuk fungsi di hampir semua kode React Native.",
      langkah: ["f5", "f6"],
    },
    {
      judul: "Array: map, filter, find, reduce",
      bisa: "Mengubah, menyaring, mencari, dan menjumlah data daftar tanpa mengubah array aslinya.",
      langkah: ["a4", "a5", "a6"],
    },
    {
      judul: "Object, destructuring & spread",
      bisa: "Membongkar data dan props, lalu memperbarui object secara immutable dengan spread.",
      langkah: ["b4", "b6"],
    },
    {
      judul: "Modul: import & export",
      bisa: "Memecah kode ke banyak file dan mengimpor fungsi/komponen dengan kurung kurawal yang tepat.",
      langkah: ["m3", "m4", "m5"],
    },
    {
      judul: "Async, await & fetch",
      bisa: "Mengambil data dari API dan menangani proses menunggu serta error dengan try/catch.",
      langkah: ["s3", "s5"],
    },
    {
      judul: "Membaca komponen, props & state",
      bisa: "Mengenali JSX, props, dan useState dalam satu layar React Native sederhana.",
      langkah: ["r1", "r2", "r3", "r4"],
    },
    {
      judul: "Proyek mini: daftar tugas",
      bisa: "Membangun logika tambah, toggle, saring, dan cari tugas secara immutable — siap jadi aplikasi pertamamu.",
      langkah: ["p2", "p3"],
    },
    {
      judul: "Ujian akhir",
      bisa: "Menjawab 10 soal fondasi JavaScript sebagai bukti akhir kesiapan.",
      langkah: ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10"],
    },
  ],
  lessons: [
    {
      id: "variabel",
      judul: "Variabel & Tipe Data",
      ringkas: "Menyimpan data dengan const dan let, lalu menampilkannya.",
      langkah: [
        {
          id: "v1",
          jenis: "materi",
          judul: "Program pertamamu",
          isi: `<p>Selamat datang! Di modul ini kamu tidak hanya membaca — kamu <strong>menulis dan menjalankan kode</strong> di setiap langkah.</p>
  <p>Alat pertama kita adalah <code>console.log(...)</code>: perintah untuk menampilkan teks atau nilai ke konsol. Di React Native nanti, <code>console.log</code> tetap dipakai untuk memeriksa isi data saat <em>debugging</em>.</p>
  <p>Perhatikan editor pada halaman ini. Ubah teks di dalam tanda kutip menjadi namamu, lalu tekan tombol <strong>Jalankan</strong>.</p>`,
          kode: `console.log("Halo, dunia!");\nconsole.log("Saya siap belajar JS");`,
        },
        {
          id: "v2",
          jenis: "materi",
          judul: "const dan let",
          isi: `<p>Variabel adalah nama untuk sebuah nilai. Di JavaScript modern ada dua cara utama:</p>
  <ul>
    <li><code>const</code> — nilainya <strong>tidak akan diubah</strong>.</li>
    <li><code>let</code> — nilainya <strong>boleh berubah</strong>.</li>
  </ul>
  <p>Aturan praktisnya: selalu mulai dengan <code>const</code>, ganti menjadi <code>let</code> hanya jika variabel perlu <strong>diisi ulang (reassignment)</strong>. Catatan penting: <code>const</code> melarang mengisi ulang nama variabelnya, tetapi isi di dalam object/array nanti masih dapat dimutasi — sebab itu di Pelajaran 5 kita mempelajari pembaruan <em>immutable</em>.</p>
  <p>Coba jalankan contohnya, lalu coba hilangkan tanda <code>//</code> pada baris terakhir dan jalankan lagi — kamu akan melihat error pertamamu.</p>`,
          kode: `const namaKampus = "Universitas Universal"; // tidak akan diubah\nlet semester = 1;                            // akan berubah\n\nsemester = 2;        // boleh, karena let\n// namaKampus = "Lain"; // ERROR: const tidak bisa diisi ulang\n\nconsole.log(namaKampus);\nconsole.log(semester);`,
        },
        {
          id: "v3",
          jenis: "latihan",
          judul: "Latihan: data mahasiswa",
          isi: `<p>Sekarang giliranmu. Lengkapi kode di editor sesuai tugas berikut, lalu tekan <strong>Periksa Jawaban</strong>.</p>`,
          tugas: [
            `Buat variabel <code>nama</code> dengan <code>const</code>, isi <code>"Sari"</code>.`,
            `Buat variabel <code>jurusan</code> dengan <code>const</code>, isi <code>"RPL"</code>.`,
            `Buat variabel <code>semester</code> dengan <code>let</code>, isi <code>3</code>.`,
            `Tampilkan ketiganya dengan tiga <code>console.log</code> terpisah.`,
          ],
          kodeAwal: `// Buat tiga variabel di sini\n\n\n// Tampilkan dengan console.log\n`,
          output: ["Sari", "RPL", "3"],
          pola: [
            { pola: "const\\s+nama\\b", pesan: "Memakai const untuk variabel nama" },
            { pola: "const\\s+jurusan\\b", pesan: "Memakai const untuk variabel jurusan" },
            { pola: "let\\s+semester\\b", pesan: "Memakai let untuk variabel semester" },
          ],
          petunjuk: `Bentuknya seperti ini: <code>const nama = "Sari";</code> — kata kunci, nama variabel, tanda sama dengan, lalu nilainya. Teks selalu diapit tanda kutip, angka tidak.`,
          jawaban: `const nama = "Sari";\nconst jurusan = "RPL";\nlet semester = 3;\n\nconsole.log(nama);\nconsole.log(jurusan);\nconsole.log(semester);`,
        },
        {
          id: "v4",
          jenis: "materi",
          judul: "Tipe data, template literal & method string",
          isi: `<p>Setiap nilai punya tipe. Yang paling sering dipakai:</p>
  <ul>
    <li><code>string</code> — teks, diapit tanda kutip: <code>"Batam"</code></li>
    <li><code>number</code> — semua angka: <code>42</code>, <code>3.14</code></li>
    <li><code>boolean</code> — <code>true</code> atau <code>false</code></li>
    <li><code>null</code> — sengaja dikosongkan</li>
    <li><code>undefined</code> — belum diisi / tidak ada</li>
  </ul>
  <p>Cek tipe sebuah nilai dengan <code>typeof</code>. Untuk menyisipkan variabel ke teks, gunakan <strong>template literal</strong>: backtick (\`) dan <code>\${...}</code>.</p>
  <p>Method string yang sering dipakai pada fitur pencarian dan form: <code>trim()</code> (hapus spasi tepi), <code>toLowerCase()</code> (huruf kecil semua), dan <code>includes()</code> (cek apakah kata kunci ada). Untuk format angka/tanggal tersedia <code>toLocaleString("id-ID")</code> dan <code>new Date()</code>.</p>`,
          kode: `console.log(typeof "Batam"); // "string"\nconsole.log(typeof 42);      // "number"\nconsole.log(typeof true);    // "boolean"\n\nconst nama = "Sari";\nconst nilai = 88;\nconsole.log(\`Halo \${nama}, nilaimu \${nilai}.\`);\n\nconst cari = "  React Native  ".trim().toLowerCase();\nconsole.log(cari.includes("react")); // true`,
        },
        {
          id: "v5",
          jenis: "latihan",
          judul: "Latihan: label harga",
          isi: `<p>Buat label harga produk memakai template literal — pola yang sama dengan yang akan tampil di layar aplikasi toko nanti.</p>`,
          tugas: [
            `Buat <code>const produk = "Kopi Susu"</code> dan <code>const harga = 18000</code>.`,
            `Tampilkan satu baris teks <code>Kopi Susu: Rp18000</code> dengan template literal (backtick dan <code>\${...}</code>).`,
          ],
          kodeAwal: `const produk = "Kopi Susu";\nconst harga = 18000;\n\n// Tampilkan labelnya di sini\n`,
          output: ["Kopi Susu: Rp18000"],
          pola: [
            { pola: "`", pesan: "Memakai template literal (backtick)" },
            { pola: "\\$\\{\\s*produk\\s*\\}", pesan: "Menyisipkan variabel produk dengan ${...}" },
            { pola: "\\$\\{\\s*harga\\s*\\}", pesan: "Menyisipkan variabel harga dengan ${...}" },
          ],
          petunjuk: `Template literal diawali dan diakhiri backtick, bukan tanda kutip biasa. Di dalamnya, <code>\${produk}</code> akan diganti dengan isi variabel produk.`,
          jawaban: `const produk = "Kopi Susu";\nconst harga = 18000;\n\nconsole.log(\`\${produk}: Rp\${harga}\`);`,
        },
      ],
    },
    {
      id: "operator",
      judul: "Operator & Percabangan",
      ringkas: "Mengambil keputusan dengan if, ternary, dan logika.",
      langkah: [
        {
          id: "o1",
          jenis: "materi",
          judul: "Operator & if/else",
          isi: `<p>Operator aritmetika sama seperti matematika: <code>+ - * /</code>, ditambah <code>%</code> (sisa bagi) dan <code>**</code> (pangkat). Ada juga singkatan seperti <code>stok += 2</code> dan <code>stok++</code>.</p>
  <div class="callout warn"><strong>Selalu pakai === , bukan ==</strong>
  <p><code>==</code> mengubah tipe data diam-diam sehingga <code>"5" == 5</code> bernilai <code>true</code>. <code>===</code> membandingkan nilai <em>dan</em> tipe. Pasangannya <code>!==</code>.</p></div>
  <p>Untuk mengambil keputusan, pakai <code>if / else if / else</code>. Jalankan contohnya, lalu ubah nilai <code>nilai</code> dan tebak hurufnya sebelum menjalankan lagi.</p>`,
          kode: `console.log(10 % 3);   // 1 (sisa bagi)\nconsole.log(2 ** 3);   // 8 (pangkat)\nconsole.log("5" === 5); // false (tipe berbeda)\n\nconst nilai = 82;\nlet huruf;\n\nif (nilai >= 85) {\n  huruf = "A";\n} else if (nilai >= 75) {\n  huruf = "B";\n} else if (nilai >= 65) {\n  huruf = "C";\n} else {\n  huruf = "D";\n}\n\nconsole.log(\`Nilai \${nilai} = \${huruf}\`);`,
        },
        {
          id: "o2",
          jenis: "latihan",
          judul: "Latihan: diskon toko",
          isi: `<p>Sebuah toko memberi diskon 10% jika total belanja minimal Rp100.000.</p>`,
          tugas: [
            `Variabel <code>belanja</code> sudah bernilai <code>150000</code>.`,
            `Dengan <code>if/else</code>, hitung <code>totalBayar</code>: jika belanja &ge; 100000, totalnya belanja dikali <code>0.9</code>; jika tidak, totalnya sama dengan belanja.`,
            `Tampilkan hasilnya dengan template literal.`,
          ],
          kodeAwal: `const belanja = 150000;\nlet totalBayar;\n\n// Tulis percabangan if/else di sini\n\n\nconsole.log(\`Total bayar: \${totalBayar}\`);\n`,
          output: ["Total bayar: 135000"],
          pola: [
            { pola: "if\\s*\\(", pesan: "Memakai percabangan if" },
            { pola: "else", pesan: "Memakai else untuk kondisi sebaliknya" },
            { pola: ">=\\s*100000", pesan: "Membandingkan belanja dengan 100000" },
          ],
          petunjuk: `Di dalam kurung <code>if (...)</code> tulis syaratnya: <code>belanja >= 100000</code>. Di blok pertama isi <code>totalBayar = belanja * 0.9;</code>, di blok <code>else</code> isi <code>totalBayar = belanja;</code>.`,
          jawaban: `const belanja = 150000;\nlet totalBayar;\n\nif (belanja >= 100000) {\n  totalBayar = belanja * 0.9;\n} else {\n  totalBayar = belanja;\n}\n\nconsole.log(\`Total bayar: \${totalBayar}\`);`,
        },
        {
          id: "o3",
          jenis: "materi",
          judul: "Ternary, truthy/falsy, && dan ||",
          isi: `<p><strong>Ternary</strong> adalah if singkat dalam satu baris: <code>kondisi ? nilaiJikaBenar : nilaiJikaSalah</code>. Ini pola yang akan kamu lihat terus di JSX React Native.</p>
  <p>Nilai yang dianggap <code>false</code> (falsy) hanya enam: <code>false</code>, <code>0</code>, <code>""</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Sisanya truthy.</p>
  <ul>
    <li><code>a || b</code> — pakai <code>b</code> jika <code>a</code> kosong/falsy (nilai cadangan).</li>
    <li><code>a &amp;&amp; b</code> — hasilkan <code>b</code> hanya jika <code>a</code> benar.</li>
  </ul>
  <div class="callout rn"><strong>Di React Native nanti</strong>
  <p><code>{loading ? &lt;Spinner /&gt; : &lt;Daftar /&gt;}</code> dan <code>{sudahLogin &amp;&amp; &lt;TombolKeluar /&gt;}</code> adalah cara standar menampilkan tampilan bersyarat.</p></div>
  <div class="callout warn"><strong>Hati-hati jebakan <code>0 &amp;&amp; &lt;Text /&gt;</code>!</strong>
  <p>Jika sisi kiri bernilai angka <code>0</code> (misal <code>jumlahItem &amp;&amp; &lt;Text&gt;...&lt;/Text&gt;</code>), JavaScript mengembalikan angka <code>0</code> — di React Native, merender angka <code>0</code> di luar komponen <code>&lt;Text&gt;</code> bisa memicu error layar merah! Selalu ubah ke boolean eksplisit: <code>jumlahItem &gt; 0 &amp;&amp; &lt;Text&gt;...&lt;/Text&gt;</code>.</p></div>`,
          kode: `const stok = 0;\nconst label = stok > 0 ? "Tersedia" : "Habis";\nconsole.log(label); // "Habis"\n\nconst namaPengguna = "";\nconsole.log(namaPengguna || "Tamu"); // "Tamu"\n\nconst sudahLogin = true;\nconsole.log(sudahLogin && "Tampilkan tombol Keluar");`,
        },
        {
          id: "o4",
          jenis: "latihan",
          judul: "Latihan: label stok & sapaan",
          isi: `<p>Gabungkan ternary dan operator <code>||</code> dalam satu program kecil.</p>`,
          tugas: [
            `Dengan ternary, buat <code>label</code>: <code>"Tersedia"</code> jika <code>stok &gt; 0</code>, selain itu <code>"Habis"</code>.`,
            `Dengan <code>||</code>, buat <code>sapaan</code> dari <code>namaPengguna</code> dengan cadangan <code>"Tamu"</code>.`,
            `Tampilkan <code>label</code> lalu <code>sapaan</code>.`,
          ],
          kodeAwal: `const stok = 0;\nconst namaPengguna = "";\n\n// Buat label dengan ternary\n\n\n// Buat sapaan dengan ||\n\n\nconsole.log(label);\nconsole.log(sapaan);\n`,
          output: ["Habis", "Tamu"],
          pola: [
            { pola: "\\?[^:]*:", pesan: "Memakai operator ternary ? :" },
            { pola: "\\|\\|", pesan: "Memakai operator || untuk nilai cadangan" },
          ],
          petunjuk: `Ternary: <code>const label = stok > 0 ? "Tersedia" : "Habis";</code> dan cadangan: <code>const sapaan = namaPengguna || "Tamu";</code>`,
          jawaban: `const stok = 0;\nconst namaPengguna = "";\n\nconst label = stok > 0 ? "Tersedia" : "Habis";\nconst sapaan = namaPengguna || "Tamu";\n\nconsole.log(label);\nconsole.log(sapaan);`,
        },
        {
          id: "o5",
          jenis: "latihan",
          judul: "Latihan: status kelulusan",
          isi: `<p>Latihan terakhir di pelajaran ini: tentukan status kelulusan dari sebuah nilai.</p>`,
          tugas: [
            `Nilai sudah ditentukan: <code>72</code>.`,
            `Dengan ternary, buat <code>status</code>: <code>"Lulus"</code> jika nilai &ge; 60, selain itu <code>"Tidak Lulus"</code>.`,
            `Tampilkan dengan format <code>Nilai 72: Lulus</code> memakai template literal.`,
          ],
          kodeAwal: `const nilai = 72;\n\n// Buat status dengan ternary\n\n\nconsole.log(\`Nilai \${nilai}: \${status}\`);\n`,
          output: ["Nilai 72: Lulus"],
          pola: [
            { pola: "\\?[^:]*:", pesan: "Memakai operator ternary ? :" },
            { pola: ">=\\s*60", pesan: "Membandingkan nilai dengan 60" },
          ],
          petunjuk: `Syaratnya <code>nilai >= 60</code>. Ingat urutan ternary: syarat, tanda tanya, nilai jika benar, titik dua, nilai jika salah.`,
          jawaban: `const nilai = 72;\n\nconst status = nilai >= 60 ? "Lulus" : "Tidak Lulus";\n\nconsole.log(\`Nilai \${nilai}: \${status}\`);`,
        },
      ],
    },
    {
      id: "fungsi",
      judul: "Perulangan & Fungsi",
      ringkas: "Mengulang pekerjaan dan membungkusnya — termasuk arrow function.",
      langkah: [
        {
          id: "f1",
          jenis: "materi",
          judul: "Perulangan for, for...of, while",
          isi: `<p>Perulangan menjalankan blok kode berkali-kali:</p>
  <ul>
    <li><code>for</code> klasik — cocok jika butuh nomor urut/indeks.</li>
    <li><code>for...of</code> — cocok untuk mengunjungi isi <strong>array</strong> (daftar nilai dalam kurung siku <code>[...]</code>, yang akan dikupas tuntas di Pelajaran 4) satu per satu.</li>
    <li><code>while</code> — ulangi selama kondisi masih benar.</li>
  </ul>
  <p>Jalankan contohnya dan perhatikan urutan outputnya.</p>`,
          kode: `// for klasik: butuh nomor indeks\nfor (let i = 1; i <= 3; i++) {\n  console.log(\`Putaran ke-\${i}\`);\n}\n\n// for...of: mengunjungi isi array\nconst buah = ["Apel", "Mangga", "Jeruk"];\nfor (const item of buah) {\n  console.log(item);\n}\n\n// while: selama kondisi benar\nlet baterai = 3;\nwhile (baterai > 0) {\n  console.log(\`Baterai \${baterai}\`);\n  baterai--;\n}`,
        },
        {
          id: "f2",
          jenis: "latihan",
          judul: "Latihan: hitung total dengan loop",
          isi: `<p>Jumlahkan angka 1 sampai 10 memakai perulangan <code>for</code>.</p>`,
          tugas: [
            `Buat variabel <code>total</code> mulai dari <code>0</code>.`,
            `Ulangi <code>i</code> dari 1 sampai 10, tambahkan <code>i</code> ke <code>total</code> setiap putaran.`,
            `Tampilkan <code>total</code> di akhir.`,
          ],
          kodeAwal: `let total = 0;\n\n// Tulis perulangan for di sini\n\n\nconsole.log(total);\n`,
          output: ["55"],
          pola: [
            { pola: "for\\s*\\(", pesan: "Memakai perulangan for" },
            { pola: "total\\s*(\\+=|=\\s*total\\s*\\+)", pesan: "Menambahkan i ke total setiap putaran" },
          ],
          petunjuk: `Rangka for: <code>for (let i = 1; i <= 10; i++) { ... }</code>. Di dalamnya: <code>total += i;</code>`,
          jawaban: `let total = 0;\n\nfor (let i = 1; i <= 10; i++) {\n  total += i;\n}\n\nconsole.log(total);`,
        },
        {
          id: "f3",
          jenis: "materi",
          judul: "Fungsi: parameter & return",
          isi: `<p>Fungsi membungkus langkah-langkah agar bisa dipakai berulang. Data masuk lewat <em>parameter</em>, hasil keluar lewat <code>return</code>.</p>
  <p>Parameter bisa punya <strong>nilai default</strong> yang dipakai jika pemanggil tidak memberi argumen.</p>
  <p>Perhatikan: fungsi yang hanya <code>console.log</code> tanpa <code>return</code> menghasilkan <code>undefined</code> jika hasilnya disimpan. Untuk mengolah data, selalu <code>return</code> hasilnya.</p>`,
          kode: `function hitungLuas(panjang, lebar) {\n  return panjang * lebar;\n}\n\nconsole.log(hitungLuas(5, 4));  // 20\nconsole.log(hitungLuas(10, 2)); // 20\n\n// Parameter dengan nilai default\nfunction sapa(nama = "Teman") {\n  return \`Halo, \${nama}!\`;\n}\nconsole.log(sapa());       // Halo, Teman!\nconsole.log(sapa("Dewi")); // Halo, Dewi!`,
        },
        {
          id: "f4",
          jenis: "latihan",
          judul: "Latihan: fungsi diskon",
          isi: `<p>Buat fungsi yang menghitung harga setelah diskon — logika yang sama akan dipakai di aplikasi toko.</p>`,
          tugas: [
            `Buat fungsi <code>hargaDiskon(harga, persen)</code> yang mengembalikan harga setelah dipotong <code>persen</code> persen.`,
            `Panggil dengan <code>hargaDiskon(200000, 25)</code> dan tampilkan hasilnya.`,
          ],
          kodeAwal: `// Buat fungsi hargaDiskon di sini\n\n\nconsole.log(hargaDiskon(200000, 25));\n`,
          output: ["150000"],
          pola: [
            { pola: "function\\s+hargaDiskon|const\\s+hargaDiskon\\s*=", pesan: "Mendefinisikan fungsi hargaDiskon" },
            { pola: "return", pesan: "Mengembalikan hasil dengan return" },
          ],
          uji: `;(function(){
  var ok = false;
  try { ok = hargaDiskon(100000, 10) === 90000 && hargaDiskon(50000, 0) === 50000; } catch (e) { ok = false; }
  console.log(ok ? "__UJI_LULUS__" : "__UJI_GAGAL__");
})();`,
          petunjuk: `Potongan diskonnya <code>harga * persen / 100</code>. Jadi hasilnya <code>harga - harga * persen / 100</code>, atau lebih ringkas <code>harga * (1 - persen / 100)</code>.`,
          jawaban: `function hargaDiskon(harga, persen) {\n  return harga * (1 - persen / 100);\n}\n\nconsole.log(hargaDiskon(200000, 25));`,
        },
        {
          id: "f5",
          jenis: "materi",
          judul: "Arrow function — wajib dikuasai",
          isi: `<p>Arrow function adalah cara singkat menulis fungsi, dan inilah bentuk yang dipakai di hampir semua kode React Native. Ketiga bentuk di editor setara.</p>
  <ul>
    <li>Tanpa parameter: <code>() =&gt; "halo"</code> — kurung kosong tetap ditulis.</li>
    <li>Dua parameter atau lebih: <code>(a, b) =&gt; a + b</code>.</li>
    <li>Isi lebih dari satu baris: pakai kurung kurawal dan <code>return</code> eksplisit.</li>
  </ul>
  <div class="callout rn"><strong>Di React Native nanti (Callback &amp; Event Handler)</strong>
  <p>Komponen ditulis sebagai arrow function, dan penanganan sentuhan menerima <strong>fungsi callback</strong>: <code>onPress={() =&gt; console.log("ditekan")}</code>. Perhatikan: kirimkan <em>fungsinya</em> (<code>onPress={handleTekan}</code>), bukan hasil panggilannya (<code>onPress={handleTekan()}</code>).</p></div>`,
          kode: `// 1. Fungsi biasa\nfunction kaliDua(n) { return n * 2; }\n\n// 2. Arrow function dengan kurung kurawal\nconst kaliDua2 = (n) => { return n * 2; };\n\n// 3. Arrow function ringkas: langsung return\nconst kaliDua3 = n => n * 2;\n\nconsole.log(kaliDua(4), kaliDua2(4), kaliDua3(4)); // 8 8 8`,
        },
        {
          id: "f6",
          jenis: "latihan",
          judul: "Latihan: formatRupiah",
          isi: `<p>Buat arrow function <code>formatRupiah</code> yang mengubah angka menjadi teks rupiah dengan pemisah ribuan.</p>
  <p>Petunjuk awal: <code>(15000).toLocaleString("id-ID")</code> menghasilkan <code>"15.000"</code>.</p>`,
          tugas: [
            `Buat <code>const formatRupiah</code> sebagai arrow function dengan satu parameter <code>angka</code>.`,
            `Hasilnya teks seperti <code>Rp15.000</code> — gabungkan <code>"Rp"</code> dengan hasil <code>toLocaleString("id-ID")</code> memakai template literal.`,
            `Tampilkan <code>formatRupiah(15000)</code>.`,
          ],
          kodeAwal: `// Buat arrow function formatRupiah di sini\n\n\nconsole.log(formatRupiah(15000));\n`,
          output: ["Rp15.000"],
          pola: [
            { pola: "const\\s+formatRupiah\\s*=.*=>", pesan: "Menulis formatRupiah sebagai arrow function" },
            { pola: "toLocaleString", pesan: "Memakai toLocaleString untuk pemisah ribuan" },
          ],
          uji: `;(function(){
  var ok = false;
  try {
    ok = /^Rp25[.,]000$/.test(formatRupiah(25000)) && /^Rp1[.,]500[.,]000$/.test(formatRupiah(1500000));
  } catch (e) { ok = false; }
  console.log(ok ? "__UJI_LULUS__" : "__UJI_GAGAL__");
})();`,
          petunjuk: `Satu parameter boleh tanpa kurung: <code>const formatRupiah = angka =&gt; ...</code>. Isinya template literal: backtick, Rp, lalu <code>\${angka.toLocaleString("id-ID")}</code>.`,
          jawaban: `const formatRupiah = angka => \`Rp\${angka.toLocaleString("id-ID")}\`;\n\nconsole.log(formatRupiah(15000));`,
        },
      ],
    },
    {
      id: "array",
      judul: "Array & Method-nya",
      ringkas: "Pelajaran terpenting: map, filter, find, reduce.",
      langkah: [
        {
          id: "a1",
          jenis: "materi",
          judul: "Dasar array",
          isi: `<p>Array adalah daftar nilai berurutan. Indeksnya mulai dari <strong>0</strong>, bukan 1 — ini sumber error paling umum bagi pemula.</p>
  <ul>
    <li><code>array[0]</code> — item pertama</li>
    <li><code>array.length</code> — jumlah item</li>
    <li><code>array.push(x)</code> — tambah item di akhir</li>
    <li><code>array.includes(x)</code> — apakah x ada di dalam</li>
  </ul>`,
          kode: `const mataKuliah = ["Algoritma", "Basis Data", "Jaringan"];\n\nconsole.log(mataKuliah[0]);      // "Algoritma"\nconsole.log(mataKuliah.length);  // 3\nconsole.log(mataKuliah.includes("Basis Data")); // true\n\nmataKuliah.push("Sistem Operasi");\nconsole.log(mataKuliah.length);  // 4\nconsole.log(mataKuliah[3]);      // "Sistem Operasi"`,
        },
        {
          id: "a2",
          jenis: "latihan",
          judul: "Latihan: daftar mata kuliah",
          isi: `<p>Praktikkan dasar array: buat daftar, tambah item, lalu tampilkan ringkasannya.</p>`,
          tugas: [
            `Buat array <code>mataKuliah</code> berisi <code>"Algoritma"</code>, <code>"Basis Data"</code>, <code>"Jaringan"</code>.`,
            `Tambahkan <code>"Sistem Operasi"</code> dengan <code>push</code>.`,
            `Tampilkan jumlah item, lalu item terakhir (indeks 3), masing-masing satu baris.`,
          ],
          kodeAwal: `// Buat array mataKuliah di sini\n\n\n// Tambahkan "Sistem Operasi"\n\n\nconsole.log(mataKuliah.length);\nconsole.log(mataKuliah[3]);\n`,
          output: ["4", "Sistem Operasi"],
          pola: [
            { pola: '\\[\\s*"Algoritma"', pesan: "Membuat array dengan kurung siku" },
            { pola: "\\.push\\s*\\(", pesan: "Menambah item dengan push" },
          ],
          petunjuk: `Array ditulis dengan kurung siku dan koma antaritem: <code>const mataKuliah = ["Algoritma", ...];</code> Lalu <code>mataKuliah.push("Sistem Operasi");</code>`,
          jawaban: `const mataKuliah = ["Algoritma", "Basis Data", "Jaringan"];\n\nmataKuliah.push("Sistem Operasi");\n\nconsole.log(mataKuliah.length);\nconsole.log(mataKuliah[3]);`,
        },
        {
          id: "a3",
          jenis: "materi",
          judul: "map & filter",
          isi: `<p>Dua method ini menerima arrow function dan <strong>tidak mengubah array asli</strong> — mereka mengembalikan array baru. Sifat ini (<em>immutable</em>) sangat penting di React.</p>
  <ul>
    <li><code>map</code> — ubah <strong>setiap</strong> item menjadi bentuk baru. Jumlah item tetap.</li>
    <li><code>filter</code> — ambil item yang <strong>memenuhi syarat</strong>. Jumlah item bisa berkurang.</li>
  </ul>
  <p>Perhatikan di contoh: setelah <code>map</code>, array <code>harga</code> asli tidak berubah.</p>`,
          kode: `const harga = [10000, 15000, 20000];\nconst hargaDiskon = harga.map(h => h * 0.9);\nconsole.log(hargaDiskon.join(", ")); // 9000, 13500, 18000\nconsole.log(harga.join(", "));       // tetap 10000, 15000, 20000\n\nconst nilai = [55, 80, 92, 40, 76];\nconst lulus = nilai.filter(n => n >= 60);\nconsole.log(lulus.join(", ")); // 80, 92, 76`,
        },
        {
          id: "a4",
          jenis: "latihan",
          judul: "Latihan: menu hemat",
          isi: `<p>Dari daftar menu, ambil yang harganya di bawah Rp20.000 lalu ubah menjadi teks label. Method bisa <strong>dirangkai</strong> (chaining): hasil <code>filter</code> langsung di-<code>map</code>.</p>`,
          tugas: [
            `Saring <code>menu</code> dengan <code>filter</code>: hanya item dengan <code>harga &lt; 20000</code>.`,
            `Rangkai dengan <code>map</code> untuk mengubah tiap item menjadi teks <code>Nama — RpHarga</code> (pakai <code>toLocaleString("id-ID")</code> untuk harganya).`,
            `Tampilkan hasilnya digabung baris baru: <code>console.log(menuHemat.join("\\n"))</code> — sudah disiapkan di editor.`,
          ],
          kodeAwal: `const menu = [\n  { nama: "Kopi Susu", harga: 18000 },\n  { nama: "Nasi Ayam", harga: 25000 },\n  { nama: "Teh Tarik", harga: 15000 },\n];\n\n// Buat menuHemat dengan filter lalu map\n\n\nconsole.log(menuHemat.join("\\n"));\n`,
          output: ["Kopi Susu — Rp18.000", "Teh Tarik — Rp15.000"],
          pola: [
            { pola: "\\.filter\\s*\\(", pesan: "Menyaring dengan filter" },
            { pola: "\\.map\\s*\\(", pesan: "Mengubah bentuk item dengan map" },
            { pola: "harga\\s*<\\s*20000", pesan: "Syarat harga di bawah 20000" },
          ],
          petunjuk: `Rangkainya seperti ini: <code>const menuHemat = menu.filter(item =&gt; item.harga &lt; 20000).map(item =&gt; ...);</code> Di dalam map, kembalikan template literal berisi nama dan harga item.`,
          jawaban: `const menu = [\n  { nama: "Kopi Susu", harga: 18000 },\n  { nama: "Nasi Ayam", harga: 25000 },\n  { nama: "Teh Tarik", harga: 15000 },\n];\n\nconst menuHemat = menu\n  .filter(item => item.harga < 20000)\n  .map(item => \`\${item.nama} — Rp\${item.harga.toLocaleString("id-ID")}\`);\n\nconsole.log(menuHemat.join("\\n"));`,
        },
        {
          id: "a5",
          jenis: "materi",
          judul: "find & reduce",
          isi: `<p>Dua method terakhir yang dipakai setiap hari:</p>
  <ul>
    <li><code>find</code> — ambil <strong>satu item pertama</strong> yang cocok (misalnya mencari produk berdasarkan id). Jika tidak ada, hasilnya <code>undefined</code>.</li>
    <li><code>reduce</code> — gabungkan semua item menjadi <strong>satu nilai</strong> (misalnya total belanja). Angka terakhir adalah nilai awal.</li>
  </ul>
  <div class="callout rn"><strong>Di React Native nanti</strong>
  <p>Menampilkan daftar produk, chat, atau tugas pada dasarnya adalah <code>data.map(item =&gt; &lt;Kartu key={item.id} ... /&gt;)</code> atau komponen <code>FlatList</code>. Pencarian memakai <code>filter</code>, total belanja memakai <code>reduce</code>.</p></div>`,
          kode: `const produk = [\n  { id: 1, nama: "Kopi Susu" },\n  { id: 2, nama: "Teh Tarik" },\n];\nconst dicari = produk.find(p => p.id === 2);\nconsole.log(dicari.nama); // "Teh Tarik"\n\nconst keranjang = [18000, 15000, 12000];\nconst total = keranjang.reduce((jumlah, harga) => jumlah + harga, 0);\nconsole.log(total); // 45000`,
        },
        {
          id: "a6",
          jenis: "latihan",
          judul: "Latihan: data mahasiswa",
          isi: `<p>Gabungkan <code>filter</code>, <code>map</code>, dan <code>reduce</code> untuk mengolah data mahasiswa.</p>`,
          tugas: [
            `Ambil nama mahasiswa dengan IPK &ge; 3.5 ke dalam <code>cumlaude</code> (filter lalu map), tampilkan digabung <code>", "</code>.`,
            `Hitung rata-rata IPK dengan <code>reduce</code> ke dalam <code>rataRata</code>, tampilkan dengan <code>toFixed(2)</code>.`,
          ],
          kodeAwal: `const mahasiswa = [\n  { nama: "Andi", ipk: 3.8 },\n  { nama: "Budi", ipk: 2.8 },\n  { nama: "Citra", ipk: 3.5 },\n  { nama: "Dedi", ipk: 3.1 },\n];\n\n// Buat cumlaude (filter + map)\n\n\nconsole.log(cumlaude.join(", "));\n\n// Hitung rataRata dengan reduce\n\n\nconsole.log(rataRata.toFixed(2));\n`,
          output: ["Andi, Citra", "3.30"],
          pola: [
            { pola: "\\.filter\\s*\\(", pesan: "Menyaring dengan filter" },
            { pola: "\\.map\\s*\\(", pesan: "Mengambil nama dengan map" },
            { pola: "\\.reduce\\s*\\(", pesan: "Menghitung total dengan reduce" },
          ],
          petunjuk: `Untuk cumlaude: <code>mahasiswa.filter(m =&gt; m.ipk >= 3.5).map(m =&gt; m.nama)</code>. Untuk rata-rata: jumlahkan semua ipk dengan reduce mulai dari 0, lalu bagi <code>mahasiswa.length</code>.`,
          jawaban: `const mahasiswa = [\n  { nama: "Andi", ipk: 3.8 },\n  { nama: "Budi", ipk: 2.8 },\n  { nama: "Citra", ipk: 3.5 },\n  { nama: "Dedi", ipk: 3.1 },\n];\n\nconst cumlaude = mahasiswa\n  .filter(m => m.ipk >= 3.5)\n  .map(m => m.nama);\nconsole.log(cumlaude.join(", "));\n\nconst rataRata = mahasiswa.reduce((total, m) => total + m.ipk, 0) / mahasiswa.length;\nconsole.log(rataRata.toFixed(2));`,
        },
      ],
    },
    {
      id: "object",
      judul: "Object, Destructuring & Spread",
      ringkas: "Cara data nyata disimpan dan diolah tanpa merusak data asli.",
      langkah: [
        {
          id: "b1",
          jenis: "materi",
          judul: "Object: data berlabel",
          isi: `<p>Object menyimpan data berlabel: <code>kunci: nilai</code>. Hampir semua data dari API berbentuk object atau array berisi object — seperti menu dan mahasiswa di pelajaran sebelumnya.</p>
  <p>Baca nilainya dengan titik: <code>pengguna.nama</code>. Nilai bisa diubah dan properti baru bisa ditambahkan.</p>`,
          kode: `const pengguna = {\n  nama: "Sari",\n  kota: "Batam",\n  semester: 3,\n  aktif: true,\n};\n\nconsole.log(pengguna.nama); // "Sari"\nconsole.log(pengguna.kota); // "Batam"\n\npengguna.semester = 4;      // ubah nilai\npengguna.jurusan = "RPL";   // tambah properti baru\nconsole.log(pengguna.semester, pengguna.jurusan);`,
        },
        {
          id: "b2",
          jenis: "latihan",
          judul: "Latihan: profil pengguna",
          isi: `<p>Buat object profil dan tampilkan ringkasannya dalam satu kalimat.</p>`,
          tugas: [
            `Buat object <code>pengguna</code> dengan properti <code>nama: "Sari"</code>, <code>kota: "Batam"</code>, <code>semester: 3</code>.`,
            `Tambahkan properti <code>jurusan</code> berisi <code>"RPL"</code> setelah object dibuat.`,
            `Tampilkan: <code>Sari dari Batam, jurusan RPL semester 3</code> memakai template literal dan akses titik.`,
          ],
          kodeAwal: `// Buat object pengguna di sini\n\n\n// Tambahkan properti jurusan\n\n\nconsole.log(\`\${pengguna.nama} dari \${pengguna.kota}, jurusan \${pengguna.jurusan} semester \${pengguna.semester}\`);\n`,
          output: ["Sari dari Batam, jurusan RPL semester 3"],
          pola: [
            { pola: 'nama\\s*:\\s*"Sari"', pesan: "Object punya properti nama" },
            { pola: "pengguna\\.jurusan\\s*=", pesan: "Menambah properti jurusan dengan akses titik" },
          ],
          petunjuk: `Object ditulis dengan kurung kurawal: <code>const pengguna = { nama: "Sari", kota: "Batam", semester: 3 };</code> Menambah properti: <code>pengguna.jurusan = "RPL";</code>`,
          jawaban: `const pengguna = {\n  nama: "Sari",\n  kota: "Batam",\n  semester: 3,\n};\n\npengguna.jurusan = "RPL";\n\nconsole.log(\`\${pengguna.nama} dari \${pengguna.kota}, jurusan \${pengguna.jurusan} semester \${pengguna.semester}\`);`,
        },
        {
          id: "b3",
          jenis: "materi",
          judul: "Destructuring: membongkar dengan singkat",
          isi: `<p><strong>Destructuring</strong> membongkar properti object menjadi variabel tersendiri dalam satu baris. Bisa juga memberi nilai default dan mengganti nama variabel.</p>
  <p>Yang paling penting: destructuring bisa dilakukan langsung di <strong>parameter fungsi</strong> — persis seperti <em>props</em> komponen React: <code>const Kartu = ({ nama, harga }) =&gt; ...</code></p>
  <p>Array juga bisa dibongkar berdasarkan posisi — pola ini dipakai <code>useState</code>: <code>const [hitung, setHitung] = useState(0)</code>.</p>`,
          kode: `const produk = { nama: "Kopi Susu", harga: 18000, stok: 12 };\n\nconst { nama, harga } = produk;\nconsole.log(nama, harga); // Kopi Susu 18000\n\nconst { diskon = 0, stok: sisaStok } = produk;\nconsole.log(diskon, sisaStok); // 0 12\n\nfunction tampilProduk({ nama, harga }) {\n  return \`\${nama}: Rp\${harga.toLocaleString("id-ID")}\`;\n}\nconsole.log(tampilProduk(produk));\n\nconst koordinat = [1.13, 104.05]; // lintang, bujur Batam\nconst [lintang, bujur] = koordinat;\nconsole.log(lintang, bujur);`,
        },
        {
          id: "b4",
          jenis: "latihan",
          judul: "Latihan: bongkar object buku",
          isi: `<p>Bongkar object buku dengan destructuring, lalu tampilkan ringkasannya.</p>`,
          tugas: [
            `Bongkar <code>judul</code> dan <code>halaman</code> dari <code>buku</code> dengan destructuring.`,
            `Tampilkan: <code>JS Dasar — 200 halaman</code> memakai kedua variabel hasil bongkaran.`,
          ],
          kodeAwal: `const buku = { judul: "JS Dasar", penulis: "Tim", halaman: 200 };\n\n// Bongkar judul dan halaman di sini\n\n\nconsole.log(\`\${judul} — \${halaman} halaman\`);\n`,
          output: ["JS Dasar — 200 halaman"],
          pola: [
            { pola: "const\\s*\\{[^}]*judul[^}]*\\}\\s*=\\s*buku", pesan: "Membongkar buku dengan destructuring" },
          ],
          petunjuk: `Bentuknya: <code>const { judul, halaman } = buku;</code> Nama variabel harus sama dengan nama propertinya.`,
          jawaban: `const buku = { judul: "JS Dasar", penulis: "Tim", halaman: 200 };\n\nconst { judul, halaman } = buku;\n\nconsole.log(\`\${judul} — \${halaman} halaman\`);`,
        },
        {
          id: "b5",
          jenis: "materi",
          judul: "Spread & optional chaining",
          isi: `<p><strong>Spread</strong> (<code>...</code>) menyalin isi object/array ke wadah baru. Ini cara memperbarui data <strong>tanpa mengubah data asli</strong> — persis cara React memperbarui <em>state</em>: <code>setPengguna({ ...pengguna, nama: "Baru" })</code>.</p>
  <div class="callout warn"><strong>Catatan shallow copy</strong>
  <p>Spread hanya menyalin <em>tingkat pertama</em> (<em>shallow copy</em>). Jika ada object bersarang di dalamnya (mis. <code>profil.alamat.kota</code>), salin juga object dalamnya agar tidak ikut bermutasi: <code>{ ...profil, alamat: { ...profil.alamat, kota: "Baru" } }</code>.</p></div>
  <p><strong>Optional chaining</strong> (<code>?.</code>) membuat akses data yang belum ada menjadi aman, dan <code>??</code> memberi nilai cadangan untuk <code>null/undefined</code>. Keduanya menyelamatkan aplikasi saat data API belum lengkap.</p>`,
          kode: `const tugas = { id: 1, judul: "Belajar JS", selesai: false };\n\nconst tugasBaru = { ...tugas, selesai: true };\nconsole.log(tugas.selesai);     // false (asli tidak berubah)\nconsole.log(tugasBaru.selesai); // true\n\nconst pagi = ["Kopi", "Roti"];\nconst semua = [...pagi, "Teh", "Susu"];\nconsole.log(semua.join(", "));\n\nconst profil = { nama: "Sari" }; // belum ada alamat\nconsole.log(profil.alamat?.kota ?? "Belum diisi");`,
        },
        {
          id: "b6",
          jenis: "latihan",
          judul: "Latihan: perbarui tanpa merusak",
          isi: `<p>Perbarui data tugas dan daftar belajar memakai spread, lalu buktikan data aslinya tidak berubah.</p>`,
          tugas: [
            `Buat <code>tugasBaru</code> dari <code>tugas</code> dengan spread, ubah <code>selesai</code> menjadi <code>true</code>.`,
            `Buat <code>daftarBaru</code> dari <code>daftar</code> dengan spread, tambahkan <code>"Belajar React"</code> di akhir.`,
            `Tampilkan status tugas asli, status tugas baru, lalu isi daftar baru digabung <code>", "</code>.`,
          ],
          kodeAwal: `const tugas = { id: 1, judul: "Belajar JS", selesai: false };\nconst daftar = ["Belajar JS"];\n\n// Buat tugasBaru dengan spread\n\n\n// Buat daftarBaru dengan spread\n\n\nconsole.log(tugas.selesai);\nconsole.log(tugasBaru.selesai);\nconsole.log(daftarBaru.join(", "));\n`,
          output: ["false", "true", "Belajar JS, Belajar React"],
          pola: [
            { pola: "\\{\\s*\\.\\.\\.tugas", pesan: "Menyalin tugas dengan spread object" },
            { pola: "\\[\\s*\\.\\.\\.daftar", pesan: "Menyalin daftar dengan spread array" },
          ],
          petunjuk: `Object: <code>const tugasBaru = { ...tugas, selesai: true };</code> Array: <code>const daftarBaru = [...daftar, "Belajar React"];</code>`,
          jawaban: `const tugas = { id: 1, judul: "Belajar JS", selesai: false };\nconst daftar = ["Belajar JS"];\n\nconst tugasBaru = { ...tugas, selesai: true };\nconst daftarBaru = [...daftar, "Belajar React"];\n\nconsole.log(tugas.selesai);\nconsole.log(tugasBaru.selesai);\nconsole.log(daftarBaru.join(", "));`,
        },
      ],
    },
    {
      id: "modul",
      judul: "Modul: import & export",
      ringkas: "Memecah kode ke banyak file seperti proyek nyata.",
      langkah: [
        {
          id: "m1",
          jenis: "materi-teks",
          judul: "Kenapa kode dipecah ke banyak file?",
          isi: `<p>Aplikasi nyata tidak ditulis dalam satu file raksasa. Setiap file adalah <em>modul</em> yang mengekspor sesuatu untuk dipakai file lain. Di langkah ini kita membaca dan menulis kode modul — editornya memeriksa tulisanmu, karena <code>import/export</code> butuh file terpisah untuk benar-benar dijalankan.</p>
  <h4>File: utils.js — export bernama</h4>
  <pre class="code-static">// Export bernama: bisa banyak dalam satu file
export const formatRupiah = angka =&gt;
  \`Rp\${angka.toLocaleString("id-ID")}\`;

export const PAJAK = 0.11;</pre>
  <p>Kata kunci <code>export</code> di depan deklarasi membuat nama itu bisa diimpor file lain. Satu file boleh punya banyak export bernama.</p>`,
        },
        {
          id: "m2",
          jenis: "materi-teks",
          judul: "Export default & cara import",
          isi: `<h4>File: komponen/KartuProduk.js — export default</h4>
  <pre class="code-static">// Export default: satu yang utama per file
export default function KartuProduk({ nama, harga }) {
  return nama + " — " + harga;
}</pre>
  <h4>File: App.js — memakai keduanya</h4>
  <pre class="code-static">import KartuProduk from "./komponen/KartuProduk";
import { formatRupiah, PAJAK } from "./utils";</pre>
  <table>
    <tr><th>Bentuk</th><th>Cara import</th><th>Kapan dipakai</th></tr>
    <tr><td><code>export const x</code></td><td><code>import { x } from "..."</code></td><td>Utilitas &amp; konstanta. Nama harus sama persis.</td></tr>
    <tr><td><code>export default</code></td><td><code>import X from "..."</code></td><td>Komponen utama satu file. Nama bebas saat import.</td></tr>
  </table>
  <div class="callout rn"><strong>Di React Native nanti</strong>
  <p>Setiap layar dan komponen adalah file sendiri. Baris seperti <code>import { View, Text, StyleSheet } from "react-native";</code> adalah export bernama dari library — persis pola di atas, hanya sumbernya dari paket, bukan file lokal (tanpa <code>./</code>).</p></div>`,
        },
        {
          id: "m3",
          jenis: "latihan-teks",
          fileName: "utils.js",
          judul: "Latihan: tulis file utils.js",
          isi: `<p>Tulis isi file <code>utils.js</code> yang mengekspor dua hal untuk dipakai file lain.</p>`,
          tugas: [
            `Ekspor bernama <code>formatRupiah</code>: arrow function yang mengubah angka menjadi teks <code>Rp...</code> dengan <code>toLocaleString("id-ID")</code>.`,
            `Ekspor bernama konstanta <code>PAJAK</code> bernilai <code>0.11</code>.`,
          ],
          kodeAwal: `// File: utils.js\n// Tulis dua export bernama di sini\n`,
          pola: [
            { pola: "export\\s+const\\s+formatRupiah\\s*=.*=>", pesan: "Export bernama formatRupiah (arrow function)" },
            { pola: "export\\s+const\\s+PAJAK\\s*=\\s*0\\.11", pesan: "Export bernama PAJAK = 0.11" },
          ],
          petunjuk: `Tambahkan kata <code>export</code> di depan deklarasi yang sudah kamu kenal: <code>export const formatRupiah = angka =&gt; ...</code>`,
          jawaban: `// File: utils.js\nexport const formatRupiah = angka =>\n  \`Rp\${angka.toLocaleString("id-ID")}\`;\n\nexport const PAJAK = 0.11;`,
        },
        {
          id: "m4",
          jenis: "latihan-teks",
          fileName: "App.js",
          judul: "Latihan: import di App.js",
          isi: `<p>Sekarang tulis baris import di <code>App.js</code> untuk memakai file-file tadi.</p>`,
          tugas: [
            `Import default <code>KartuProduk</code> dari <code>"./komponen/KartuProduk"</code>.`,
            `Import bernama <code>formatRupiah</code> dan <code>PAJAK</code> dari <code>"./utils"</code> dalam satu baris.`,
          ],
          kodeAwal: `// File: App.js\n// Tulis dua baris import di sini\n`,
          pola: [
            {
              pola: "import\\s+KartuProduk\\s+from\\s+[\"']\\./komponen/KartuProduk[\"']",
              pesan: "Import default KartuProduk dari ./komponen/KartuProduk",
            },
            {
              pola: "import\\s*\\{[^}]*formatRupiah[^}]*PAJAK[^}]*\\}\\s*from\\s*[\"']\\./utils[\"']|import\\s*\\{[^}]*PAJAK[^}]*formatRupiah[^}]*\\}\\s*from\\s*[\"']\\./utils[\"']",
              pesan: "Import bernama formatRupiah dan PAJAK dari ./utils",
            },
          ],
          petunjuk: `Import default tanpa kurung kurawal; import bernama memakai kurung kurawal dan nama harus sama persis dengan yang diekspor.`,
          jawaban: `// File: App.js\nimport KartuProduk from "./komponen/KartuProduk";\nimport { formatRupiah, PAJAK } from "./utils";`,
        },
        {
          id: "m5",
          jenis: "kuis",
          judul: "Kuis: kurung kurawal pada import",
          pertanyaan: `Baris <code>import { View, Text } from "react-native";</code> menunjukkan bahwa View dan Text adalah…`,
          pilihan: [
            "Export default dari react-native",
            "Export bernama dari react-native",
            "Variabel global bawaan browser",
            "Komponen yang dibuat otomatis",
          ],
          jawabanBenar: 1,
          penjelasan: `Kurung kurawal pada import berarti export bernama; namanya harus sama persis dengan yang diekspor library.`,
        },
      ],
    },
    {
      id: "async",
      judul: "Async: Promise, async/await & fetch",
      ringkas: "Mengambil data dari internet tanpa membekukan aplikasi.",
      langkah: [
        {
          id: "s1",
          jenis: "materi",
          judul: "Masalahnya: menunggu itu lama",
          isi: `<p>Mengambil data dari server bisa memakan waktu ratusan milidetik sampai beberapa detik. JavaScript <strong>tidak berhenti menunggu</strong> — ia melanjutkan pekerjaan lain, dan hasilnya ditangani saat sudah tiba. Janji hasil di masa depan itu disebut <strong>Promise</strong>.</p>
  <p>Jalankan contohnya dan perhatikan urutan outputnya: baris ketiga muncul sebelum baris kedua.</p>`,
          kode: `console.log("1. Mulai");\n\nsetTimeout(() => {\n  console.log("2. Selesai menunggu");\n}, 1000);\n\nconsole.log("3. Program tidak ikut berhenti");\n// Urutan output: 1, 3, lalu 2 setelah 1 detik`,
        },
        {
          id: "s2",
          jenis: "materi",
          judul: "async / await",
          isi: `<p><code>await</code> membuat kode asinkron terbaca seperti kode biasa, berurutan dari atas ke bawah. Syaratnya: <code>await</code> hanya boleh di dalam fungsi <code>async</code>.</p>
  <p>Fungsi <code>tunggu</code> di contoh mengembalikan Promise yang selesai setelah jeda tertentu — meniru waktu tunggu jaringan.</p>`,
          kode: `function tunggu(ms) {\n  return new Promise(selesai => setTimeout(selesai, ms));\n}\n\nasync function demo() {\n  console.log("Memuat...");\n  await tunggu(1000);\n  console.log("Data siap!");\n}\n\ndemo();`,
        },
        {
          id: "s3",
          jenis: "latihan",
          judul: "Latihan: memuat menu",
          isi: `<p>Lengkapi fungsi async yang memuat menu: tampilkan status memuat, tunggu sebentar, lalu tampilkan menunya.</p>`,
          tugas: [
            `Buat fungsi <code>async function muatMenu()</code>.`,
            `Di dalamnya: tampilkan <code>"Memuat menu..."</code>, lalu <code>await tunggu(500)</code>, lalu tampilkan <code>"Menu siap: Kopi Susu"</code>.`,
            `Panggil <code>muatMenu()</code> — baris pemanggilannya sudah disiapkan.`,
          ],
          kodeAwal: `function tunggu(ms) {\n  return new Promise(selesai => setTimeout(selesai, ms));\n}\n\n// Buat async function muatMenu di sini\n\n\nmuatMenu();\n`,
          output: ["Memuat menu...", "Menu siap: Kopi Susu"],
          pola: [
            { pola: "async\\s+function\\s+muatMenu", pesan: "Membuat async function muatMenu" },
            { pola: "await\\s+tunggu\\s*\\(\\s*500\\s*\\)", pesan: "Menunggu dengan await tunggu(500)" },
          ],
          petunjuk: `Rangkanya: <code>async function muatMenu() { console.log(...); await tunggu(500); console.log(...); }</code> Urutan baris menentukan urutan output.`,
          jawaban: `function tunggu(ms) {\n  return new Promise(selesai => setTimeout(selesai, ms));\n}\n\nasync function muatMenu() {\n  console.log("Memuat menu...");\n  await tunggu(500);\n  console.log("Menu siap: Kopi Susu");\n}\n\nmuatMenu();`,
        },
        {
          id: "s4",
          jenis: "materi",
          judul: "fetch: mengambil data dari API",
          isi: `<p>Contoh ini mengambil data sungguhan dari API latihan publik JSONPlaceholder (perlu koneksi internet). Jalankan dan lihat nama pengguna yang muncul di konsol.</p>
  <ul>
    <li><strong>JSON</strong> adalah format teks untuk data; <code>respons.json()</code> mengubahnya menjadi object yang bisa diolah dengan cara pelajaran 4–5.</li>
    <li><code>try/catch</code> wajib ada (tidak hanya untuk <code>fetch</code>, tetapi juga operasi yang rawan error seperti <code>JSON.parse(teks)</code>): jaringan bisa putus, data bisa rusak. Aplikasi yang baik menampilkan pesan, bukan macet.</li>
    <li>Polanya selalu sama: <em>mulai loading → await fetch → simpan data → selesai loading</em>.</li>
  </ul>
  <div class="callout rn"><strong>Di React Native nanti</strong>
  <p><code>fetch</code> tersedia bawaan, sama persis seperti di browser. Kombinasi umumnya: <code>useEffect</code> memanggil fungsi async, hasilnya disimpan ke <code>useState</code>, lalu ditampilkan dengan <code>FlatList</code>.</p></div>`,
          kode: `async function ambilPengguna() {\n  try {\n    const respons = await fetch(\n      "https://jsonplaceholder.typicode.com/users/1"\n    );\n    if (!respons.ok) {\n      throw new Error(\`Server menjawab \${respons.status}\`);\n    }\n    const data = await respons.json();\n    console.log(data.name);\n    console.log(data.email);\n  } catch (error) {\n    console.log("Gagal mengambil data:", error.message);\n  }\n}\n\nambilPengguna();`,
        },
        {
          id: "s5",
          jenis: "latihan",
          judul: "Latihan: fetch dengan try/catch",
          isi: `<p>Latihan ini memakai fungsi <code>ambilDariServer()</code> yang meniru fetch: ia mengembalikan Promise berisi data pengguna. Tugasmu menangani hasilnya dengan pola yang sama seperti fetch sungguhan.</p>`,
          tugas: [
            `Buat <code>async function tampilkanPengguna()</code>.`,
            `Di dalam <code>try</code>: <code>const data = await ambilDariServer();</code> lalu tampilkan <code>data.nama</code> dan <code>data.kota</code>.`,
            `Di dalam <code>catch (error)</code>: tampilkan <code>"Gagal: " + error.message</code>.`,
            `Panggil fungsinya — sudah disiapkan di editor.`,
          ],
          kodeAwal: `// Meniru fetch: Promise berisi data dari "server"\nfunction ambilDariServer() {\n  return new Promise(selesai => {\n    setTimeout(() => selesai({ nama: "Sari", kota: "Batam" }), 400);\n  });\n}\n\n// Buat async function tampilkanPengguna di sini\n\n\ntampilkanPengguna();\n`,
          output: ["Sari", "Batam"],
          pola: [
            { pola: "async\\s+function\\s+tampilkanPengguna", pesan: "Membuat async function tampilkanPengguna" },
            { pola: "try\\s*\\{", pesan: "Memakai blok try" },
            { pola: "await\\s+ambilDariServer\\s*\\(", pesan: "Menunggu data dengan await" },
            { pola: "catch\\s*\\(", pesan: "Menangani kegagalan dengan catch" },
          ],
          petunjuk: `Rangkanya: <code>async function tampilkanPengguna() { try { const data = await ambilDariServer(); ... } catch (error) { ... } }</code>`,
          jawaban: `function ambilDariServer() {\n  return new Promise(selesai => {\n    setTimeout(() => selesai({ nama: "Sari", kota: "Batam" }), 400);\n  });\n}\n\nasync function tampilkanPengguna() {\n  try {\n    const data = await ambilDariServer();\n    console.log(data.nama);\n    console.log(data.kota);\n  } catch (error) {\n    console.log("Gagal: " + error.message);\n  }\n}\n\ntampilkanPengguna();`,
        },
      ],
    },
    {
      id: "react-native",
      judul: "Jembatan ke React Native",
      ringkas: "Melihat semua yang sudah dipelajari dalam satu layar aplikasi.",
      langkah: [
        {
          id: "r1",
          jenis: "materi-teks",
          judul: "Membaca kode React Native pertamamu",
          isi: `<p>Berikut layar React Native sederhana. Kamu belum perlu bisa menulisnya — cukup <strong>baca dan kenali</strong> pola JavaScript di dalamnya. Hampir semuanya sudah kamu latih.</p>
  <pre class="code-static">import { useState } from "react";                       // Pelajaran 6
import { View, Text, Button, StyleSheet } from "react-native";

export default function LayarHitung() {                 // Pelajaran 3 &amp; 6
  const [hitung, setHitung] = useState(0);              // Pelajaran 5: destructuring

  const pesan = hitung === 0                            // Pelajaran 2: ternary
    ? "Belum ditekan"
    : \`Sudah ditekan \${hitung} kali\`;                   // Pelajaran 1: template literal

  return (
    &lt;View style={styles.kotak}&gt;
      &lt;Text style={styles.judul}&gt;{pesan}&lt;/Text&gt;
      &lt;Button
        title="Tambah"
        onPress={() =&gt; setHitung(hitung + 1)}           // Pelajaran 3: arrow function
      /&gt;
    &lt;/View&gt;
  );
}

const styles = StyleSheet.create({                      // Pelajaran 5: object
  kotak: { flex: 1, justifyContent: "center", alignItems: "center" },
  judul: { fontSize: 20, marginBottom: 16 },
});</pre>
  <p>Sintaks mirip HTML di dalam JavaScript itu disebut <strong>JSX</strong>. Kurung kurawal <code>{pesan}</code> artinya "sisipkan nilai JavaScript di sini" — mirip <code>\${...}</code> pada template literal.</p>`,
        },
        {
          id: "r2",
          jenis: "kuis",
          judul: "Kuis: useState",
          pertanyaan: `Pada baris <code>const [hitung, setHitung] = useState(0);</code>, teknik JavaScript apa yang sedang dipakai?`,
          pilihan: ["Spread array", "Destructuring array", "Template literal", "Optional chaining"],
          jawabanBenar: 1,
          penjelasan: `useState mengembalikan array berisi [nilai, fungsi pengubah], dan kita membongkarnya dengan destructuring array — persis seperti membongkar koordinat di pelajaran 5.`,
        },
        {
          id: "r3",
          jenis: "kuis",
          judul: "Kuis: props",
          pertanyaan: `Komponen ditulis <code>const Kartu = ({ nama, harga }) =&gt; ...</code>. Data nama dan harga yang diterima komponen disebut…`,
          pilihan: ["State", "Props", "Promise", "Modul"],
          jawabanBenar: 1,
          penjelasan: `Props adalah data yang dikirim komponen induk ke anak, seperti argumen fungsi. Di dalam komponen, props adalah object yang dibongkar dengan destructuring.`,
        },
        {
          id: "r4",
          jenis: "materi-teks",
          judul: "Tiga konsep baru & langkah berikutnya",
          isi: `<table>
    <tr><th>Konsep</th><th>Artinya</th><th>Fondasi JS-nya</th></tr>
    <tr><td><strong>Komponen</strong></td><td>Fungsi yang mengembalikan tampilan (JSX). Layar dibangun dari komponen kecil yang bisa dipakai ulang.</td><td>Fungsi &amp; arrow function (Pelajaran 3)</td></tr>
    <tr><td><strong>Props</strong></td><td>Data yang dikirim dari komponen induk ke anak, seperti argumen fungsi.</td><td>Object &amp; destructuring (Pelajaran 5)</td></tr>
    <tr><td><strong>State</strong></td><td>Data yang berubah selama aplikasi berjalan; saat berubah, tampilan digambar ulang otomatis.</td><td>Variabel + spread untuk pembaruan (Pelajaran 1 &amp; 5)</td></tr>
  </table>
  <div class="callout tip"><strong>Langkah berikutnya setelah modul ini</strong>
  <p>1) Selesaikan proyek mini dan ujian akhir di jalur ini. 2) Pelajari dasar React (komponen, props, <code>useState</code>, <code>useEffect</code>). 3) Masuk React Native dengan Expo agar bisa langsung mencoba di ponsel.</p></div>`,
        },
      ],
    },
    {
      id: "proyek",
      judul: "Proyek Mini: Daftar Tugas",
      ringkas: "Logika aplikasi daftar tugas — persis yang akan jadi aplikasi React Native pertamamu.",
      langkah: [
        {
          id: "p1",
          jenis: "materi-teks",
          judul: "Spesifikasi proyek",
          isi: `<p>Sebelum membuat tampilannya di React Native, bangun dulu <em>logikanya</em> dalam JavaScript murni. Aplikasi daftar tugas membutuhkan: menambah tugas, menandai selesai, menyaring, mencari, dan menghitung ringkasan.</p>
  <p>Data tugas berbentuk array berisi object:</p>
  <pre class="code-static">let daftarTugas = [
  { id: 1, judul: "Belajar variabel", selesai: true },
  { id: 2, judul: "Latihan array map", selesai: true },
  { id: 3, judul: "Pahami async/await", selesai: false },
];</pre>
  <div class="callout warn"><strong>Syarat penting</strong>
  <p>Semua fungsi harus mengembalikan data <strong>baru</strong> dan tidak mengubah array/object asli. Inilah cara React bekerja: tampilan diperbarui karena datanya diganti versi baru, bukan diubah diam-diam. Pemeriksa otomatis akan menguji syarat ini.</p></div>
  <p>Proyek dibagi dua langkah latihan. Kerjakan berurutan — langkah kedua memakai pola yang sama.</p>`,
        },
        {
          id: "p2",
          jenis: "latihan",
          judul: "Proyek 1/2: tambah & toggle tugas",
          isi: `<p>Lengkapi dua fungsi pertama. Pemeriksa akan memanggil fungsimu dengan data uji dan memastikan data asli tidak berubah.</p>`,
          tugas: [
            `<code>tambahTugas(daftar, judul)</code> — kembalikan array <strong>baru</strong> berisi tugas lama plus tugas baru <code>{ id: Date.now(), judul, selesai: false }</code>. Gunakan spread array.`,
            `<code>toggleSelesai(daftar, id)</code> — kembalikan array baru di mana tugas dengan id tersebut status <code>selesai</code>-nya dibalik. Gunakan <code>map</code>, ternary, dan spread object.`,
          ],
          kodeAwal: `let daftarTugas = [\n  { id: 1, judul: "Belajar variabel", selesai: true },\n  { id: 2, judul: "Latihan array map", selesai: true },\n  { id: 3, judul: "Pahami async/await", selesai: false },\n];\n\n// Lengkapi kedua fungsi ini\nconst tambahTugas = (daftar, judul) => {\n  // kembalikan array baru\n};\n\nconst toggleSelesai = (daftar, id) => {\n  // kembalikan array baru\n};\n\ndaftarTugas = tambahTugas(daftarTugas, "Buat proyek mini");\ndaftarTugas = toggleSelesai(daftarTugas, 3);\nconsole.log(daftarTugas.length);\nconsole.log(daftarTugas[2].selesai);\n`,
          output: ["4", "true"],
          pola: [
            { pola: "\\.\\.\\.daftar", pesan: "Menyalin daftar dengan spread" },
            { pola: "\\.map\\s*\\(", pesan: "Memakai map untuk toggle" },
            { pola: "\\.\\.\\.tugas|\\.\\.\\.t\\b", pesan: "Menyalin object tugas dengan spread" },
          ],
          uji: `;(function(){
  var ok = false;
  try {
    var awal = [{ id: 1, judul: "A", selesai: false }, { id: 2, judul: "B", selesai: true }];
    var ditambah = tambahTugas(awal, "C");
    var ditoggle = toggleSelesai(awal, 1);
    ok = ditambah.length === 3 && ditambah[2].judul === "C" && ditambah[2].selesai === false
      && awal.length === 2
      && ditoggle[0].selesai === true && ditoggle[1].selesai === true
      && awal[0].selesai === false;
  } catch (e) { ok = false; }
  console.log(ok ? "__UJI_LULUS__" : "__UJI_GAGAL__");
})();`,
          petunjuk: `tambahTugas cukup satu baris: kembalikan <code>[...daftar, { id: Date.now(), judul, selesai: false }]</code>. toggleSelesai: <code>daftar.map(tugas =&gt; tugas.id === id ? { ...tugas, selesai: !tugas.selesai } : tugas)</code>.`,
          jawaban: `let daftarTugas = [\n  { id: 1, judul: "Belajar variabel", selesai: true },\n  { id: 2, judul: "Latihan array map", selesai: true },\n  { id: 3, judul: "Pahami async/await", selesai: false },\n];\n\nconst tambahTugas = (daftar, judul) => [\n  ...daftar,\n  { id: Date.now(), judul, selesai: false },\n];\n\nconst toggleSelesai = (daftar, id) =>\n  daftar.map(tugas =>\n    tugas.id === id ? { ...tugas, selesai: !tugas.selesai } : tugas\n  );\n\ndaftarTugas = tambahTugas(daftarTugas, "Buat proyek mini");\ndaftarTugas = toggleSelesai(daftarTugas, 3);\nconsole.log(daftarTugas.length);\nconsole.log(daftarTugas[2].selesai);`,
        },
        {
          id: "p3",
          jenis: "latihan",
          judul: "Proyek 2/2: saring, cari & ringkasan",
          isi: `<p>Lengkapi tiga fungsi terakhir: menyaring berdasarkan status, mencari berdasarkan kata kunci, dan membuat ringkasan.</p>`,
          tugas: [
            `<code>saringTugas(daftar, status)</code> — status <code>"selesai"</code> ambil yang selesai, <code>"belum"</code> ambil yang belum, selain itu kembalikan semua. Gunakan <code>filter</code>.`,
            `<code>cariTugas(daftar, kataKunci)</code> — ambil tugas yang judulnya mengandung kata kunci, tidak peka huruf besar/kecil. Petunjuk: <code>toLowerCase()</code> dan <code>includes()</code>.`,
            `<code>ringkasan(daftar)</code> — kembalikan teks seperti <code>"2 dari 3 tugas selesai"</code>.`,
          ],
          kodeAwal: `const daftarTugas = [\n  { id: 1, judul: "Belajar variabel", selesai: true },\n  { id: 2, judul: "Latihan array map", selesai: true },\n  { id: 3, judul: "Pahami async/await", selesai: false },\n];\n\n// Lengkapi ketiga fungsi ini\nconst saringTugas = (daftar, status) => {\n  // ...\n};\n\nconst cariTugas = (daftar, kataKunci) => {\n  // ...\n};\n\nconst ringkasan = daftar => {\n  // ...\n};\n\nconsole.log(ringkasan(daftarTugas));\nconsole.log(saringTugas(daftarTugas, "belum").length);\nconsole.log(cariTugas(daftarTugas, "ARRAY")[0].judul);\n`,
          output: ["2 dari 3 tugas selesai", "1", "Latihan array map"],
          pola: [
            { pola: "\\.filter\\s*\\(", pesan: "Memakai filter untuk saring/cari" },
            { pola: "toLowerCase", pesan: "Pencarian tidak peka huruf besar/kecil" },
            { pola: "includes", pesan: "Memakai includes untuk mencari kata kunci" },
          ],
          uji: `;(function(){
  var ok = false;
  try {
    var data = [
      { id: 1, judul: "Belajar JS", selesai: true },
      { id: 2, judul: "Belajar React", selesai: false },
      { id: 3, judul: "Olahraga", selesai: false }
    ];
    ok = saringTugas(data, "selesai").length === 1
      && saringTugas(data, "belum").length === 2
      && saringTugas(data, "semua").length === 3
      && cariTugas(data, "belajar").length === 2
      && cariTugas(data, "REACT").length === 1
      && ringkasan(data) === "1 dari 3 tugas selesai";
  } catch (e) { ok = false; }
  console.log(ok ? "__UJI_LULUS__" : "__UJI_GAGAL__");
})();`,
          petunjuk: `saringTugas: dua <code>if</code> dengan filter, lalu <code>return daftar;</code> sebagai bawaan. cariTugas: <code>daftar.filter(t =&gt; t.judul.toLowerCase().includes(kataKunci.toLowerCase()))</code>. ringkasan: hitung yang selesai dengan <code>filter(...).length</code>, lalu rangkai dengan template literal.`,
          jawaban: `const daftarTugas = [\n  { id: 1, judul: "Belajar variabel", selesai: true },\n  { id: 2, judul: "Latihan array map", selesai: true },\n  { id: 3, judul: "Pahami async/await", selesai: false },\n];\n\nconst saringTugas = (daftar, status) => {\n  if (status === "selesai") return daftar.filter(t => t.selesai);\n  if (status === "belum") return daftar.filter(t => !t.selesai);\n  return daftar;\n};\n\nconst cariTugas = (daftar, kataKunci) =>\n  daftar.filter(t =>\n    t.judul.toLowerCase().includes(kataKunci.toLowerCase())\n  );\n\nconst ringkasan = daftar => {\n  const selesai = daftar.filter(t => t.selesai).length;\n  return \`\${selesai} dari \${daftar.length} tugas selesai\`;\n};\n\nconsole.log(ringkasan(daftarTugas));\nconsole.log(saringTugas(daftarTugas, "belum").length);\nconsole.log(cariTugas(daftarTugas, "ARRAY")[0].judul);`,
        },
        {
          id: "p4",
          jenis: "materi-teks",
          judul: "Proyek selesai — tantangan tambahan",
          isi: `<p>Perhatikan <code>toggleSelesai</code> yang kamu tulis: ia menggabungkan <code>map</code> (Pelajaran 4), ternary (Pelajaran 2), dan spread (Pelajaran 5) dalam tiga baris. Di React Native nanti fungsi-fungsi ini persis sama — yang ditambah hanya tampilannya dan <code>useState</code> untuk menyimpan <code>daftarTugas</code>.</p>
  <h4>Tantangan tambahan (kerjakan di editor favoritmu)</h4>
  <ul>
    <li>Tambahkan fungsi <code>hapusTugas(daftar, id)</code> memakai <code>filter</code>.</li>
    <li>Tambahkan properti <code>prioritas</code> ("tinggi"/"rendah") dan fungsi mengurutkan prioritas tinggi di atas. Petunjuk: <code>[...daftar].sort(...)</code>.</li>
    <li>Simpan dan muat data sebagai JSON: <code>JSON.stringify(daftar)</code> dan <code>JSON.parse(teks)</code> — bekal untuk penyimpanan lokal di aplikasi.</li>
  </ul>
  <p>Terakhir: ujian akhir untuk memastikan fondasimu kuat sebelum masuk React.</p>`,
        },
      ],
    },
    {
      id: "ujian",
      judul: "Latihan Kuis Penutup (10 Soal)",
      ringkas: "Sepuluh soal latihan penutup sebelum masuk ke Ujian Akhir 20 soal.",
      langkah: [
        {
          id: "q1",
          jenis: "kuis",
          judul: "Soal 1 dari 10",
          pertanyaan: `Manakah deklarasi yang tepat untuk nilai yang tidak akan berubah?`,
          pilihan: [
            `<code>var nama = "Sari"</code>`,
            `<code>const nama = "Sari"</code>`,
            `<code>let nama == "Sari"</code>`,
            `<code>nama := "Sari"</code>`,
          ],
          jawabanBenar: 1,
          penjelasan: `const untuk nilai tetap; let hanya jika nilainya memang berubah.`,
        },
        {
          id: "q2",
          jenis: "kuis",
          judul: "Soal 2 dari 10",
          pertanyaan: `Apa hasil dari <code>"5" === 5</code>?`,
          pilihan: [`<code>true</code>`, `<code>false</code>`, `<code>"55"</code>`, `Error`],
          jawabanBenar: 1,
          penjelasan: `=== membandingkan nilai dan tipe. String "5" berbeda tipe dari number 5.`,
        },
        {
          id: "q3",
          jenis: "kuis",
          judul: "Soal 3 dari 10",
          pertanyaan: `<code>const label = stok &gt; 0 ? "Ada" : "Habis";</code> — jika stok = 0, label berisi…`,
          pilihan: [`"Ada"`, `"Habis"`, `<code>0</code>`, `<code>undefined</code>`],
          jawabanBenar: 1,
          penjelasan: `Kondisi stok > 0 salah, jadi diambil nilai setelah tanda titik dua.`,
        },
        {
          id: "q4",
          jenis: "kuis",
          judul: "Soal 4 dari 10",
          pertanyaan: `Manakah arrow function yang benar untuk menggandakan angka?`,
          pilihan: [
            `<code>const f = n =&gt; n * 2</code>`,
            `<code>const f = (n) -&gt; n * 2</code>`,
            `<code>const f = n =&gt; { n * 2 }</code>`,
            `<code>function f =&gt; n * 2</code>`,
          ],
          jawabanBenar: 0,
          penjelasan: `Satu parameter boleh tanpa kurung, dan tanpa kurung kurawal hasilnya langsung di-return. Pilihan ketiga salah karena kurung kurawal tanpa return menghasilkan undefined.`,
        },
        {
          id: "q5",
          jenis: "kuis",
          judul: "Soal 5 dari 10",
          pertanyaan: `Method array apa yang dipakai untuk mengubah setiap item menjadi bentuk baru?`,
          pilihan: [`<code>filter</code>`, `<code>find</code>`, `<code>map</code>`, `<code>push</code>`],
          jawabanBenar: 2,
          penjelasan: `map mengubah setiap item; filter menyaring, find mengambil satu item pertama yang cocok.`,
        },
        {
          id: "q6",
          jenis: "kuis",
          judul: "Soal 6 dari 10",
          pertanyaan: `<code>const { nama, harga } = produk;</code> — teknik ini disebut…`,
          pilihan: ["Spread", "Destructuring", "Template literal", "Chaining"],
          jawabanBenar: 1,
          penjelasan: `Destructuring membongkar properti object menjadi variabel tersendiri.`,
        },
        {
          id: "q7",
          jenis: "kuis",
          judul: "Soal 7 dari 10",
          pertanyaan: `Cara benar memperbarui object tanpa mengubah data asli adalah…`,
          pilihan: [
            `<code>pengguna.nama = "Baru"</code>`,
            `<code>const baru = { ...pengguna, nama: "Baru" }</code>`,
            `<code>const baru = pengguna; baru.nama = "Baru"</code>`,
            `<code>delete pengguna.nama</code>`,
          ],
          jawabanBenar: 1,
          penjelasan: `Spread membuat object baru. Pilihan ketiga hanya menyalin referensi, jadi data asli ikut berubah.`,
        },
        {
          id: "q8",
          jenis: "kuis",
          judul: "Soal 8 dari 10",
          pertanyaan: `Baris <code>import { View, Text } from "react-native";</code> menunjukkan View dan Text adalah…`,
          pilihan: ["Export default", "Export bernama", "Variabel global", "Komponen bawaan browser"],
          jawabanBenar: 1,
          penjelasan: `Kurung kurawal pada import berarti export bernama; namanya harus sama persis.`,
        },
        {
          id: "q9",
          jenis: "kuis",
          judul: "Soal 9 dari 10",
          pertanyaan: `Kenapa <code>fetch</code> perlu <code>await</code>?`,
          pilihan: [
            "Agar kode lebih singkat",
            "Karena hasilnya (Promise) baru tersedia setelah data tiba dari jaringan",
            "Karena fetch hanya jalan di fungsi async",
            "Agar tidak perlu try/catch",
          ],
          jawabanBenar: 1,
          penjelasan: `fetch mengembalikan Promise. await menunggu hasilnya, dan try/catch tetap perlu untuk menangani kegagalan.`,
        },
        {
          id: "q10",
          jenis: "kuis",
          judul: "Soal 10 dari 10",
          pertanyaan: `Di React Native, menampilkan daftar produk dari array data umumnya memakai…`,
          pilihan: [
            "Perulangan while yang mencetak teks",
            "map atau FlatList",
            "document.querySelector",
            "alert untuk setiap item",
          ],
          jawabanBenar: 1,
          penjelasan: `map mengubah data menjadi komponen; FlatList adalah komponen daftar bawaan React Native yang efisien.`,
        },
      ],
    },
  ],
};

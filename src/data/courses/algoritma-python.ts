import type { CourseDefinition } from "@/types/course";
import { algoritmaPythonExamQuestions } from "@/data/exams/algoritma-python-exam";

export const algoritmaPythonCourse: CourseDefinition = {
  id: "algoritma-python",
  slug: "algoritma-python",
  title: "Algoritma & Pemrograman Python",
  subtitle: "Logika algoritmik, flowchart, pseudocode, hingga pemrograman terstruktur",
  description:
    "Belajar berpikir komputasional dari nol: menyusun alur flowchart & pseudocode, lalu mengimplementasikannya ke Python 3 (variabel, I/O, percabangan, perulangan, list 1D/2D, fungsi, rekursi, file CSV, hingga proyek mini).",
  language: "python",
  levelLabel: "Semester 1 · 15 Pelajaran",
  estimatedMeetings: "±14 pertemuan",
  accentColor: "#2563eb",
  badgeText: "PY",
  topics: ["Flowchart & Pseudocode", "Kontrol & List", "Fungsi & CSV"],
  roadmap: [
    "1 · Konsep & Notasi",
    "2 · Python & Kontrol",
    "3 · List & Fungsi",
    "4 · File CSV & Proyek",
  ],
  examQuestions: algoritmaPythonExamQuestions,
  glossary: [
    { term: "Algoritma", meaning: "Urutan langkah logis, terbatas, dan pasti untuk menyelesaikan suatu masalah." },
    { term: "IPO", meaning: "Pola Input → Process → Output pada hampir semua sistem perangkat lunak." },
    { term: "Flowchart", meaning: "Diagram alir visual yang menggambarkan urutan instruksi dan cabang keputusan." },
    { term: "Pseudocode", meaning: "Notasi teks terstruktur mirip kode yang netral bahasa pemrograman." },
    { term: "Dry Run", meaning: "Menelusuri nilai variabel baris demi baris secara manual sebelum dijalankan komputer." },
    { term: "Type Casting", meaning: "Mengubah tipe data secara eksplisit, misalnya int(...) atau float(...) dari input()." },
    { term: "Accumulator", meaning: "Variabel penampung hasil penjumlahan atau agregasi bertahap di dalam perulangan." },
    { term: "List (1D / 2D)", meaning: "Struktur data berurutan di Python; list bersarang membentuk tabel baris × kolom." },
    { term: "Rekursi", meaning: "Fungsi yang memanggil dirinya sendiri dengan base case agar berhenti." },
    { term: "CSV", meaning: "Comma-Separated Values — format teks sederhana untuk menyimpan data tabel." },
  ],
  readiness: [
    {
      judul: "Notasi algoritma (Flowchart & Pseudocode)",
      bisa: "Menyusun alur IPO dengan simbol flowchart yang tepat dan menerjemahkannya ke pseudocode.",
      langkah: ["ap6", "ap9"],
    },
    {
      judul: "Tipe data, operator & I/O Python",
      bisa: "Menggunakan int, float, str, bool, operator // dan %, konversi input(), serta f-string.",
      langkah: ["ap11", "ap14"],
    },
    {
      judul: "Percabangan & validasi masukan",
      bisa: "Menyusun if/elif/else, match-case, validasi batas, dan try-except ValueError.",
      langkah: ["ap17", "ap20"],
    },
    {
      judul: "Perulangan tunggal & bersarang",
      bisa: "Menggunakan for/while, break/continue, serta nested loop untuk pola dan data bertingkat.",
      langkah: ["ap23", "ap26"],
    },
    {
      judul: "List 1D, matriks 2D, fungsi & rekursi",
      bisa: "Mengolah daftar dan matriks, memecah logika ke fungsi modular dengan return, serta menulis rekursi.",
      langkah: ["ap29", "ap32", "ap35", "ap38"],
    },
    {
      judul: "File I/O CSV & proyek mini UMKM",
      bisa: "Membaca berkas CSV dengan with open(...) dan mengintegrasikannya dalam program terstruktur.",
      langkah: ["ap41", "ap44"],
    },
  ],
  lessons: [
    {
      id: "alg-konsep",
      judul: "Konsep Algoritma, Program & Siklus Pengembangan",
      ringkas: "Memahami perbedaan algoritma dan program, pola IPO, jenis error, dan program Python pertama.",
      langkah: [
        {
          id: "ap1",
          jenis: "materi-teks",
          judul: "Algoritma, IPO & Siklus Pengembangan",
          isi: `<p><strong>Algoritma</strong> adalah urutan langkah logis, sistematis, dan pasti untuk menyelesaikan masalah — jauh sebelum kita mengetik satu baris kode pun. <strong>Program</strong> adalah wujud algoritma tersebut dalam bahasa yang dipahami komputer (seperti Python).</p>
  <ul>
    <li><strong>Pola IPO (Input → Process → Output)</strong>: hampir seluruh sistem informasi menerima masukan (<em>Input</em>), mengolahnya (<em>Process</em>), lalu menyajikan keluaran (<em>Output</em>).</li>
    <li><strong>Siklus Pengembangan Program</strong>: analisis kebutuhan → desain algoritma → penulisan kode (<em>coding</em>) → pengujian &amp; <em>debugging</em> → perbaikan.</li>
    <li><strong>Tiga Jenis Error</strong>: <em>Syntax error</em> (salah aturan bahasa, program gagal jalan), <em>Runtime error</em> (error saat berjalan, mis. bagi dengan nol), dan <em>Logic error</em> (program jalan tanpa crash, tetapi hasil perhitungannya keliru).</li>
    <li><strong>AI Coding Assistant</strong>: alat bantu seperti Copilot boleh dipakai sebagai asisten belajar, tetapi mahasiswa tetap wajib memahami logika, batas uji, dan verifikasi hasilnya sendiri.</li>
  </ul>`,
        },
        {
          id: "ap2",
          jenis: "materi",
          fileName: "halo.py",
          judul: "Teaser: Program Python Pertamamu",
          isi: `<p>Sebagai gambaran awal dari pola <strong>Input → Process → Output</strong>, perhatikan kode Python berikut yang menghitung subtotal belanja tanpa perlu aturan penulisan rumit.</p>
  <p>Tekan <strong>Jalankan Contoh</strong> untuk melihat Piston mengeksekusi kode Python 3 langsung di server.</p>`,
          kode: `harga = 50000\njumlah = 3\nsubtotal = harga * jumlah\nprint("Subtotal:", subtotal)`,
        },
        {
          id: "ap3",
          jenis: "kuis",
          judul: "Kuis: Mengenali Jenis Error",
          pertanyaan: `Seorang mahasiswa menulis <code>luas = panjang + lebar</code> padahal seharusnya <code>panjang * lebar</code>. Program berjalan lancar tanpa pesan merah, tetapi angkanya salah. Error jenis apa ini?`,
          pilihan: [
            "Syntax error",
            "Runtime error",
            "Logic error",
            "Indentation error",
          ],
          jawabanBenar: 2,
          penjelasan: `Logic error terjadi ketika sintaks valid dan program tidak crash, tetapi rumus atau alur logikanya menghasilkan keluaran yang salah.`,
        },
      ],
    },
    {
      id: "alg-flowchart",
      judul: "Flowchart: Simbol, Alur & Studi Kasus",
      ringkas: "Membaca dan menyusun diagram alir dengan simbol baku sebelum menulis kode.",
      langkah: [
        {
          id: "ap4",
          jenis: "materi-teks",
          judul: "Simbol Baku Flowchart & Aturan Alur",
          isi: `<p><strong>Flowchart</strong> adalah representasi visual dari algoritma untuk memetakan alur sebelum ngoding:</p>
  <ul>
    <li><strong>Terminator (Oval)</strong>: menandai titik <code>Mulai</code> dan <code>Selesai</code>.</li>
    <li><strong>Input / Output (Jajar Genjang)</strong>: membaca masukan pengguna atau menampilkan hasil.</li>
    <li><strong>Process (Persegi Panjang)</strong>: langkah pengolahan data atau rumus perhitungan.</li>
    <li><strong>Decision (Belah Ketupat)</strong>: memeriksa kondisi Ya/Tidak (wajib memiliki dua cabang alur keluar).</li>
    <li><strong>Flowline (Panah)</strong>: menunjukkan arah aliran eksekusi langkah demi langkah tanpa panah yang menggantung.</li>
  </ul>
  <pre class="code-static">[MULAI] (Terminator)
   ↓
/ INPUT harga, jumlah / (Jajar genjang)
   ↓
[ total = harga * jumlah ] (Process)
   ↓
/ OUTPUT total / (Jajar genjang)
   ↓
[SELESAI] (Terminator)</pre>`,
        },
        {
          id: "ap5",
          jenis: "kuis",
          judul: "Kuis: Simbol Flowchart",
          pertanyaan: `Pada sebuah sistem transaksi, kita perlu memeriksa apakah <code>total >= 100000</code> sebelum menentukan diskon. Simbol flowchart apa yang wajib dipakai?`,
          pilihan: [
            "Terminator (oval)",
            "Process (persegi panjang)",
            "Decision (belah ketupat)",
            "Input/Output (jajar genjang)",
          ],
          jawabanBenar: 2,
          penjelasan: `Decision (belah ketupat) selalu dipakai saat program mengevaluasi kondisi boolean yang bercabang (Ya/Tidak).`,
        },
        {
          id: "ap6",
          jenis: "latihan-teks",
          fileName: "flowchart.txt",
          judul: "Latihan: Susun Langkah Flowchart Luas Persegi Panjang",
          isi: `<p>Susun urutan langkah flowchart yang benar untuk menghitung <strong>luas persegi panjang</strong> dengan format teks berurutan dari atas ke bawah.</p>`,
          tugas: [
            `Baris 1: mulai dengan Terminator <code>MULAI</code>.`,
            `Baris 2: langkah <code>INPUT panjang, lebar</code>.`,
            `Baris 3: langkah <code>PROCESS luas = panjang * lebar</code>.`,
            `Baris 4: langkah <code>OUTPUT luas</code>, lalu akhiri dengan <code>SELESAI</code>.`,
          ],
          kodeAwal: `# Susun 5 baris langkah flowchart di bawah ini\n`,
          pola: [
            { pola: "mulai", pesan: "Diawali dengan Terminator MULAI", flags: "i" },
            { pola: "input\\s+panjang\\s*,\\s*lebar", pesan: "Memiliki langkah INPUT panjang, lebar", flags: "i" },
            { pola: "(process\\s+)?luas\\s*(=|<-|←)\\s*panjang\\s*\\*\\s*lebar", pesan: "Memiliki proses perhitungan luas = panjang * lebar", flags: "i" },
            { pola: "output\\s+luas", pesan: "Memiliki langkah OUTPUT luas", flags: "i" },
            { pola: "selesai", pesan: "Diakhiri dengan Terminator SELESAI", flags: "i" },
            { pola: "mulai[\\s\\S]+input[\\s\\S]+luas\\s*(=|<-|←)[\\s\\S]+output\\s+luas[\\s\\S]+selesai", pesan: "Urutan langkah sesuai alur IPO (Mulai → Input → Process → Output → Selesai)", flags: "i" },
          ],
          petunjuk: `Tulis lima baris berurutan:\nMULAI\nINPUT panjang, lebar\nPROCESS luas = panjang * lebar\nOUTPUT luas\nSELESAI`,
          jawaban: `MULAI\nINPUT panjang, lebar\nPROCESS luas = panjang * lebar\nOUTPUT luas\nSELESAI`,
        },
      ],
    },
    {
      id: "alg-pseudocode",
      judul: "Pseudocode & Dry Run",
      ringkas: "Menerjemahkan flowchart ke notasi teks terstruktur dan menguji alurnya dengan dry run.",
      langkah: [
        {
          id: "ap7",
          jenis: "materi-teks",
          judul: "Notasi Pseudocode & Teknik Dry Run",
          isi: `<p><strong>Pseudocode</strong> menjembatani flowchart menuju kode Python menggunakan kata kunci teks yang jelas dan konsisten dengan diagram alirnya:</p>
  <pre class="code-static">BEGIN
    INPUT belanja
    IF belanja >= 200000 THEN
        diskon ← belanja * 0.1
    ELSE
        diskon ← 0
    ENDIF
    bayar ← belanja - diskon
    OUTPUT bayar
END</pre>
  <p>Sebelum menulis kode program, lakukan <strong>Dry Run (Desk Checking)</strong>: telusuri nilai setiap variabel baris demi baris menggunakan data uji kertas (misal <code>belanja = 250000</code> → <code>diskon = 25000</code> → <code>bayar = 225000</code>).</p>`,
        },
        {
          id: "ap8",
          jenis: "kuis",
          judul: "Kuis: Dry Run Pseudocode",
          pertanyaan: `Jika pada pseudocode di materi diberi masukan <code>belanja = 150000</code>, berapakah nilai <code>bayar</code> saat <code>OUTPUT bayar</code> dieksekusi?`,
          pilihan: ["135000", "150000", "15000", "0"],
          jawabanBenar: 1,
          penjelasan: `Karena 150000 < 200000, cabang ELSE berjalan sehingga diskon = 0 dan bayar tetap 150000.`,
        },
        {
          id: "ap9",
          jenis: "latihan-teks",
          fileName: "kelulusan.txt",
          judul: "Latihan: Tulis Pseudocode Penentuan Kelulusan",
          isi: `<p>Terjemahkan aturan kelulusan berikut ke dalam notasi pseudocode lengkap dengan blok <code>BEGIN ... END</code>.</p>`,
          tugas: [
            `Buka dengan <code>BEGIN</code> dan baca masukan <code>INPUT nilai</code>.`,
            `Buat kondisi <code>IF nilai &gt;= 60 THEN</code> untuk menampilkan <code>OUTPUT "Lulus"</code>.`,
            `Tambahkan cabang <code>ELSE</code> untuk menampilkan <code>OUTPUT "Belum Lulus"</code>, tutup dengan <code>ENDIF</code> dan <code>END</code>.`,
          ],
          kodeAwal: `BEGIN\n  \nEND`,
          pola: [
            { pola: "begin[\\s\\S]+end", pesan: "Dibungkus blok BEGIN dan END", flags: "i" },
            { pola: "input\\s+nilai", pesan: "Membaca masukan INPUT nilai", flags: "i" },
            { pola: "if\\s+nilai\\s*>=\\s*60\\s+then", pesan: "Memeriksa syarat IF nilai >= 60 THEN", flags: "i" },
            { pola: "output\\s+[\"']?lulus[\"']?", pesan: "Menampilkan OUTPUT \"Lulus\" pada cabang benar", flags: "i" },
            { pola: "else[\\s\\S]+output\\s+[\"']?belum\\s+lulus[\"']?", pesan: "Memiliki ELSE dengan OUTPUT \"Belum Lulus\"", flags: "i" },
            { pola: "endif", pesan: "Menutup cabang dengan ENDIF", flags: "i" },
          ],
          petunjuk: `Isi di antara BEGIN dan END:\nINPUT nilai\nIF nilai >= 60 THEN\n    OUTPUT "Lulus"\nELSE\n    OUTPUT "Belum Lulus"\nENDIF`,
          jawaban: `BEGIN\n    INPUT nilai\n    IF nilai >= 60 THEN\n        OUTPUT "Lulus"\n    ELSE\n        OUTPUT "Belum Lulus"\n    ENDIF\nEND`,
        },
      ],
    },
    {
      id: "alg-python-dasar",
      judul: "Python Dasar: Tipe Data, Variabel & Operator",
      ringkas: "Mengenal 4 tipe data dasar, penamaan snake_case, konstanta ALL_CAPS, dan operator hitung.",
      langkah: [
        {
          id: "ap10",
          jenis: "materi",
          fileName: "dasar.py",
          judul: "Tipe Data, Variabel, Konstanta & Operator",
          isi: `<p>Python mengenal 4 tipe data dasar yang bisa dicek dengan fungsi <code>type()</code>:</p>
  <ul>
    <li><code>int</code> (bilangan bulat: <code>25</code>), <code>float</code> (desimal: <code>3.85</code>), <code>str</code> (teks: <code>"25"</code>), dan <code>bool</code> (<code>True</code> / <code>False</code>).</li>
    <li><strong>Variabel &amp; Konstanta</strong>: pakai penamaan <code>snake_case</code> (misal <code>total_belanja</code>) untuk variabel, dan konvensi huruf kapital <code>ALL_CAPS</code> (misal <code>PAJAK = 0.11</code>) untuk konstanta.</li>
    <li><strong>Operator Aritmatika Penting</strong>: <code>+</code>, <code>-</code>, <code>*</code>, <code>**</code> (pangkat), <code>/</code> (pembagian hasil <code>float</code>), <code>//</code> (pembagian bulat <em>floor</em>), dan <code>%</code> (sisa bagi / <em>modulo</em>).</li>
    <li><strong>Operator Relasi &amp; Logika</strong>: <code>==, !=, &gt;, &lt;, &gt;=, &lt;=</code> serta <code>and</code>, <code>or</code>, <code>not</code>.</li>
  </ul>`,
          kode: `HARGA_UNIT = 15000\njumlah = 3\ntotal = HARGA_UNIT * jumlah\n\nprint("Tipe total:", type(total))\nprint("17 / 5 =", 17 / 5)\nprint("17 // 5 =", 17 // 5)\nprint("17 % 5 =", 17 % 5)`,
        },
        {
          id: "ap11",
          jenis: "latihan",
          fileName: "operator.py",
          judul: "Latihan: Hitung Paket Barang dengan // dan %",
          isi: `<p>Sebuah gudang mengemas <code>total_buku = 47</code> buku ke dalam kardus berisi <code>KAPASITAS_KARDUS = 12</code> buku per kardus.</p>`,
          tugas: [
            `Buat konstanta <code>KAPASITAS_KARDUS = 12</code> dan variabel <code>total_buku = 47</code>.`,
            `Hitung jumlah kardus penuh ke variabel <code>kardus_penuh</code> memakai operator pembagian bulat <code>//</code>.`,
            `Hitung sisa buku ke variabel <code>sisa_buku</code> memakai operator modulo <code>%</code>, lalu cetak dua baris: nilai <code>kardus_penuh</code> dan nilai <code>sisa_buku</code>.`,
          ],
          kodeAwal: `KAPASITAS_KARDUS = 12\ntotal_buku = 47\n\n# Hitung kardus_penuh dan sisa_buku di bawah ini\n`,
          output: ["3", "11"],
          pola: [
            { pola: "KAPASITAS_KARDUS\\s*=\\s*12", pesan: "Mendefinisikan konstanta KAPASITAS_KARDUS = 12" },
            { pola: "//", pesan: "Menggunakan operator pembagian bulat //" },
            { pola: "%", pesan: "Menggunakan operator sisa bagi %" },
          ],
          uji: `try:\n    assert kardus_penuh == 47 // 12\n    assert sisa_buku == 47 % 12\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Tulis <code>kardus_penuh = total_buku // KAPASITAS_KARDUS</code> dan <code>sisa_buku = total_buku % KAPASITAS_KARDUS</code>, lalu <code>print(kardus_penuh)</code> dan <code>print(sisa_buku)</code>.`,
          jawaban: `KAPASITAS_KARDUS = 12\ntotal_buku = 47\n\nkardus_penuh = total_buku // KAPASITAS_KARDUS\nsisa_buku = total_buku % KAPASITAS_KARDUS\n\nprint(kardus_penuh)\nprint(sisa_buku)`,
        },
        {
          id: "ap12",
          jenis: "kuis",
          judul: "Kuis: Tipe Data dan Operator Pembagian",
          pertanyaan: `Berapakah hasil dari <code>10 // 4</code> di Python?`,
          pilihan: ["2.5", "2", "3", '"2"'],
          jawabanBenar: 1,
          penjelasan: `Operator // membagi dua bilangan dan membulatkan ke bawah menjadi bilangan bulat (10 // 4 = 2).`,
        },
      ],
    },
    {
      id: "alg-io",
      judul: "Input/Output, f-string & Pengujian Program",
      ringkas: "Membaca input dengan type casting, memformat output rapi, dan memverifikasi hasil uji.",
      langkah: [
        {
          id: "ap13",
          jenis: "materi",
          fileName: "io_demo.py",
          judul: "input(), Type Casting & f-string",
          isi: `<p>Fungsi <code>input()</code> <strong>selalu mengembalikan string (<code>str</code>)</strong>. Jika pengguna mengetik angka dan ingin dihitung, kamu wajib membungkusnya dengan <code>int(...)</code> atau <code>float(...)</code>.</p>
  <p>Untuk output yang rapi dan mudah dibaca, gunakan <strong>f-string</strong> (<code>f"Teks {variabel}"</code>). Selain itu, biasakan menguji program dengan membandingkan hasil aktual (<em>actual output</em>) terhadap hasil yang diharapkan (<em>expected output</em>) baik untuk kasus normal maupun nilai ekstrem.</p>`,
          stdin: "Pulpen\n5000\n4\n",
          kode: `nama = input()\nharga = int(input())\njml = int(input())\ntotal = harga * jml\nprint(f"{nama}: Rp{total}")`,
        },
        {
          id: "ap14",
          jenis: "latihan",
          fileName: "kasir_io.py",
          judul: "Latihan: Baca Input & Cetak Struk f-string",
          isi: `<p>Buat program kasir sederhana yang membaca data barang dari input standar (<code>stdin</code>) lalu mencetak total harganya memakai <code>f-string</code>.</p>`,
          stdin: "Buku Python\n25000\n4\n",
          tugas: [
            `Baca <code>nama_barang = input()</code>, <code>harga = int(input())</code>, dan <code>qty = int(input())</code> secara berurutan.`,
            `Hitung <code>total = harga * qty</code>.`,
            `Cetak tepat satu baris menggunakan <code>f-string</code> dengan format: <code>Buku Python: Rp100000</code>.`,
          ],
          kodeAwal: `# Baca nama_barang, harga, dan qty menggunakan input()\n`,
          output: ["Buku Python: Rp100000"],
          pola: [
            { pola: "input\\s*\\(", pesan: "Menggunakan fungsi input()" },
            { pola: "int\\s*\\(", pesan: "Melakukan konversi angka dengan int()" },
            { pola: "f[\"'][^\"']*\\{", pesan: "Memformat keluaran memakai f-string" },
          ],
          uji: `try:\n    assert isinstance(harga, int) and isinstance(qty, int)\n    assert total == harga * qty\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Baca tiga baris input secara berurutan (<code>nama_barang = input()</code>, <code>harga = int(input())</code>, <code>qty = int(input())</code>), lalu <code>print(f"{nama_barang}: Rp{total}")</code>.`,
          jawaban: `nama_barang = input()\nharga = int(input())\nqty = int(input())\ntotal = harga * qty\nprint(f"{nama_barang}: Rp{total}")`,
        },
        {
          id: "ap15",
          jenis: "kuis",
          judul: "Kuis: Jebakan input()",
          pertanyaan: `Jika pengguna mengetik <code>10</code> lalu program menjalankan <code>x = input(); print(x * 2)</code> tanpa <code>int()</code>, apa yang dicetak Python?`,
          pilihan: ["20", '"1010" (teks diulang dua kali)', "Error sintaks", "0"],
          jawabanBenar: 1,
          penjelasan: `Karena input() menghasilkan string "10", operator * pada string mengulang teks sebanyak 2 kali menjadi "1010".`,
        },
      ],
    },
    {
      id: "alg-branch-dasar",
      judul: "Percabangan Dasar: if/elif/else, Nested & match-case",
      ringkas: "Mengambil keputusan jalur program berdasarkan syarat logika dan aturan indentasi.",
      langkah: [
        {
          id: "ap16",
          jenis: "materi",
          fileName: "cabang.py",
          judul: "if/elif/else, = vs ==, Indentasi & match-case",
          isi: `<p>Percabangan memilih blok kode berdasarkan kondisi bernilai <code>True</code> atau <code>False</code>:</p>
  <ul>
    <li><strong>Jebakan <code>=</code> vs <code>==</code></strong>: tanda <code>=</code> mengisi nilai ke variabel (<em>assignment</em>), sedangkan <code>==</code> membandingkan kesamaan nilai.</li>
    <li><strong>Indentasi</strong>: isi blok di bawah <code>if</code>, <code>elif</code>, <code>else</code> wajib menjorok masuk secara konsisten (4 spasi atau tab), bila tidak muncul <code>IndentationError</code>.</li>
    <li><strong>Urutan Kondisi</strong>: Python berhenti pada cabang pertama yang <code>True</code>. Urutkan rentang dari nilai tertinggi ke terendah.</li>
    <li><strong><code>match-case</code></strong> (Python 3.10+): cocok untuk memilih menu diskrit seperti kode layanan, dengan <code>case _:</code> sebagai cabang bawaan (<em>default</em>).</li>
  </ul>`,
          kode: `nilai = 82\nif nilai >= 85:\n    predikat = "A"\nelif nilai >= 70:\n    predikat = "B"\nelse:\n    predikat = "C"\nprint("Predikat:", predikat)\n\nmenu = 2\nmatch menu:\n    case 1:\n        print("Cek Saldo")\n    case 2:\n        print("Tarik Tunai")\n    case _:\n        print("Menu tidak dikenal")`,
        },
        {
          id: "ap17",
          jenis: "latihan",
          fileName: "nilai_if.py",
          judul: "Latihan: Fungsi kategori_nilai dengan if-elif-else",
          isi: `<p>Buat fungsi <code>kategori_nilai(skor)</code> yang mengklasifikasikan skor mahasiswa secara tepat.</p>`,
          tugas: [
            `Definisikan <code>def kategori_nilai(skor):</code> menggunakan <code>if</code>, <code>elif</code>, dan <code>else</code>.`,
            `Kembalikan <code>"Sangat Baik"</code> jika <code>skor >= 85</code>, <code>"Lulus"</code> jika <code>skor >= 60</code>, dan <code>"Mengulang"</code> selain itu.`,
            `Panggil dan cetak hasil <code>kategori_nilai(75)</code>.`,
          ],
          kodeAwal: `def kategori_nilai(skor):\n    # Tulis if / elif / else di sini\n    pass\n\nprint(kategori_nilai(75))`,
          output: ["Lulus"],
          pola: [
            { pola: "def\\s+kategori_nilai\\s*\\(\\s*skor\\s*\\)\\s*:", pesan: "Mendefinisikan fungsi kategori_nilai(skor)" },
            { pola: "\\bif\\b[\\s\\S]*\\belif\\b[\\s\\S]*\\belse\\s*:", pesan: "Menggunakan struktur if / elif / else" },
          ],
          uji: `try:\n    assert kategori_nilai(90) == "Sangat Baik"\n    assert kategori_nilai(85) == "Sangat Baik"\n    assert kategori_nilai(84) == "Lulus"\n    assert kategori_nilai(60) == "Lulus"\n    assert kategori_nilai(59) == "Mengulang"\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Periksa syarat tertinggi dulu: <code>if skor >= 85: return "Sangat Baik"</code> lalu <code>elif skor >= 60: return "Lulus"</code> lalu <code>else: return "Mengulang"</code>.`,
          jawaban: `def kategori_nilai(skor):\n    if skor >= 85:\n        return "Sangat Baik"\n    elif skor >= 60:\n        return "Lulus"\n    else:\n        return "Mengulang"\n\nprint(kategori_nilai(75))`,
        },
        {
          id: "ap18",
          jenis: "kuis",
          judul: "Kuis: Urutan Cabang if-elif",
          pertanyaan: `Jika seorang programmer menulis <code>if skor >= 60: return "Lulus"</code> di atas <code>elif skor >= 85: return "Sangat Baik"</code>, apa hasil pemanggilan dengan <code>skor = 95</code>?`,
          pilihan: ['"Sangat Baik"', '"Lulus"', '"Mengulang"', "Error"],
          jawabanBenar: 1,
          penjelasan: `Karena 95 >= 60 sudah True pada cabang pertama, Python langsung menjalankan cabang itu dan tidak pernah mengecek elif di bawahnya.`,
        },
      ],
    },
    {
      id: "alg-branch-validasi",
      judul: "Percabangan Bertingkat & Validasi Input",
      ringkas: "Menjaga program dari input ilegal dengan validasi rentang dan try-except.",
      langkah: [
        {
          id: "ap19",
          jenis: "materi",
          fileName: "validasi.py",
          judul: "Validasi Berlapis & try ... except ValueError",
          isi: `<p>Program nyata harus menolak input yang tidak masuk akal sebelum menghitung rumus bisnis (misal harga negatif atau jumlah nol):</p>
  <ul>
    <li><strong>Guard / Validasi Awal</strong>: cek syarat tidak valid di paling atas (<code>if total <= 0: ...</code>).</li>
    <li><strong>Percabangan Bertingkat (<em>Nested if</em> / Gabungan <code>and</code>)</strong>: mengevaluasi kombinasi syarat, misalnya status keanggotaan dan minimum belanja.</li>
    <li><strong><code>try ... except ValueError</code></strong>: menangkap kesalahan konversi angka saat pengguna memasukkan teks bukan angka sehingga program tidak crash.</li>
  </ul>`,
          kode: `teks = "abc"\ntry:\n    angka = int(teks)\n    print("Angka valid:", angka)\nexcept ValueError:\n    print("Harus berupa bilangan bulat!")`,
        },
        {
          id: "ap20",
          jenis: "latihan",
          fileName: "diskon_validasi.py",
          judul: "Latihan: Validasi & Kalkulasi Diskon Bertingkat",
          isi: `<p>Buat fungsi <code>hitung_bayar(total, is_member)</code> yang memvalidasi belanja dan memberi diskon sesuai tier keanggotaan.</p>`,
          tugas: [
            `Jika <code>total <= 0</code>, kembalikan <code>"Input tidak valid"</code>.`,
            `Jika <code>total >= 200000</code> dan <code>is_member</code> bernilai <code>True</code>, beri diskon 15% (<code>total * 0.85</code>).`,
            `Jika <code>total >= 200000</code> dan bukan member, beri diskon 10% (<code>total * 0.9</code>); selain itu kembalikan <code>total</code> tanpa diskon.`,
            `Cetak hasil <code>int(hitung_bayar(200000, True))</code>.`,
          ],
          kodeAwal: `def hitung_bayar(total, is_member):\n    # 1. Validasi total <= 0\n    # 2. Cek member & batas minimal 200000\n    pass\n\nprint(int(hitung_bayar(200000, True)))`,
          output: ["170000"],
          pola: [
            { pola: "def\\s+hitung_bayar\\s*\\(", pesan: "Mendefinisikan fungsi hitung_bayar" },
            { pola: "Input tidak valid", pesan: "Menangani kasus total <= 0 dengan pesan validasi" },
          ],
          uji: `try:\n    assert hitung_bayar(-5000, True) == "Input tidak valid"\n    assert hitung_bayar(0, False) == "Input tidak valid"\n    assert round(hitung_bayar(200000, True)) == 170000\n    assert round(hitung_bayar(200000, False)) == 180000\n    assert hitung_bayar(100000, True) == 100000\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Validasi dulu <code>if total <= 0: return "Input tidak valid"</code>, lalu cek <code>if total >= 200000:</code> dengan nested if atau <code>and is_member</code>.`,
          jawaban: `def hitung_bayar(total, is_member):\n    if total <= 0:\n        return "Input tidak valid"\n    if total >= 200000 and is_member:\n        return total * 0.85\n    elif total >= 200000:\n        return total * 0.90\n    return total\n\nprint(int(hitung_bayar(200000, True)))`,
        },
        {
          id: "ap21",
          jenis: "kuis",
          judul: "Kuis: Fungsi try-except",
          pertanyaan: `Mengapa kita membungkus <code>int(teks)</code> di dalam blok <code>try ... except ValueError</code>?`,
          pilihan: [
            "Agar teks huruf otomatis diubah menjadi angka nol oleh Python",
            "Untuk mencegah program berhenti mendadak (crash) bila teks tidak bisa dikonversi ke integer",
            "Supaya Python melewati semua baris percabangan if",
            "Karena fungsi int() hanya bisa dipanggil di dalam blok try",
          ],
          jawabanBenar: 1,
          penjelasan: `Jika pengguna mengetik teks non-angka, Python melempar ValueError. Blok except menangkap error tersebut agar program bisa memberi pesan ramah.`,
        },
      ],
    },
    {
      id: "alg-loop",
      judul: "Perulangan for/while & break/continue",
      ringkas: "Mengulang instruksi dengan range(), accumulator, while, break, dan continue.",
      langkah: [
        {
          id: "ap22",
          jenis: "materi",
          fileName: "loop_dasar.py",
          judul: "for + range(), while, break & continue",
          isi: `<p>Perulangan menjalankan blok kode berkali-kali secara terkontrol:</p>
  <ul>
    <li><strong><code>for i in range(awal, akhir, step)</code></strong>: berhenti tepat sebelum <code>akhir</code>. Misalnya <code>range(1, 6, 2)</code> menghasilkan <code>1, 3, 5</code>.</li>
    <li><strong><code>while kondisi:</code></strong> mengulang selama kondisi benar. Pastikan variabel kondisi diperbarui agar tidak terjadi <em>infinite loop</em>. Python tidak memiliki sintaks <code>do-while</code>; padanannya memakai <code>while True:</code> + <code>break</code>.</li>
    <li><strong><code>break</code> vs <code>continue</code></strong>: <code>break</code> menghentikan perulangan sepenuhnya dan keluar dari loop; <code>continue</code> melewati sisa baris pada iterasi sekarang lalu lanjut ke iterasi berikutnya.</li>
  </ul>`,
          kode: `total = 0\nfor angka in range(1, 6):\n    if angka == 3:\n        continue\n    total += angka\nprint("Total tanpa 3:", total)`,
        },
        {
          id: "ap23",
          jenis: "latihan",
          fileName: "jumlah_genap.py",
          judul: "Latihan: Akumulator Bilangan Genap dengan Loop",
          isi: `<p>Buat fungsi <code>jumlah_genap(n)</code> yang menjumlahkan seluruh bilangan genap dari <code>1</code> hingga <code>n</code> (inklusif) memakai perulangan.</p>`,
          tugas: [
            `Buat fungsi <code>def jumlah_genap(n):</code> dengan variabel akumulator (misal <code>total = 0</code>).`,
            `Gunakan perulangan <code>for</code> atau <code>while</code> untuk menjumlahkan bilangan genap dari 1 sampai <code>n</code>.`,
            `Cetak hasil <code>jumlah_genap(10)</code>.`,
          ],
          kodeAwal: `def jumlah_genap(n):\n    # Gunakan loop dan akumulator\n    pass\n\nprint(jumlah_genap(10))`,
          output: ["30"],
          pola: [
            { pola: "def\\s+jumlah_genap\\s*\\(\\s*n\\s*\\)\\s*:", pesan: "Mendefinisikan fungsi jumlah_genap(n)" },
            { pola: "\\b(for|while)\\b", pesan: "Menggunakan perulangan for atau while" },
          ],
          uji: `try:\n    assert jumlah_genap(10) == 30\n    assert jumlah_genap(6) == 12\n    assert jumlah_genap(1) == 0\n    assert jumlah_genap(0) == 0\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Inisialisasi <code>total = 0</code>, lalu looping <code>for i in range(2, n + 1, 2): total += i</code> (atau cek <code>i % 2 == 0</code>), lalu <code>return total</code>.`,
          jawaban: `def jumlah_genap(n):\n    total = 0\n    for i in range(1, n + 1):\n        if i % 2 == 0:\n            total += i\n    return total\n\nprint(jumlah_genap(10))`,
        },
        {
          id: "ap24",
          jenis: "kuis",
          judul: "Kuis: Menguji range() dan continue",
          pertanyaan: `Berapa kali angka dicetak oleh kode <code>for i in range(1, 6, 2): print(i)</code>?`,
          pilihan: ["2 kali (1, 3)", "3 kali (1, 3, 5)", "4 kali (1, 3, 5, 6)", "5 kali (1..5)"],
          jawabanBenar: 1,
          penjelasan: `range(1, 6, 2) melangkah +2 dimulai dari 1 hingga kurang dari 6, menghasilkan 1, 3, dan 5 (3 kali).`,
        },
      ],
    },
    {
      id: "alg-nested-loop",
      judul: "Perulangan Bersarang & Pola",
      ringkas: "Memahami outer loop vs inner loop, jumlah iterasi, pola baris, dan efisiensi O(n²).",
      langkah: [
        {
          id: "ap25",
          jenis: "materi",
          fileName: "nested.py",
          judul: "Outer Loop, Inner Loop & Kompleksitas O(n²)",
          isi: `<p><strong>Nested loop</strong> menempatkan satu perulangan (<em>inner loop</em>) di dalam blok perulangan lainnya (<em>outer loop</em>):</p>
  <ul>
    <li>Jika <em>outer loop</em> berjalan <code>4</code> kali dan <em>inner loop</em> berjalan <code>3</code> kali, maka aksi di dalam <em>inner loop</em> tereksekusi total <code>4 × 3 = 12</code> kali.</li>
    <li>Untuk mencetak ke samping dalam satu baris, gunakan <code>print("*", end="")</code>, lalu panggil <code>print()</code> kosong di akhir <em>outer loop</em> untuk pindah baris.</li>
    <li>Jika memakai nested <code>while</code>, penghitung <em>inner</em> wajib di-reset di dalam <em>outer loop</em>. Perhatikan pula bahwa dua perulangan bersarang sepanjang <code>n</code> memiliki kompleksitas waktu <code>O(n²)</code>.</li>
  </ul>`,
          kode: `for i in range(1, 4):\n    for j in range(1, 3):\n        print(f"({i},{j})", end=" ")\n    print()`,
        },
        {
          id: "ap26",
          jenis: "latihan",
          fileName: "pola_bintang.py",
          judul: "Latihan: Pola Segitiga Bintang dengan Nested Loop",
          isi: `<p>Cetak pola segitiga siku-siku berisi bintang setinggi 4 baris memakai nested <code>for</code> loop.</p>`,
          tugas: [
            `Gunakan outer loop <code>for baris in range(1, 5):</code> dan inner loop di dalamnya.`,
            `Cetak <code>"*"</code> berderet sesuai nomor baris tanpa memanggil perkalian string (<code>"*" * baris</code>).`,
            `Output harus persis 4 baris: <code>*</code>, <code>**</code>, <code>***</code>, <code>****</code>.`,
          ],
          kodeAwal: `# Gunakan dua perulangan for bersarang\nfor baris in range(1, 5):\n    pass\n`,
          output: ["*", "**", "***", "****"],
          pola: [
            { pola: "for\\b[\\s\\S]+for\\b", pesan: "Menggunakan dua perulangan for bersarang (nested loop)" },
          ],
          petunjuk: `Di dalam loop baris, buat loop kolom <code>for kolom in range(baris): print("*", end="")</code> lalu tambahkan <code>print()</code> setelah loop dalam selesai.`,
          jawaban: `for baris in range(1, 5):\n    for kolom in range(baris):\n        print("*", end="")\n    print()`,
        },
        {
          id: "ap27",
          jenis: "kuis",
          judul: "Kuis: Menghitung Iterasi Nested Loop",
          pertanyaan: `Berapa total baris yang dicetak kode berikut?\n<code>for i in range(4):\n    for j in range(3):\n        print(i, j)</code>`,
          pilihan: ["7 baris", "4 baris", "12 baris", "9 baris"],
          jawabanBenar: 2,
          penjelasan: `Outer loop berjalan 4 kali dan setiap putaran menjalankan inner loop 3 kali, total 4 × 3 = 12 kali print.`,
        },
      ],
    },
    {
      id: "alg-list-1d",
      judul: "List (Array) Satu Dimensi 1D",
      ringkas: "Menyimpan banyak data dalam list, indeks 0 & negatif, method list, dan pencarian linear.",
      langkah: [
        {
          id: "ap28",
          jenis: "materi",
          fileName: "list1d.py",
          judul: "Indeks List, Method Dasar & Linear Search",
          isi: `<p><strong>List</strong> di Python menampung sekumpulan data dalam satu variabel terurut:</p>
  <ul>
    <li><strong>Indeks</strong> dimulai dari <code>0</code> untuk elemen pertama; indeks negatif <code>-1</code> menunjuk elemen paling akhir (waspada <code>IndexError</code> bila melewati <code>len(data) - 1</code>).</li>
    <li><strong>Method penting</strong>: <code>append(x)</code> menambah di akhir, <code>insert(i, x)</code> menyisip di posisi, <code>remove(x)</code> menghapus nilai, <code>pop()</code> mengambil &amp; menghapus, serta <code>len(data)</code> menghitung panjang list.</li>
    <li><strong>Linear Search</strong>: memeriksa elemen satu per satu dengan loop (atau operator <code>in</code>) untuk menemukan target atau menghitung elemen yang memenuhi syarat.</li>
  </ul>`,
          kode: `buah = ["Apel", "Jeruk", "Mangga"]\nbuah.append("Pisang")\nprint("Terakhir:", buah[-1])\nprint("Jumlah:", len(buah))`,
        },
        {
          id: "ap29",
          jenis: "latihan",
          fileName: "lulus_list.py",
          judul: "Latihan: Hitung Jumlah Mahasiswa Lulus pada List",
          isi: `<p>Buat fungsi <code>hitung_lulus(daftar_nilai)</code> yang menghitung berapa banyak nilai yang memenuhi batas lulus (<code>&gt;= 70</code>).</p>`,
          tugas: [
            `Definisikan <code>def hitung_lulus(daftar_nilai):</code> tanpa mengubah isi list aslinya.`,
            `Lakukan iterasi ke seluruh elemen dan hitung nilai yang <code>>= 70</code>.`,
            `Cetak hasil pemanggilan <code>hitung_lulus([85, 60, 70, 55, 92])</code>.`,
          ],
          kodeAwal: `def hitung_lulus(daftar_nilai):\n    # Hitung elemen yang >= 70\n    pass\n\nprint(hitung_lulus([85, 60, 70, 55, 92]))`,
          output: ["3"],
          pola: [
            { pola: "def\\s+hitung_lulus\\s*\\(", pesan: "Mendefinisikan fungsi hitung_lulus" },
            { pola: "\\b(for|while)\\b", pesan: "Melakukan iterasi pada list" },
          ],
          uji: `try:\n    assert hitung_lulus([85, 60, 70, 55, 92]) == 3\n    assert hitung_lulus([50, 69]) == 0\n    assert hitung_lulus([]) == 0\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Siapkan <code>jumlah = 0</code>, lalu <code>for n in daftar_nilai:</code> jika <code>n >= 70: jumlah += 1</code>, akhiri dengan <code>return jumlah</code>.`,
          jawaban: `def hitung_lulus(daftar_nilai):\n    jumlah = 0\n    for n in daftar_nilai:\n        if n >= 70:\n            jumlah += 1\n    return jumlah\n\nprint(hitung_lulus([85, 60, 70, 55, 92]))`,
        },
        {
          id: "ap30",
          jenis: "kuis",
          judul: "Kuis: Akses Indeks List",
          pertanyaan: `Jika <code>kota = ["Batam", "Medan", "Padang", "Pekanbaru"]</code>, apa output dari <code>print(kota[-1])</code>?`,
          pilihan: ['"Batam"', '"Padang"', '"Pekanbaru"', "IndexError"],
          jawabanBenar: 2,
          penjelasan: `Indeks negatif -1 selalu mengambil elemen terakhir pada list Python, yaitu "Pekanbaru".`,
        },
      ],
    },
    {
      id: "alg-list-2d",
      judul: "List Dua Dimensi (2D) & Matriks",
      ringkas: "Mengolah data tabular baris × kolom dengan nested list dan operasi matriks.",
      langkah: [
        {
          id: "ap31",
          jenis: "materi",
          fileName: "matriks.py",
          judul: "Nested List: Baris, Kolom & Operasi Matriks",
          isi: `<p><strong>List 2D</strong> adalah list di dalam list untuk merepresentasikan tabel atau matriks:</p>
  <ul>
    <li>Akses elemen dengan dua kurung siku: <code>matriks[baris][kolom]</code> (indeks baris dan kolom masing-masing dimulai dari <code>0</code>).</li>
    <li><code>len(matriks)</code> memberi jumlah baris, sedangkan <code>len(matriks[0])</code> memberi jumlah kolom.</li>
    <li>Mengolah seluruh sel matriks (penjumlahan, pencarian nilai maksimum, hingga <em>transpose</em> baris menjadi kolom) dilakukan memakai dua perulangan bersarang.</li>
  </ul>`,
          kode: `nilai = [\n    [80, 90],\n    [75, 85],\n    [60, 70],\n]\nprint("Baris 1 Kolom 1:", nilai[1][1])\ntotal = 0\nfor baris in nilai:\n    for sel in baris:\n        total += sel\nprint("Total semua:", total)`,
        },
        {
          id: "ap32",
          jenis: "latihan",
          fileName: "jumlah_matriks.py",
          judul: "Latihan: Jumlahkan Seluruh Elemen Matriks 2D",
          isi: `<p>Tulis fungsi <code>jumlah_matriks(m)</code> untuk menjumlahkan seluruh angka di dalam matriks 2D berukuran bebas.</p>`,
          tugas: [
            `Buat <code>def jumlah_matriks(m):</code> yang menjumlah seluruh elemen menggunakan nested loop.`,
            `Pastikan tidak mengasumsikan ukuran matriks selalu 2×2.`,
            `Cetak hasil <code>jumlah_matriks([[10, 20], [30, 40]])</code>.`,
          ],
          kodeAwal: `def jumlah_matriks(m):\n    # Jumlahkan seluruh elemen di m\n    pass\n\nprint(jumlah_matriks([[10, 20], [30, 40]]))`,
          output: ["100"],
          pola: [
            { pola: "def\\s+jumlah_matriks\\s*\\(\\s*m\\s*\\)\\s*:", pesan: "Mendefinisikan fungsi jumlah_matriks(m)" },
            { pola: "\\bfor\\b[\\s\\S]+\\bfor\\b", pesan: "Menggunakan nested loop untuk menelusuri baris dan kolom" },
          ],
          uji: `try:\n    assert jumlah_matriks([[10, 20], [30, 40]]) == 100\n    assert jumlah_matriks([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == 45\n    assert jumlah_matriks([[0]]) == 0\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Gunakan dua loop: <code>for baris in m:</code> lalu <code>for angka in baris: total += angka</code> dan kembalikan <code>total</code>.`,
          jawaban: `def jumlah_matriks(m):\n    total = 0\n    for baris in m:\n        for angka in baris:\n            total += angka\n    return total\n\nprint(jumlah_matriks([[10, 20], [30, 40]]))`,
        },
        {
          id: "ap33",
          jenis: "kuis",
          judul: "Kuis: Koordinat Indeks Matriks",
          pertanyaan: `Pada matriks <code>m = [[10, 20, 30], [40, 50, 60]]</code>, ekspresi mana yang menghasilkan angka <code>60</code>?`,
          pilihan: ["m[2][3]", "m[1][2]", "m[2][1]", "m[0][2]"],
          jawabanBenar: 1,
          penjelasan: `60 berada pada baris kedua (indeks 1) dan kolom ketiga (indeks 2), sehingga diakses lewat m[1][2].`,
        },
      ],
    },
    {
      id: "alg-fungsi",
      judul: "Fungsi, Parameter, Return & Scope",
      ringkas: "Memecah program ke fungsi modular dengan return value, default parameter, dan local scope.",
      langkah: [
        {
          id: "ap34",
          jenis: "materi",
          fileName: "fungsi_scope.py",
          judul: "def, Parameter, return vs print, dan Local Scope",
          isi: `<p><strong>Pemrograman modular</strong> memecah program besar menjadi fungsi kecil yang masing-masing mengerjakan satu tugas jelas:</p>
  <ul>
    <li><strong>Parameter vs Argumen</strong>: parameter adalah nama masukan di definisi <code>def nama(param):</code> (boleh diberi nilai bawaan mis. <code>tarif=50000</code>); argumen adalah nilai nyata saat dipanggil.</li>
    <li><strong><code>return</code> vs <code>print()</code></strong>: <code>return</code> mengirimkan nilai hasil ke pemanggil agar bisa dihitung lebih lanjut. Jika fungsi hanya memakai <code>print()</code> tanpa <code>return</code>, fungsi mengembalikan <code>None</code>!</li>
    <li><strong>Scope Variabel</strong>: variabel yang dibuat di dalam tubuh fungsi bersifat <strong>lokal</strong> (hanya hidup di dalam fungsi), sedangkan variabel di luar fungsi bersifat global.</li>
  </ul>`,
          kode: `def luas_persegi(sisi):\n    hasil = sisi * sisi  # variabel lokal\n    return hasil\n\na = luas_persegi(4)\nb = luas_persegi(5)\nprint("Jumlah dua luas:", a + b)`,
        },
        {
          id: "ap35",
          jenis: "latihan",
          fileName: "gaji_fungsi.py",
          judul: "Latihan: Fungsi hitung_gaji dengan Parameter Default",
          isi: `<p>Buat fungsi modular untuk menghitung gaji mingguan dengan aturan lembur di atas 40 jam.</p>`,
          tugas: [
            `Definisikan <code>def hitung_gaji(jam_kerja, tarif=50000):</code>.`,
            `Untuk <code>jam_kerja <= 40</code>, gaji = <code>jam_kerja * tarif</code>.`,
            `Jika <code>jam_kerja > 40</code>, 40 jam pertama dibayar normal, sedangkan kelebihan jamnya dibayar <code>1.5 * tarif</code> per jam.`,
            `Cetak <code>int(hitung_gaji(45))</code>.`,
          ],
          kodeAwal: `def hitung_gaji(jam_kerja, tarif=50000):\n    # Hitung dan return total gaji\n    pass\n\nprint(int(hitung_gaji(45)))`,
          output: ["2375000"],
          pola: [
            { pola: "def\\s+hitung_gaji\\s*\\(\\s*jam_kerja\\s*,\\s*tarif\\s*=\\s*50000\\s*\\)", pesan: "Memiliki parameter default tarif=50000" },
            { pola: "\\breturn\\b", pesan: "Mengembalikan nilai hasil dengan return" },
          ],
          uji: `try:\n    assert hitung_gaji(40) == 2000000\n    assert hitung_gaji(45) == 2375000\n    assert hitung_gaji(42, 10000) == 430000\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Jika <code>jam_kerja <= 40: return jam_kerja * tarif</code>. Jika lebih, hitung <code>(40 * tarif) + ((jam_kerja - 40) * 1.5 * tarif)</code>.`,
          jawaban: `def hitung_gaji(jam_kerja, tarif=50000):\n    if jam_kerja <= 40:\n        return jam_kerja * tarif\n    lembur = jam_kerja - 40\n    return (40 * tarif) + (lembur * 1.5 * tarif)\n\nprint(int(hitung_gaji(45)))`,
        },
        {
          id: "ap36",
          jenis: "kuis",
          judul: "Kuis: Return Value vs Print",
          pertanyaan: `Perhatikan kode:\n<code>def tambah(a, b):\n    print(a + b)\nhasil = tambah(2, 3)</code>\nApa isi variabel <code>hasil</code>?`,
          pilihan: ["5", '"5"', "None", "Error"],
          jawabanBenar: 2,
          penjelasan: `Karena fungsi tambah hanya memanggil print() tanpa return, Python otomatis mengembalikan None ke variabel hasil.`,
        },
      ],
    },
    {
      id: "alg-rekursi",
      judul: "Rekursi vs Iterasi",
      ringkas: "Memahami base case, recursive case, faktorial/fibonacci, serta perbandingan dengan loop.",
      langkah: [
        {
          id: "ap37",
          jenis: "materi",
          fileName: "rekursi.py",
          judul: "Base Case, Recursive Case & Perbandingan Iterasi",
          isi: `<p><strong>Rekursi</strong> adalah teknik ketika sebuah fungsi memanggil dirinya sendiri untuk memecah masalah menjadi sub-masalah yang lebih kecil:</p>
  <ul>
    <li><strong>Base Case</strong>: kondisi berhenti (misal <code>if n <= 1: return 1</code>). Tanpa base case, fungsi memanggil dirinya selamanya hingga memicu <code>RecursionError</code> (tumpukan <em>call stack</em> penuh).</li>
    <li><strong>Recursive Case</strong>: langkah yang memperkecil argumen menuju base case (misal <code>n * faktorial(n - 1)</code>).</li>
    <li><strong>Rekursi vs Iterasi</strong>: kode rekursif sering lebih ringkas untuk masalah matematis/struktur pohon (faktorial, Fibonacci), namun iterasi (<code>for</code>/<code>while</code>) lebih hemat memori call stack.</li>
  </ul>`,
          kode: `def jumlah_rekursif(n):\n    if n <= 0:\n        return 0\n    return n + jumlah_rekursif(n - 1)\n\nprint("1+2+3+4 =", jumlah_rekursif(4))`,
        },
        {
          id: "ap38",
          jenis: "latihan",
          fileName: "faktorial.py",
          judul: "Latihan: Fungsi Rekursif Faktorial",
          isi: `<p>Implementasikan <code>faktorial(n)</code> secara <strong>rekursif</strong> (memanggil <code>faktorial(...)</code> di dalam tubuhnya).</p>`,
          tugas: [
            `Buat <code>def faktorial(n):</code> dengan base case: bila <code>n <= 1</code>, kembalikan <code>1</code>.`,
            `Pada recursive case, kembalikan <code>n * faktorial(n - 1)</code>.`,
            `Cetak <code>faktorial(5)</code>.`,
          ],
          kodeAwal: `def faktorial(n):\n    # Tulis base case dan recursive case\n    pass\n\nprint(faktorial(5))`,
          output: ["120"],
          pola: [
            { pola: "def\\s+faktorial\\s*\\(\\s*n\\s*\\)\\s*:[\\s\\S]+faktorial\\s*\\(", pesan: "Fungsi faktorial memanggil dirinya sendiri secara rekursif" },
          ],
          uji: `try:\n    assert faktorial(0) == 1\n    assert faktorial(1) == 1\n    assert faktorial(4) == 24\n    assert faktorial(6) == 720\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Tulis <code>if n <= 1: return 1</code> lalu <code>return n * faktorial(n - 1)</code>.`,
          jawaban: `def faktorial(n):\n    if n <= 1:\n        return 1\n    return n * faktorial(n - 1)\n\nprint(faktorial(5))`,
        },
        {
          id: "ap39",
          jenis: "kuis",
          judul: "Kuis: Peran Base Case",
          pertanyaan: `Mengapa setiap fungsi rekursif wajib memiliki minimal satu kondisi berhenti (<em>base case</em>)?`,
          pilihan: [
            "Agar Python tidak menganggap fungsi tersebut bertipe float",
            "Supaya panggilan rekursif berhenti dan tidak memicu RecursionError",
            "Agar variabel lokal berubah menjadi variabel global",
            "Supaya fungsi hanya bisa dijalankan di dalam loop for",
          ],
          jawabanBenar: 1,
          penjelasan: `Tanpa base case, fungsi terus memanggil dirinya sendiri tanpa henti sampai kedalaman call stack habis dan menimbulkan RecursionError.`,
        },
      ],
    },
    {
      id: "alg-file-csv",
      judul: "File I/O & CSV Sederhana",
      ringkas: "Membaca dan menulis berkas teks/CSV secara aman menggunakan with open() dan modul csv.",
      langkah: [
        {
          id: "ap40",
          jenis: "materi",
          fileName: "baca_csv.py",
          judul: "Operasi Berkas with open() & Modul csv",
          isi: `<p>Program nyata menyimpan data secara permanen di dalam berkas, misalnya berkas <code>.txt</code> atau <code>.csv</code> (<em>Comma-Separated Values</em>):</p>
  <ul>
    <li>Gunakan <code>with open("nama_file", "r", encoding="utf-8") as f:</code> — blok <code>with</code> otomatis menutup berkas begitu selesai dipakai atau ketika terjadi error, jauh lebih aman daripada <code>open()</code> + <code>close()</code> manual.</li>
    <li>Mode berkas utama: <code>"r"</code> untuk membaca, <code>"w"</code> untuk menulis baru (menimpa isi lama), dan <code>"a"</code> untuk menambah di baris akhir.</li>
    <li>Modul bawaan <code>csv</code> (<code>csv.DictReader(f)</code>) langsung memisahkan kolom CSV berdasarkan header baris pertama.</li>
  </ul>`,
          starterFiles: [
            {
              name: "produk.csv",
              content: "nama,harga,stok\nBuku,25000,10\nPulpen,5000,25\nTas,120000,4\n",
            },
          ],
          kode: `import csv\n\nwith open("produk.csv", "r", encoding="utf-8") as f:\n    reader = csv.DictReader(f)\n    for baris in reader:\n        print(f"{baris['nama']} -> Rp{baris['harga']}")`,
        },
        {
          id: "ap41",
          jenis: "latihan",
          fileName: "rekap_nilai_csv.py",
          judul: "Latihan: Membaca nilai.csv & Menghitung Mahasiswa Lulus",
          isi: `<p>Di sandbox sebelah tersedia berkas <code>nilai.csv</code>. Baca berkas tersebut dan hitung berapa mahasiswa yang nilainya <code>&gt;= 70</code>.</p>`,
          starterFiles: [
            {
              name: "nilai.csv",
              content: "nama,nilai\nAni,85\nBudi,55\nCitra,90\nDeni,70\n",
            },
          ],
          tugas: [
            `Buka berkas <code>nilai.csv</code> menggunakan <code>with open("nilai.csv", "r", encoding="utf-8") as f:</code> dan modul <code>csv</code>.`,
            `Ubah kolom <code>nilai</code> ke <code>int(...)</code> dan hitung jumlah mahasiswa dengan nilai <code>>= 70</code>.`,
            `Cetak tepat satu angka jumlah mahasiswa yang lulus.`,
          ],
          kodeAwal: `import csv\n\n# Baca nilai.csv menggunakan with open() dan hitung jumlah nilai >= 70\n`,
          output: ["3"],
          pola: [
            { pola: "with\\s+open\\s*\\(", pesan: "Membuka berkas secara aman menggunakan with open()" },
            { pola: "import\\s+csv", pesan: "Mengimpor modul csv standar Python" },
            { pola: "csv\\.(DictReader|reader)", pesan: "Membaca isi CSV dengan csv.DictReader atau csv.reader" },
          ],
          petunjuk: `Pakai <code>csv.DictReader(f)</code>, buat variabel <code>lulus = 0</code>, cek <code>if int(row["nilai"]) >= 70: lulus += 1</code>, lalu <code>print(lulus)</code>.`,
          jawaban: `import csv\n\nlulus = 0\nwith open("nilai.csv", "r", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        if int(row["nilai"]) >= 70:\n            lulus += 1\n\nprint(lulus)`,
        },
        {
          id: "ap42",
          jenis: "kuis",
          judul: "Kuis: Keamanan Context Manager with open()",
          pertanyaan: `Apa keuntungan utama memakai <code>with open("data.csv") as f:</code> dibanding memanggil <code>f = open("data.csv")</code> secara terpisah?`,
          pilihan: [
            "Berkas otomatis ditutup oleh Python saat keluar dari blok with",
            "Isi berkas otomatis diurutkan secara alfabetis",
            "Berkas berubah format menjadi JSON secara otomatis",
            "Tidak memerlukan nama berkas saat dibuka",
          ],
          jawabanBenar: 0,
          penjelasan: `Blok with menjamin file handle langsung ditutup setelah blok berakhir meskipun terjadi exception di tengah pembacaan.`,
        },
      ],
    },
    {
      id: "alg-proyek",
      judul: "Proyek Mini Terstruktur (Integratif)",
      ringkas: "Mengintegrasikan CSV, list, perulangan, percabangan, fungsi, dan f-string untuk rekap UMKM.",
      langkah: [
        {
          id: "ap43",
          jenis: "materi-teks",
          judul: "Merancang Program Modular Studi Kasus UMKM",
          isi: `<p>Pada proyek penutup mata kuliah Algoritma &amp; Pemrograman, seluruh konsep digabung menjadi satu program terstruktur:</p>
  <ol>
    <li><strong>Baca data CSV</strong> (File I/O + <code>with open</code>) ke struktur list/akumulator.</li>
    <li><strong>Proses perhitungan</strong> memakai fungsi modular (<code>def</code> + <code>return</code>), perulangan, serta operator aritmatika.</li>
    <li><strong>Evaluasi kategori bisnis</strong> memakai percabangan (<code>if / else</code>) untuk menentukan status omzet atau stok.</li>
    <li><strong>Tampilkan laporan ringkas</strong> memakai <code>f-string</code> yang rapi dan mudah diuji.</li>
  </ol>`,
        },
        {
          id: "ap44",
          jenis: "latihan",
          fileName: "proyek_umkm.py",
          judul: "Proyek: Rekap Penjualan Harian UMKM dari CSV",
          isi: `<p>Bangun fungsi modular <code>rekap_penjualan(nama_file)</code> yang membaca catatan transaksi UMKM pada <code>transaksi.csv</code> dan mengembalikan ringkasan omzet.</p>`,
          starterFiles: [
            {
              name: "transaksi.csv",
              content: "produk,qty,harga\nKopi Susu,12,18000\nTeh Tarik,8,15000\nRoti Bakar,5,20000\n",
            },
          ],
          tugas: [
            `Buat fungsi <code>def rekap_penjualan(nama_file):</code> yang membuka berkas CSV menggunakan <code>with open</code> dan <code>csv.DictReader</code>.`,
            `Hitung <code>total_omzet</code> (jumlah <code>int(row["qty"]) * int(row["harga"])</code>) dan <code>total_item</code> (jumlah semua <code>qty</code>).`,
            `Tentukan <code>status = "Target Tercapai"</code> bila <code>total_omzet >= 400000</code>, selain itu <code>"Perlu Promosi"</code>.`,
            `Kembalikan tuple <code>(total_item, total_omzet, status)</code> dan cetak format: <code>Item: 25 | Omzet: Rp436000 | Target Tercapai</code>.`,
          ],
          kodeAwal: `import csv\n\ndef rekap_penjualan(nama_file):\n    # Baca CSV, hitung total_item & total_omzet, tentukan status\n    pass\n\nitem, omzet, status = rekap_penjualan("transaksi.csv")\nprint(f"Item: {item} | Omzet: Rp{omzet} | {status}")`,
          output: ["Item: 25 | Omzet: Rp436000 | Target Tercapai"],
          pola: [
            { pola: "def\\s+rekap_penjualan\\s*\\(\\s*nama_file\\s*\\)\\s*:", pesan: "Mendefinisikan fungsi rekap_penjualan(nama_file)" },
            { pola: "with\\s+open\\s*\\(", pesan: "Membaca data berkas memakai with open()" },
            { pola: "\\breturn\\b", pesan: "Mengembalikan tuple hasil dengan return" },
          ],
          uji: `try:\n    res = rekap_penjualan("transaksi.csv")\n    assert res == (25, 436000, "Target Tercapai")\n    with open("_uji_kecil.csv", "w", encoding="utf-8") as _f:\n        _f.write("produk,qty,harga\\nAir,2,5000\\n")\n    assert rekap_penjualan("_uji_kecil.csv") == (2, 10000, "Perlu Promosi")\n    print("__UJI_LULUS__")\nexcept Exception:\n    print("__UJI_GAGAL__")`,
          petunjuk: `Di dalam <code>rekap_penjualan</code>, jumlahkan <code>total_item += qty</code> dan <code>total_omzet += qty * harga</code>, pilih status dengan <code>if total_omzet >= 400000</code>, lalu <code>return total_item, total_omzet, status</code>.`,
          jawaban: `import csv\n\ndef rekap_penjualan(nama_file):\n    total_item = 0\n    total_omzet = 0\n    with open(nama_file, "r", encoding="utf-8") as f:\n        for row in csv.DictReader(f):\n            qty = int(row["qty"])\n            harga = int(row["harga"])\n            total_item += qty\n            total_omzet += qty * harga\n    status = "Target Tercapai" if total_omzet >= 400000 else "Perlu Promosi"\n    return total_item, total_omzet, status\n\nitem, omzet, status = rekap_penjualan("transaksi.csv")\nprint(f"Item: {item} | Omzet: Rp{omzet} | {status}")`,
        },
        {
          id: "ap45",
          jenis: "kuis",
          judul: "Kuis Penutup: Prinsip Program Terstruktur",
          pertanyaan: `Mengapa logika rekap penjualan pada proyek di atas dipisahkan ke dalam fungsi <code>rekap_penjualan(nama_file)</code> yang mengembalikan data lewat <code>return</code>?`,
          pilihan: [
            "Karena Python melarang pembacaan CSV di luar fungsi",
            "Agar fungsi mudah diuji ulang dengan berkas uji berbeda tanpa menulis ulang seluruh kode",
            "Supaya berkas CSV terhapus otomatis setelah dibaca",
            "Karena f-string hanya dapat dipakai di dalam fungsi",
          ],
          jawabanBenar: 1,
          penjelasan: `Memisahkan logika ke fungsi berparameter dengan return value membuat modul dapat digunakan ulang dan diuji dengan berbagai skenario data secara otomatis.`,
        },
      ],
    },
  ],
};

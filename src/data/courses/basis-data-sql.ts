import type { CourseDefinition, SqlDatasetTable } from "@/types/course";
import { basisDataExamQuestions } from "@/data/exams/basis-data-exam";

const SEED_MENU_ONLY = `
CREATE TABLE menu (
  id_menu INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL,
  harga INTEGER NOT NULL,
  stok INTEGER NOT NULL
);
INSERT INTO menu (id_menu, nama, kategori, harga, stok) VALUES
  (1, 'Nasi Goreng', 'Makanan', 25000, 15),
  (2, 'Mie Ayam', 'Makanan', 20000, 12),
  (3, 'Es Teh', 'Minuman', 5000, 30),
  (4, 'Kopi Susu', 'Minuman', 18000, 10),
  (5, 'Matcha Latte', 'Minuman', 22000, 8),
  (6, 'Kerupuk', 'Tambahan', 3000, 40);
`.trim();

const SEED_FOOD_FULL = `
${SEED_MENU_ONLY}

CREATE TABLE pelanggan (
  id_pelanggan INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  kota TEXT NOT NULL
);
INSERT INTO pelanggan (id_pelanggan, nama, kota) VALUES
  (1, 'Ani', 'Batam'),
  (2, 'Budi', 'Medan'),
  (3, 'Citra', 'Batam'),
  (4, 'Deni', 'Jakarta');

CREATE TABLE pesanan (
  id_pesanan INTEGER PRIMARY KEY AUTOINCREMENT,
  id_pelanggan INTEGER NOT NULL REFERENCES pelanggan(id_pelanggan),
  id_menu INTEGER NOT NULL REFERENCES menu(id_menu),
  qty INTEGER NOT NULL,
  tgl_pesan TEXT NOT NULL
);
INSERT INTO pesanan (id_pesanan, id_pelanggan, id_menu, qty, tgl_pesan) VALUES
  (1, 1, 1, 2, '2026-10-01'),
  (2, 1, 4, 1, '2026-10-01'),
  (3, 2, 2, 3, '2026-10-02'),
  (4, 3, 1, 3, '2026-10-02'),
  (5, 3, 5, 2, '2026-10-03'),
  (6, 1, 3, 4, '2026-10-03');
`.trim();

const DATASET_MENU: SqlDatasetTable = {
  table: "menu",
  columns: ["id_menu", "nama", "kategori", "harga", "stok"],
  sampleRows: [
    [1, "Nasi Goreng", "Makanan", 25000, 15],
    [2, "Mie Ayam", "Makanan", 20000, 12],
    [3, "Es Teh", "Minuman", 5000, 30],
    [4, "Kopi Susu", "Minuman", 18000, 10],
    [5, "Matcha Latte", "Minuman", 22000, 8],
    [6, "Kerupuk", "Tambahan", 3000, 40],
  ],
};

const DATASET_PELANGGAN: SqlDatasetTable = {
  table: "pelanggan",
  columns: ["id_pelanggan", "nama", "kota"],
  sampleRows: [
    [1, "Ani", "Batam"],
    [2, "Budi", "Medan"],
    [3, "Citra", "Batam"],
    [4, "Deni", "Jakarta"],
  ],
};

const DATASET_PESANAN: SqlDatasetTable = {
  table: "pesanan",
  columns: ["id_pesanan", "id_pelanggan", "id_menu", "qty", "tgl_pesan"],
  sampleRows: [
    [1, 1, 1, 2, "2026-10-01"],
    [2, 1, 4, 1, "2026-10-01"],
    [3, 2, 2, 3, "2026-10-02"],
    [4, 3, 1, 3, "2026-10-02"],
    [5, 3, 5, 2, "2026-10-03"],
    [6, 1, 3, 4, "2026-10-03"],
  ],
};

export const basisDataSqlCourse: CourseDefinition = {
  id: "basis-data-sql",
  slug: "basis-data-sql",
  title: "Basis Data & SQL Relasional",
  subtitle: "Perancangan ERD, normalisasi, hingga kueri SQL relasional",
  description:
    "Menguasai perancangan basis data relasional (model data, ERD, normalisasi 1NF–BCNF) lalu mempraktikkan DDL, CRUD, agregasi GROUP BY/HAVING, JOIN, subquery, view, dan index langsung pada sandbox SQL.",
  language: "sql",
  levelLabel: "Fundamental · 13 Pelajaran",
  estimatedMeetings: "±13 pertemuan",
  accentColor: "#0d9488",
  badgeText: "SQL",
  topics: ["ERD & Normalisasi", "CRUD & Agregasi", "JOIN, View & Index"],
  roadmap: [
    "1 · Konsep & Model Data",
    "2 · ERD & Normalisasi",
    "3 · SQL Dasar & DDL",
    "4 · JOIN, View & Drill",
  ],
  examQuestions: basisDataExamQuestions,
  glossary: [
    { term: "DBMS", meaning: "Database Management System — perangkat lunak pengelola basis data (mis. MySQL, SQLite)." },
    { term: "Primary Key (PK)", meaning: "Kolom atau kombinasi kolom yang mengidentifikasi tiap baris secara unik dan tidak boleh NULL." },
    { term: "Foreign Key (FK)", meaning: "Kolom yang merujuk Primary Key tabel lain untuk menjaga integritas referensial." },
    { term: "ERD", meaning: "Entity Relationship Diagram — peta visual entitas, atribut, dan kardinalitas relasi." },
    { term: "Normalisasi", meaning: "Proses menata struktur tabel (1NF–BCNF) agar bebas redundansi dan anomali." },
    { term: "DDL vs DML", meaning: "DDL mendefinisikan struktur (CREATE/ALTER/DROP), DML mengolah baris data (INSERT/UPDATE/DELETE)." },
    { term: "HAVING", meaning: "Menyaring kelompok hasil GROUP BY setelah fungsi agregat dihitung." },
    { term: "Subquery", meaning: "Kueri SELECT bersarang di dalam kueri utama sebagai filter atau pembanding." },
    { term: "VIEW", meaning: "Tabel virtual yang menyimpan definisi kueri SELECT tanpa menggandakan data fisik." },
    { term: "INDEX", meaning: "Struktur indeks tabel untuk mempercepat pencarian WHERE/JOIN." },
  ],
  readiness: [
    {
      judul: "Konsep, perancangan & model relasional",
      bisa: "Membedakan file processing vs database, 3 level abstraksi, key relasional, dan aljabar relasional.",
      langkah: ["bd2", "bd5", "bd7", "bd9"],
    },
    {
      judul: "Pemodelan ERD & Normalisasi 1NF–BCNF",
      bisa: "Menentukan penempatan FK 1:N/M:N serta mendeteksi anomali dan pelanggaran 2NF/3NF.",
      langkah: ["bd11", "bd13"],
    },
    {
      judul: "SQL dasar, DDL & CRUD",
      bisa: "Menulis SELECT/WHERE/ORDER BY, CREATE TABLE dengan constraint, serta INSERT/UPDATE/DELETE.",
      langkah: ["bd15", "bd18", "bd21"],
    },
    {
      judul: "Agregasi GROUP BY, HAVING, JOIN & Subquery",
      bisa: "Membuat laporan ringkas multi-tabel dengan LEFT/INNER JOIN, GROUP BY, HAVING, dan subquery.",
      langkah: ["bd24", "bd27", "bd28"],
    },
    {
      judul: "View, Index & SQL Drill terintegrasi",
      bisa: "Membuat CREATE VIEW, CREATE INDEX, dan menyelesaikan kueri laporan bisnis multi-tabel.",
      langkah: ["bd31", "bd34"],
    },
  ],
  lessons: [
    {
      id: "bd-konsep",
      judul: "Konsep Dasar Basis Data & Peran DBMS",
      ringkas: "Membedakan data vs informasi, memahami komponen sistem basis data, dan fungsi DBMS.",
      langkah: [
        {
          id: "bd1",
          jenis: "materi-teks",
          judul: "Data vs Informasi, Basis Data & DBMS",
          isi: `<p>Sistem informasi kampus, kasir toko, hingga aplikasi mobile semuanya bertumpu pada basis data:</p>
  <ul>
    <li><strong>Data vs Informasi</strong>: <em>Data</em> adalah fakta mentah yang belum diolah (misal angka nilai <code>85</code>, <code>70</code>), sedangkan <em>Informasi</em> adalah hasil pengolahan data yang bermakna untuk keputusan (misal rata-rata kelas naik 10%).</li>
    <li><strong>Basis Data</strong>: kumpulan data terorganisir yang saling terhubung dan disimpan secara elektronik agar mudah diakses, dikelola, dan diperbarui.</li>
    <li><strong>DBMS (Database Management System)</strong>: perangkat lunak perantara antara pengguna/aplikasi dan penyimpanan fisik (seperti MySQL Server atau SQLite). DBMS menjamin keamanan, konsistensi, dan akses multi-pengguna.</li>
    <li><strong>5 Komponen Sistem Basis Data</strong>: perangkat keras (<em>hardware</em>), perangkat lunak (<em>DBMS</em>), data, prosedur operasional, dan pengguna (administrator, perancang, programmer, pengguna akhir).</li>
  </ul>`,
        },
        {
          id: "bd2",
          jenis: "kuis",
          judul: "Kuis: Data vs Informasi",
          pertanyaan: `Catatan mentah berupa daftar angka transaksi harian "Rp25.000, Rp18.000, Rp20.000" sebelum diolah disebut…`,
          pilihan: ["Informasi", "Data", "Skema fisik", "Indeks relasional"],
          jawabanBenar: 1,
          penjelasan: `Fakta mentah yang belum dirangkum atau diberi konteks keputusan termasuk data, sedangkan hasil rekap omzet hariannya adalah informasi.`,
        },
      ],
    },
    {
      id: "bd-pendekatan",
      judul: "File Processing ke Database Approach & Model Data",
      ringkas: "Memahami kelemahan file terpisah, 3 level abstraksi arsitektur, dan model data relasional.",
      langkah: [
        {
          id: "bd3",
          jenis: "materi-teks",
          judul: "Masalah File Processing, Abstraksi & Model Data",
          isi: `<p>Sebelum DBMS modern, tiap unit menyimpan berkas terpisah (<em>file processing system</em>), yang memicu masalah serius:</p>
  <ul>
    <li><strong>Redundansi &amp; Inkonsistensi</strong>: data mahasiswa yang sama disalin di berkas akademik dan keuangan; jika alamat berubah di satu berkas saja, data langsung tidak sinkron.</li>
    <li><strong>Masalah Lainnya</strong>: isolasi data antarberkas, lemahnya aturan integritas, celah keamanan, konflik akses bersamaan (<em>concurrent access</em>), serta gagal menjaga atomisitas transaksi.</li>
    <li><strong>3 Level Abstraksi Basis Data (ANSI-SPARC)</strong>: <em>External / View Level</em> (tampilan khusus tiap pengguna), <em>Conceptual Level</em> (struktur logis seluruh basis data dan relasinya), serta <em>Internal / Physical Level</em> (cara berkas &amp; indeks disimpan di disk).</li>
    <li><strong>Model Data Berbasis Rekaman</strong>: berevolusi dari model Hierarki (pohon) dan Jaringan (graf) menuju <strong>Model Relasional</strong> (tabel terstruktur) yang paling umum dipakai pada sistem SQL.</li>
  </ul>`,
        },
        {
          id: "bd4",
          jenis: "kuis",
          judul: "Kuis: Kelemahan File Processing",
          pertanyaan: `Bagian kemahasiswaan memperbarui nomor telepon mahasiswa, tetapi bagian keuangan masih menyimpan nomor lama di berkas terpisah. Masalah file processing apa yang terjadi?`,
          pilihan: [
            "Inkonsistensi data akibat redundansi",
            "Ketidakcukupan kecepatan jaringan",
            "Kelebihan indeks Primary Key",
            "Kesalahan syntax SQL",
          ],
          jawabanBenar: 0,
          penjelasan: `Duplikasi data yang sama di banyak berkas (redundansi) menyebabkan pembaruan tidak merata sehingga menimbulkan inkonsistensi.`,
        },
      ],
    },
    {
      id: "bd-perancangan",
      judul: "Perancangan Basis Data & Kerangka Bangun",
      ringkas: "Tahapan conceptual → logical → physical, entitas, atribut, dan pemecahan relasi M:N.",
      langkah: [
        {
          id: "bd5",
          jenis: "materi-teks",
          judul: "Tahap Pemodelan & Kardinalitas Relasi",
          isi: `<p>Database tidak dimulai langsung dari menulis <code>CREATE TABLE</code>, melainkan melalui perancangan berjenjang agar bebas kesalahan struktur:</p>
  <ul>
    <li><strong>3 Tahap Pemodelan</strong>: <strong>Conceptual</strong> (memetakan entitas dan aturan bisnis bebas merek DBMS) → <strong>Logical</strong> (mengubah ke tabel, kolom, Primary Key, Foreign Key) → <strong>Physical</strong> (implementasi tipe data &amp; constraint ke DBMS spesifik seperti MySQL).</li>
    <li><strong>Kardinalitas Relasi</strong>: <em>One-to-One (1:1)</em>, <em>One-to-Many (1:N)</em>, dan <em>Many-to-Many (M:N)</em>.</li>
    <li><strong>Pemecahan Relasi M:N</strong>: dua entitas yang berelasi banyak-ke-banyak (misal Mahasiswa ↔ MataKuliah) <strong>wajib dipecah</strong> menggunakan tabel penghubung (<em>junction table</em>, seperti <code>krs</code>) yang memuat Foreign Key dari kedua tabel.</li>
  </ul>`,
        },
        {
          id: "bd6",
          jenis: "kuis",
          judul: "Kuis: Tahap Pemodelan & Relasi M:N",
          pertanyaan: `Urutan tahapan pemodelan basis data dari analisis kebutuhan hingga siap dibuat di MySQL adalah…`,
          pilihan: [
            "Physical → Conceptual → Logical",
            "Logical → Physical → Conceptual",
            "Conceptual → Logical → Physical",
            "Physical → Logical → Conceptual",
          ],
          jawabanBenar: 2,
          penjelasan: `Pemodelan dimulai dari Conceptual (konsep bisnis), diturunkan ke Logical (tabel & key), lalu diwujudkan secara Physical di DBMS.`,
        },
      ],
    },
    {
      id: "bd-relasional",
      judul: "Model Relasional, Key & Aljabar Relasional",
      ringkas: "Memahami relation/tuple/attribute, jenis-jenis key, integritas, dan operator aljabar relasional.",
      langkah: [
        {
          id: "bd7",
          jenis: "materi-teks",
          judul: "Tabel Relasional, Key, Integritas & Aljabar Relasional",
          isi: `<p>Pada model relasional, data disusun sebagai tabel dua dimensi dengan syarat nilai setiap sel harus <strong>atomik</strong> (satu nilai tunggal per sel):</p>
  <ul>
    <li><strong>Terminologi</strong>: <em>Relation</em> = tabel, <em>Tuple</em> = baris (<em>record</em>), <em>Attribute</em> = kolom, dan <em>Domain</em> = himpunan nilai yang diperbolehkan bagi suatu kolom.</li>
    <li><strong>Macam Key</strong>: <em>Super Key</em> (himpunan kolom pengidentifikasi unik) → <em>Candidate Key</em> (super key minimal) → <em>Primary Key (PK)</em> (candidate key terpilih, wajib unik dan tidak boleh <code>NULL</code>) → <em>Foreign Key (FK)</em> (rujukan ke PK tabel lain).</li>
    <li><strong>Integritas</strong>: <em>Entity Integrity</em> melarang PK bernilai <code>NULL</code>; <em>Referential Integrity</em> menjamin nilai FK harus cocok dengan PK tabel induk.</li>
    <li><strong>Operator Aljabar Relasional</strong>: dasar matematis di balik SQL — <strong>Selection (<code>σ</code>)</strong> menyaring baris sesuai kondisi (setara <code>WHERE</code>), <strong>Projection (<code>π</code>)</strong> memilih kolom tertentu (setara daftar kolom <code>SELECT</code>), <strong>Union (<code>∪</code>)</strong> menggabung baris dua relasi sejenis, <strong>Cartesian Product (<code>×</code>)</strong> memasangkan seluruh kombinasi baris, dan <strong>Join (<code>⋈</code>)</strong> menggabung berdasarkan kecocokan key.</li>
  </ul>`,
        },
        {
          id: "bd8",
          jenis: "kuis",
          judul: "Kuis: Operator Aljabar Relasional",
          pertanyaan: `Jika seorang perancang ingin memilih hanya kolom <code>nama</code> dan <code>harga</code> dari sebuah tabel relasi, operator aljabar relasional mana yang digunakan?`,
          pilihan: [
            "Selection (σ)",
            "Projection (π)",
            "Cartesian Product (×)",
            "Entity Integrity",
          ],
          jawabanBenar: 1,
          penjelasan: `Projection (π) memilih subset kolom secara vertikal, sedangkan Selection (σ) menyaring baris secara horizontal.`,
        },
      ],
    },
    {
      id: "bd-erd",
      judul: "Pemodelan Entity Relationship Diagram (ERD)",
      ringkas: "Membaca komponen ERD, notasi Crow's Foot, relasi rekursif, dan penempatan Foreign Key.",
      langkah: [
        {
          id: "bd9",
          jenis: "materi-teks",
          judul: "Komponen ERD, Crow's Foot & Relasi Rekursif",
          isi: `<p><strong>ER Model</strong> adalah cara memodelkan dunia nyata sebagai objek dan hubungannya; wujud visualnya disebut <strong>ERD (Entity Relationship Diagram)</strong>:</p>
  <ul>
    <li><strong>6 Komponen Inti ERD</strong>: <em>Entity</em> (objek utama, mis. Pelanggan), <em>Attribute</em> (properti), <em>Primary Key (PK)</em>, <em>Foreign Key (FK)</em>, <em>Relationship</em> (hubungan antar-entitas), dan <em>Cardinality</em> (kardinalitas minimum–maksimum).</li>
    <li><strong>Notasi Crow's Foot</strong>: garis tunggal/lingkaran/kaki gagak (tiga cabang) memvisualisasikan batas wajib-opsional (<code>0..1</code>, <code>1..1</code>, <code>0..N</code>, <code>1..N</code>).</li>
    <li><strong>Aturan Penempatan Foreign Key pada 1:N</strong>: pada relasi satu-ke-banyak (misal <code>Departemen (1) — Pegawai (N)</code>), FK <strong>selalu diletakkan di tabel sisi banyak (<code>N</code>)</strong> agar setiap pegawai merujuk ke satu departemen.</li>
    <li><strong>Relasi Rekursif</strong>: sebuah entitas berelasi dengan dirinya sendiri (misal kolom <code>id_manajer</code> di tabel <code>pegawai</code> yang merujuk ke <code>id_pegawai</code> di tabel yang sama).</li>
  </ul>`,
        },
        {
          id: "bd10",
          jenis: "kuis",
          judul: "Kuis: Penempatan Foreign Key pada ERD",
          pertanyaan: `Satu dosen wali membimbing banyak mahasiswa, dan setiap mahasiswa hanya punya satu dosen wali (relasi 1:N). Di tabel mana kolom <code>id_dosen_wali</code> (Foreign Key) harus ditempatkan?`,
          pilihan: [
            "Di tabel dosen sebagai daftar panjang NIM",
            "Di tabel mahasiswa karena berada pada sisi banyak (N)",
            "Di tabel baru bernama semester tanpa Primary Key",
            "Tidak perlu disimpan karena cukup memakai nama dosen",
          ],
          jawabanBenar: 1,
          penjelasan: `Pada relasi 1:N, Foreign Key selalu ditaruh di sisi banyak (N) sehingga setiap baris mahasiswa menyimpan 1 ID dosen walinya secara atomik.`,
        },
      ],
    },
    {
      id: "bd-normalisasi",
      judul: "Normalisasi Basis Data (1NF–BCNF) & Anomali",
      ringkas: "Mendeteksi anomali, memahami functional dependency, 1NF, 2NF, 3NF, BCNF, dan denormalisasi.",
      langkah: [
        {
          id: "bd11",
          jenis: "materi-teks",
          judul: "Anomali Data, Functional Dependency & Bentuk Normal",
          isi: `<p>Tabel yang masih menggabungkan banyak entitas menimbulkan <strong>redundansi</strong> dan <strong>3 jenis anomali</strong>: <em>Insertion Anomaly</em> (tidak bisa menambah data induk tanpa transaksi), <em>Update Anomaly</em> (harus mengubah nilai yang sama di banyak baris), dan <em>Deletion Anomaly</em> (hapus satu transaksi ikut menghapus info master produk).</p>
  <ul>
    <li><strong>Functional Dependency (<code>A → B</code>)</strong>: nilai atribut <code>A</code> menentukan secara unik nilai atribut <code>B</code>.</li>
    <li><strong>1NF (First Normal Form)</strong>: setiap sel bernilai atomik (tunggal), tidak ada kolom berulang (mis. <code>telp1, telp2</code>) atau daftar koma dalam satu sel.</li>
    <li><strong>2NF</strong>: sudah 1NF dan <strong>tidak ada ketergantungan parsial</strong> — setiap kolom non-key bergantung penuh pada keseluruhan Primary Key (relevan saat PK gabungan/komposit).</li>
    <li><strong>3NF</strong>: sudah 2NF dan <strong>tidak ada ketergantungan transitif</strong> (kolom non-key bergantung pada kolom non-key lain, bukan langsung ke PK).</li>
    <li><strong>BCNF (Boyce-Codd Normal Form)</strong>: bentuk lebih ketat di mana setiap determinan harus merupakan <em>candidate key</em>. Terkadang <em>denormalisasi</em> disengaja setelahnya demi mempercepat kueri baca berskala besar.</li>
  </ul>`,
        },
        {
          id: "bd12",
          jenis: "kuis",
          judul: "Kuis: Identifikasi Pelanggaran 2NF vs 3NF",
          pertanyaan: `Tabel <code>karyawan(id_karyawan PK, nama, id_divisi, nama_divisi)</code> sudah memiliki PK tunggal dan sel atomik, namun <code>nama_divisi</code> bergantung pada <code>id_divisi</code> (bukan langsung ke PK). Bentuk normal mana yang belum terpenuhi?`,
          pilihan: ["1NF", "2NF", "3NF", "Tidak ada yang dilanggar"],
          jawabanBenar: 2,
          penjelasan: `Ketergantungan non-key ke non-key lain (id_karyawan → id_divisi → nama_divisi) adalah ketergantungan transitif yang melanggar 3NF.`,
        },
      ],
    },
    {
      id: "bd-sql-dasar",
      judul: "SQL Dasar: SELECT, WHERE, ORDER BY & LIMIT",
      ringkas: "Menulis kueri DQL pembacaan data dengan filter, pengurutan, pembatasan baris, dan catatan MySQL CLI.",
      langkah: [
        {
          id: "bd13",
          jenis: "materi",
          fileName: "sql_dasar.sql",
          judul: "SELECT, WHERE, ORDER BY & Catatan MySQL vs SQLite",
          isi: `<p><strong>SQL (Structured Query Language)</strong> mengolah data pada RDBMS dengan akhiran titik koma (<code>;</code>):</p>
  <ul>
    <li><strong>Urutan Kueri Pembacaan (DQL)</strong>: <code>SELECT kolom FROM tabel WHERE syarat ORDER BY kolom ASC|DESC LIMIT jumlah;</code>.</li>
    <li><strong>Memeriksa Struktur di MySQL CLI</strong>: pada MySQL Server, kita memakai <code>SHOW DATABASES;</code>, <code>USE nama_db;</code>, <code>SHOW TABLES;</code>, dan <code>DESCRIBE nama_tabel;</code> untuk melihat struktur kolom.</li>
    <li><strong>Catatan Dialek Sandbox</strong>: latihan eksekusi di platform ini berjalan di <strong>SQLite 3.36.0</strong> (direset otomatis tiap percobaan), sehingga perintah khusus CLI MySQL (<code>SHOW TABLES</code>, <code>DESCRIBE</code>) tidak dijalankan di editor melainkan diuji lewat kuis penalaran.</li>
  </ul>`,
          sqlSeed: SEED_MENU_ONLY,
          sqlDataset: [DATASET_MENU],
          kode: `SELECT nama, kategori, harga\nFROM menu\nWHERE kategori = 'Makanan'\nORDER BY harga DESC\nLIMIT 2;`,
        },
        {
          id: "bd14",
          jenis: "latihan",
          fileName: "latihan_select.sql",
          judul: "Latihan SQL: Filter Minuman dengan SELECT & ORDER BY",
          isi: `<p>Tulis kueri SQL untuk menampilkan daftar minuman berharga menengah ke atas dari tabel <code>menu</code>.</p>`,
          sqlSeed: SEED_MENU_ONLY,
          sqlDataset: [DATASET_MENU],
          tugas: [
            `Pilih tepat 2 kolom: <code>nama</code> dan <code>harga</code> dari tabel <code>menu</code>.`,
            `Saring hanya baris dengan <code>kategori = 'Minuman'</code> dan <code>harga >= 8000</code>.`,
            `Urutkan hasil dari <code>harga</code> termahal ke termurah (<code>ORDER BY harga DESC</code>).`,
          ],
          kodeAwal: `-- Tulis kueri SELECT, WHERE, dan ORDER BY di bawah ini\nSELECT \nFROM menu\n`,
          sqlExpected: {
            columns: ["nama", "harga"],
            orderSensitive: true,
            requireColumnNames: false,
            rows: [
              ["Matcha Latte", 22000],
              ["Kopi Susu", 18000],
            ],
          },
          petunjuk: `Gunakan <code>SELECT nama, harga FROM menu WHERE kategori = 'Minuman' AND harga >= 8000 ORDER BY harga DESC;</code>`,
          jawaban: `SELECT nama, harga\nFROM menu\nWHERE kategori = 'Minuman' AND harga >= 8000\nORDER BY harga DESC;`,
        },
        {
          id: "bd15",
          jenis: "kuis",
          judul: "Kuis: Perintah Inspeksi Tabel MySQL",
          pertanyaan: `Saat bekerja langsung di MySQL CLI, perintah manakah yang menampilkan daftar kolom, tipe data, dan kunci pada tabel <code>menu</code>?`,
          pilihan: [
            "SHOW COLUMNS DATABASE;",
            "DESCRIBE menu;",
            "SELECT * FROM COLUMNS;",
            "VIEW STRUCTURE menu;",
          ],
          jawabanBenar: 1,
          penjelasan: `Perintah DESCRIBE nama_tabel; (atau singkatnya DESC nama_tabel;) menampilkan skema kolom di MySQL CLI.`,
        },
      ],
    },
    {
      id: "bd-ddl-mysql",
      judul: "DDL: Tipe Data, CREATE TABLE & Constraint",
      ringkas: "Membuat skema tabel dengan PK, NOT NULL, UNIQUE, DEFAULT, serta perbedaan dialek MySQL vs SQLite.",
      langkah: [
        {
          id: "bd16",
          jenis: "materi",
          fileName: "ddl_tabel.sql",
          judul: "CREATE TABLE, Constraint & Dialek MySQL vs SQLite",
          isi: `<p>Perintah <strong>DDL (Data Definition Language)</strong> seperti <code>CREATE TABLE</code>, <code>ALTER TABLE</code>, dan <code>DROP TABLE</code> membentuk kerangka tabel:</p>
  <ul>
    <li><strong>Constraint Inti</strong>: <code>PRIMARY KEY</code> (unik &amp; wajib), <code>NOT NULL</code> (tidak boleh kosong), <code>UNIQUE</code> (tidak boleh kembar), <code>DEFAULT nilai</code> (nilai bawaan), serta <code>FOREIGN KEY (...) REFERENCES ...</code>.</li>
    <li><strong>Perbedaan Dialek MySQL vs SQLite</strong>:
      <ul>
        <li>Di <strong>MySQL</strong> (sesuai modul praktikum): pilih database dengan <code>CREATE DATABASE toko; USE toko;</code>, tipe teks memakai <code>VARCHAR(100)</code>, angka memakai <code>INT</code> / <code>DECIMAL(10,2)</code>, dan penomoran otomatis memakai <code>id INT AUTO_INCREMENT PRIMARY KEY</code>.</li>
        <li>Di <strong>SQLite 3.36</strong> (sandbox eksekusi): langsung jalankan <code>CREATE TABLE</code> tanpa <code>CREATE DATABASE/USE</code>, tipe teks umum memakai <code>TEXT</code>, dan penomoran otomatis wajib ditulis tepat sebagai <code>id INTEGER PRIMARY KEY AUTOINCREMENT</code>.</li>
      </ul>
    </li>
  </ul>`,
          kode: `CREATE TABLE kategori_produk (\n  id_kategori INTEGER PRIMARY KEY AUTOINCREMENT,\n  nama_kategori TEXT NOT NULL UNIQUE\n);\n\nINSERT INTO kategori_produk (nama_kategori) VALUES ('Minuman');\nSELECT * FROM kategori_produk;`,
        },
        {
          id: "bd17",
          jenis: "latihan",
          fileName: "buat_pelanggan.sql",
          judul: "Latihan SQL: CREATE TABLE & Constraint",
          isi: `<p>Buat tabel baru bernama <code>pelanggan</code> pada sandbox SQLite dengan constraint lengkap, lalu sisipkan 1 data uji.</p>`,
          tugas: [
            `Buat tabel <code>pelanggan</code> berisi kolom: <code>id_pelanggan INTEGER PRIMARY KEY AUTOINCREMENT</code>, <code>nama TEXT NOT NULL</code>, <code>email TEXT UNIQUE NOT NULL</code>, dan <code>kota TEXT DEFAULT 'Batam'</code>.`,
            `Jalankan <code>INSERT INTO pelanggan (nama, email) VALUES ('Sari', 'sari@mail.id');</code> (biarkan <code>kota</code> memakai nilai <code>DEFAULT</code>).`,
          ],
          kodeAwal: `-- 1. CREATE TABLE pelanggan (...)\n\n-- 2. INSERT 1 baris data Sari tanpa mengisi kota\n`,
          sqlVerify: `SELECT nama, email, kota FROM pelanggan ORDER BY id_pelanggan;`,
          sqlExpected: {
            columns: ["nama", "email", "kota"],
            orderSensitive: true,
            requireColumnNames: false,
            rows: [["Sari", "sari@mail.id", "Batam"]],
          },
          pola: [
            { pola: "CREATE\\s+TABLE\\s+pelanggan", pesan: "Membuat tabel bernama pelanggan", flags: "i" },
            { pola: "DEFAULT\\s+'Batam'", pesan: "Menerapkan constraint DEFAULT 'Batam' pada kolom kota", flags: "i" },
          ],
          petunjuk: `Tulis:\nCREATE TABLE pelanggan (\n  id_pelanggan INTEGER PRIMARY KEY AUTOINCREMENT,\n  nama TEXT NOT NULL,\n  email TEXT UNIQUE NOT NULL,\n  kota TEXT DEFAULT 'Batam'\n);\nINSERT INTO pelanggan (nama, email) VALUES ('Sari', 'sari@mail.id');`,
          jawaban: `CREATE TABLE pelanggan (\n  id_pelanggan INTEGER PRIMARY KEY AUTOINCREMENT,\n  nama TEXT NOT NULL,\n  email TEXT UNIQUE NOT NULL,\n  kota TEXT DEFAULT 'Batam'\n);\n\nINSERT INTO pelanggan (nama, email) VALUES ('Sari', 'sari@mail.id');`,
        },
        {
          id: "bd18",
          jenis: "kuis",
          judul: "Kuis: Penomoran Otomatis di MySQL",
          pertanyaan: `Pada MySQL Server, kata kunci apa yang ditambahkan pada definisi kolom Primary Key bertipe <code>INT</code> agar nilainya bertambah otomatis saat <code>INSERT</code>?`,
          pilihan: ["SERIAL_KEY", "AUTO_INCREMENT", "DEFAULT_NEXT", "IDENTITY_ROW"],
          jawabanBenar: 1,
          penjelasan: `Di MySQL sintaksnya adalah AUTO_INCREMENT (berbeda satu underscore dari AUTOINCREMENT milik SQLite).`,
        },
      ],
    },
    {
      id: "bd-crud",
      judul: "Manipulasi Data DML: INSERT, UPDATE & DELETE",
      ringkas: "Menambah, mengubah, dan menghapus baris data secara aman dengan klausa WHERE.",
      langkah: [
        {
          id: "bd19",
          jenis: "materi",
          fileName: "crud_demo.sql",
          judul: "INSERT, UPDATE, DELETE & Proteksi WHERE",
          isi: `<p>Perintah <strong>DML (Data Manipulation Language)</strong> mengelola isi baris di dalam tabel:</p>
  <ul>
    <li><code>INSERT INTO tabel (kolom1, kolom2) VALUES (nilai1, nilai2);</code> — menyisipkan baris baru (bisa sekaligus banyak baris dipisah koma).</li>
    <li><code>UPDATE tabel SET kolom = nilai_baru WHERE kondisi;</code> — memperbarui baris tertentu. <strong>Peringatan:</strong> lupa menulis <code>WHERE</code> akan menimpa <em>seluruh baris</em> dalam tabel!</li>
    <li><code>DELETE FROM tabel WHERE kondisi;</code> — menghapus baris yang memenuhi kondisi (jika tabel lain masih merujuk baris ini melalui Foreign Key, penghapusan akan ditolak demi integritas).</li>
  </ul>`,
          sqlSeed: SEED_MENU_ONLY,
          sqlDataset: [DATASET_MENU],
          kode: `UPDATE menu SET harga = 26000 WHERE nama = 'Nasi Goreng';\nSELECT nama, harga FROM menu WHERE id_menu = 1;`,
        },
        {
          id: "bd20",
          jenis: "latihan",
          fileName: "latihan_crud.sql",
          judul: "Latihan SQL: INSERT, UPDATE & DELETE Tabel Menu",
          isi: `<p>Sandbox akan mereset tabel <code>menu</code> ke kondisi awal setiap kali kamu menekan Jalankan / Periksa. Lakukan tiga operasi CRUD berikut secara berurutan:</p>`,
          sqlSeed: SEED_MENU_ONLY,
          sqlDataset: [DATASET_MENU],
          tugas: [
            `Sisipkan menu baru: <code>nama = 'Jus Alpukat'</code>, <code>kategori = 'Minuman'</code>, <code>harga = 18000</code>, <code>stok = 12</code>.`,
            `Ubah <code>harga</code> untuk menu <code>'Es Teh'</code> menjadi <code>6000</code>.`,
            `Hapus baris menu <code>'Kerupuk'</code> dari tabel <code>menu</code>.`,
          ],
          kodeAwal: `-- 1. INSERT Jus Alpukat\n\n-- 2. UPDATE harga Es Teh menjadi 6000\n\n-- 3. DELETE Kerupuk\n`,
          sqlVerify: `SELECT nama, kategori, harga, stok FROM menu ORDER BY nama ASC;`,
          sqlExpected: {
            columns: ["nama", "kategori", "harga", "stok"],
            orderSensitive: true,
            requireColumnNames: false,
            rows: [
              ["Es Teh", "Minuman", 6000, 30],
              ["Jus Alpukat", "Minuman", 18000, 12],
              ["Kopi Susu", "Minuman", 18000, 10],
              ["Matcha Latte", "Minuman", 22000, 8],
              ["Mie Ayam", "Makanan", 20000, 12],
              ["Nasi Goreng", "Makanan", 25000, 15],
            ],
          },
          petunjuk: `Tulis tiga perintah: <code>INSERT INTO menu (nama, kategori, harga, stok) VALUES ('Jus Alpukat', 'Minuman', 18000, 12);</code>, <code>UPDATE menu SET harga = 6000 WHERE nama = 'Es Teh';</code>, dan <code>DELETE FROM menu WHERE nama = 'Kerupuk';</code>.`,
          jawaban: `INSERT INTO menu (nama, kategori, harga, stok) VALUES ('Jus Alpukat', 'Minuman', 18000, 12);\nUPDATE menu SET harga = 6000 WHERE nama = 'Es Teh';\nDELETE FROM menu WHERE nama = 'Kerupuk';`,
        },
        {
          id: "bd21",
          jenis: "kuis",
          judul: "Kuis: Bahaya Lupa WHERE pada DELETE",
          pertanyaan: `Apa yang terjadi jika admin menjalankan <code>DELETE FROM menu;</code> tanpa klausa <code>WHERE</code>?`,
          pilihan: [
            "Hanya baris terakhir yang dihapus",
            "Seluruh isi baris pada tabel menu terhapus",
            "SQL otomatis menolak perintah karena tidak ada LIMIT",
            "Struktur kolom dan tabel ikut terhapus seperti DROP TABLE",
          ],
          jawabanBenar: 1,
          penjelasan: `Tanpa WHERE, DELETE menghapus seluruh baris data, namun struktur tabelnya tetap ada (berbeda dengan DROP TABLE yang menghapus tabel beserta skemanya).`,
        },
      ],
    },
    {
      id: "bd-groupby",
      judul: "Agregasi, GROUP BY & HAVING",
      ringkas: "Menghitung COUNT/SUM/AVG/MIN/MAX per kelompok dan menyaring kelompok memakai HAVING.",
      langkah: [
        {
          id: "bd22",
          jenis: "materi",
          fileName: "agregasi.sql",
          judul: "5 Fungsi Agregat, GROUP BY & Perbedaan WHERE vs HAVING",
          isi: `<p>Fungsi agregat merangkum banyak baris menjadi satu nilai ringkas: <code>COUNT()</code>, <code>SUM()</code>, <code>AVG()</code>, <code>MIN()</code>, dan <code>MAX()</code>.</p>
  <ul>
    <li><strong><code>GROUP BY kolom</code></strong>: mengelompokkan baris berdasarkan nilai kolom tertentu sebelum agregasi dihitung per kelompok.</li>
    <li><strong><code>WHERE</code> vs <code>HAVING</code></strong>: <code>WHERE</code> menyaring baris mentah <strong>sebelum</strong> dikelompokkan; <code>HAVING</code> menyaring kelompok hasil agregasi <strong>setelah</strong> <code>GROUP BY</code> dijalankan (misal <code>HAVING SUM(qty) >= 3</code>).</li>
  </ul>`,
          sqlSeed: SEED_FOOD_FULL,
          sqlDataset: [DATASET_PESANAN],
          kode: `SELECT kategori, COUNT(*) AS jumlah_menu, AVG(harga) AS rata_harga\nFROM menu\nGROUP BY kategori\nHAVING COUNT(*) >= 2;`,
        },
        {
          id: "bd23",
          jenis: "latihan",
          fileName: "latihan_groupby.sql",
          judul: "Latihan SQL: Rekap Porsi per Menu dengan GROUP BY & HAVING",
          isi: `<p>Gunakan tabel <code>pesanan</code> untuk merangkum total porsi terjual per menu yang laris.</p>`,
          sqlSeed: SEED_FOOD_FULL,
          sqlDataset: [DATASET_PESANAN],
          tugas: [
            `Tampilkan kolom <code>id_menu</code> dan total jumlah porsi (<code>SUM(qty)</code>) dari tabel <code>pesanan</code>.`,
            `Kelompokkan berdasarkan <code>id_menu</code>, lalu saring dengan <code>HAVING</code> hanya menu yang total porsinya <code>>= 3</code>.`,
            `Urutkan hasil dari total porsi terbanyak (<code>DESC</code>). Alias kolom bebas.`,
          ],
          kodeAwal: `SELECT id_menu, SUM(qty) AS total_porsi\nFROM pesanan\n-- Lengkapi GROUP BY, HAVING, dan ORDER BY\n`,
          sqlExpected: {
            columns: ["id_menu", "total_porsi"],
            orderSensitive: true,
            requireColumnNames: false,
            rows: [
              [1, 5],
              [3, 4],
              [2, 3],
            ],
          },
          petunjuk: `Tambahkan <code>GROUP BY id_menu HAVING SUM(qty) >= 3 ORDER BY SUM(qty) DESC;</code>`,
          jawaban: `SELECT id_menu, SUM(qty) AS total_porsi\nFROM pesanan\nGROUP BY id_menu\nHAVING SUM(qty) >= 3\nORDER BY total_porsi DESC;`,
        },
        {
          id: "bd24",
          jenis: "kuis",
          judul: "Kuis: WHERE vs HAVING",
          pertanyaan: `Klausa mana yang wajib dipakai bila ingin menyaring hasil perhitungan <code>SUM(qty) > 5</code> setelah pengelompokan?`,
          pilihan: ["WHERE", "HAVING", "ORDER BY", "GROUP BY"],
          jawabanBenar: 1,
          penjelasan: `WHERE tidak bisa menguji hasil fungsi agregat seperti SUM() pada kelompok; penyaringan hasil agregasi per kelompok dilakukan memakai HAVING setelah GROUP BY.`,
        },
      ],
    },
    {
      id: "bd-join-subquery",
      judul: "JOIN Relasional & Subquery",
      ringkas: "Menggabungkan tabel dengan INNER/LEFT/RIGHT JOIN serta menulis kueri bersarang (subquery).",
      langkah: [
        {
          id: "bd25",
          jenis: "materi",
          fileName: "join_subquery.sql",
          judul: "INNER JOIN, LEFT/RIGHT JOIN & Subquery",
          isi: `<p>Untuk menyatukan kembali tabel-tabel yang sudah dinormalisasi, kita memakai <strong>JOIN</strong> dan <strong>Subquery</strong>:</p>
  <ul>
    <li><strong><code>INNER JOIN</code></strong>: hanya menampilkan baris yang memiliki pasangan cocok di kedua tabel.</li>
    <li><strong><code>LEFT JOIN</code></strong>: mempertahankan seluruh baris tabel kiri walaupun belum ada pasangan di tabel kanan (kolom kanan menjadi <code>NULL</code>).</li>
    <li><strong>Catatan Dialek <code>RIGHT JOIN</code></strong>: di MySQL (sesuai materi) terdapat <code>RIGHT JOIN</code> yang mempertahankan seluruh baris tabel kanan. Karena sandbox memakai <strong>SQLite 3.36.0</strong> (yang baru mendukung <code>RIGHT JOIN</code> mulai versi 3.39), latihan eksekusi berfokus pada <code>INNER JOIN</code> &amp; <code>LEFT JOIN</code> (padanannya cukup membalik urutan tabel), sedangkan konsep <code>RIGHT JOIN</code> tetap diuji melalui kuis.</li>
    <li><strong>Subquery</strong>: kueri <code>SELECT</code> di dalam tanda kurung pada klausa <code>WHERE</code> (misal <code>WHERE harga > (SELECT AVG(harga) FROM menu)</code> atau memakai <code>IN</code> / <code>NOT IN</code>).</li>
  </ul>`,
          sqlSeed: SEED_FOOD_FULL,
          sqlDataset: [DATASET_PELANGGAN, DATASET_MENU, DATASET_PESANAN],
          kode: `SELECT pl.nama AS pelanggan, m.nama AS menu, ps.qty\nFROM pesanan ps\nINNER JOIN pelanggan pl ON ps.id_pelanggan = pl.id_pelanggan\nINNER JOIN menu m ON ps.id_menu = m.id_menu\nLIMIT 4;`,
        },
        {
          id: "bd26",
          jenis: "latihan",
          fileName: "latihan_left_join.sql",
          judul: "Latihan SQL: Hitung Transaksi Pelanggan dengan LEFT JOIN",
          isi: `<p>Tampilkan seluruh pelanggan (termasuk <code>Deni</code> yang belum pernah memesan) beserta jumlah pesanannya.</p>`,
          sqlSeed: SEED_FOOD_FULL,
          sqlDataset: [DATASET_PELANGGAN, DATASET_PESANAN],
          tugas: [
            `Gunakan <code>LEFT JOIN</code> dari tabel <code>pelanggan</code> ke <code>pesanan</code> berdasarkan <code>id_pelanggan</code>.`,
            `Tampilkan tepat 2 kolom: <code>nama</code> pelanggan dan jumlah transaksi memakai <code>COUNT(pesanan.id_pesanan)</code> (bukan <code>COUNT(*)</code> agar yang belum memesan bernilai <code>0</code>).`,
            `Kelompokkan per pelanggan dan urutkan dari jumlah transaksi terbanyak (<code>DESC</code>).`,
          ],
          kodeAwal: `SELECT pl.nama, COUNT(ps.id_pesanan) AS jml_pesan\nFROM pelanggan pl\n-- Lengkapi LEFT JOIN, GROUP BY, dan ORDER BY\n`,
          sqlExpected: {
            columns: ["nama", "jml_pesan"],
            orderSensitive: true,
            requireColumnNames: false,
            rows: [
              ["Ani", 3],
              ["Citra", 2],
              ["Budi", 1],
              ["Deni", 0],
            ],
          },
          pola: [
            { pola: "LEFT\\s+(OUTER\\s+)?JOIN", pesan: "Menggunakan LEFT JOIN agar pelanggan tanpa pesanan tetap tampil", flags: "i" },
          ],
          petunjuk: `Tambahkan <code>LEFT JOIN pesanan ps ON pl.id_pelanggan = ps.id_pelanggan GROUP BY pl.id_pelanggan, pl.nama ORDER BY jml_pesan DESC;</code>`,
          jawaban: `SELECT pl.nama, COUNT(ps.id_pesanan) AS jml_pesan\nFROM pelanggan pl\nLEFT JOIN pesanan ps ON pl.id_pelanggan = ps.id_pelanggan\nGROUP BY pl.id_pelanggan, pl.nama\nORDER BY jml_pesan DESC;`,
        },
        {
          id: "bd27",
          jenis: "latihan",
          fileName: "latihan_subquery.sql",
          judul: "Latihan SQL: Filter Menu di Atas Rata-Rata via Subquery",
          isi: `<p>Gunakan <strong>subquery</strong> (tanpa menulis angka rata-rata secara manual) untuk mencari menu yang lebih mahal daripada rata-rata harga seluruh menu.</p>`,
          sqlSeed: SEED_MENU_ONLY,
          sqlDataset: [DATASET_MENU],
          tugas: [
            `Pilih kolom <code>nama</code> dan <code>harga</code> dari tabel <code>menu</code>.`,
            `Saring menggunakan <code>WHERE harga > (SELECT AVG(harga) FROM menu)</code>.`,
            `Urutan baris bebas (tidak wajib ORDER BY).`,
          ],
          kodeAwal: `SELECT nama, harga\nFROM menu\n-- Gunakan subquery pada WHERE\n`,
          sqlExpected: {
            columns: ["nama", "harga"],
            orderSensitive: false,
            requireColumnNames: false,
            rows: [
              ["Nasi Goreng", 25000],
              ["Kopi Susu", 18000],
              ["Matcha Latte", 22000],
              ["Mie Ayam", 20000],
            ],
          },
          pola: [
            { pola: "\\(\\s*SELECT\\s+AVG\\s*\\(", pesan: "Menggunakan subquery dengan SELECT AVG(...)", flags: "i" },
          ],
          petunjuk: `Tulis <code>SELECT nama, harga FROM menu WHERE harga > (SELECT AVG(harga) FROM menu);</code>`,
          jawaban: `SELECT nama, harga\nFROM menu\nWHERE harga > (SELECT AVG(harga) FROM menu);`,
        },
        {
          id: "bd28",
          jenis: "kuis",
          judul: "Kuis: Perilaku RIGHT JOIN di MySQL",
          pertanyaan: `Pada MySQL, apa hasil dari <code>pesanan RIGHT JOIN pelanggan ON pesanan.id_pelanggan = pelanggan.id_pelanggan</code> apabila ada pelanggan bernama Deni yang belum pernah memesan?`,
          pilihan: [
            "Deni tidak muncul karena tidak ada di tabel pesanan",
            "Deni tetap muncul satu baris dengan kolom dari tabel pesanan bernilai NULL",
            "Seluruh baris pesanan dihapus otomatis oleh MySQL",
            "Terjadi error karena pelanggan diletakkan di sisi kanan",
          ],
          jawabanBenar: 1,
          penjelasan: `RIGHT JOIN mempertahankan semua baris dari tabel sebelah kanan (pelanggan), mengisi kolom dari tabel kiri yang tidak cocok dengan NULL.`,
        },
      ],
    },
    {
      id: "bd-operator-view-index",
      judul: "Operator, Fungsi, Administrasi, View & Index",
      ringkas: "Operator BETWEEN/IN/LIKE, fungsi tanggal MySQL vs SQLite, GRANT/REVOKE, CREATE VIEW & CREATE INDEX.",
      langkah: [
        {
          id: "bd29",
          jenis: "materi",
          fileName: "view_index.sql",
          judul: "Operator, Administrasi MySQL, CREATE VIEW & CREATE INDEX",
          isi: `<p>Melengkapi SQL menengah dengan operator pencocokan, administrasi hak akses, View, dan Index:</p>
  <ul>
    <li><strong>Operator Khusus</strong>: <code>BETWEEN a AND b</code>, <code>IN ('A', 'B')</code>, pola teks <code>LIKE 'N%'</code>, serta cek kosong <code>IS NULL</code> / <code>IS NOT NULL</code>.</li>
    <li><strong>Catatan Dialek Fungsi Tanggal</strong>: di <strong>MySQL</strong> memakai <code>YEAR(tgl)</code>, <code>MONTH(tgl)</code>, <code>CURDATE()</code>, <code>NOW()</code>; di <strong>SQLite</strong> memakai <code>strftime('%Y', tgl)</code> dan <code>date('now')</code>.</li>
    <li><strong>Administrasi MySQL (Non-Sandbox)</strong>: manajemen hak akses di MySQL memakai <code>CREATE USER</code>, <code>GRANT SELECT ON toko.* TO 'staf'@'localhost'</code>, <code>REVOKE</code>, dan <code>ALTER USER</code> berprinsip <em>least privilege</em> (hak minimum sesuai tugas). Perintah administrasi multi-user ini tidak berjalan di SQLite sandbox dan diuji lewat kuis.</li>
    <li><strong><code>CREATE VIEW</code></strong>: membuat <em>tabel virtual</em> tersimpan dari kueri <code>SELECT</code> untuk menyederhanakan laporan berulang tanpa menyalin data fisik.</li>
    <li><strong><code>CREATE INDEX</code></strong>: membuat struktur indeks pada kolom yang sering dicari/di-<code>JOIN</code> agar <code>SELECT</code> jauh lebih cepat (dengan <em>trade-off</em> sedikit memperlambat <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> dan memakai ruang disk ekstra).</li>
  </ul>`,
          sqlSeed: SEED_MENU_ONLY,
          sqlDataset: [DATASET_MENU],
          kode: `CREATE VIEW v_minuman AS\nSELECT nama, harga FROM menu WHERE kategori = 'Minuman';\n\nCREATE INDEX idx_menu_harga ON menu(harga);\n\nSELECT * FROM v_minuman ORDER BY harga DESC;`,
        },
        {
          id: "bd30",
          jenis: "latihan",
          fileName: "latihan_view_index.sql",
          judul: "Latihan SQL: Membuat VIEW dan INDEX pada Tabel Menu",
          isi: `<p>Buat sebuah <strong>View</strong> untuk menyaring menu kelas atas sekaligus tambahkan <strong>Index</strong> pada kolom kategori. Sistem akan memverifikasi keduanya dengan kueri lanjutan terhadap view dan katalog indeks SQLite.</p>`,
          sqlSeed: SEED_MENU_ONLY,
          sqlDataset: [DATASET_MENU],
          tugas: [
            `Buat view bernama <code>v_menu_mahal</code> berisi kolom <code>nama</code>, <code>kategori</code>, dan <code>harga</code> dari tabel <code>menu</code> yang memiliki <code>harga >= 20000</code>.`,
            `Buat index bernama <code>idx_menu_kategori</code> pada tabel <code>menu</code> kolom <code>(kategori)</code>.`,
          ],
          kodeAwal: `-- 1. CREATE VIEW v_menu_mahal AS ...\n\n-- 2. CREATE INDEX idx_menu_kategori ON ...\n`,
          sqlVerify: `SELECT v.nama, v.kategori, v.harga, (SELECT COUNT(*) FROM sqlite_master WHERE type='index' AND name='idx_menu_kategori' AND tbl_name='menu') AS ada_index FROM v_menu_mahal v ORDER BY v.harga DESC;`,
          sqlExpected: {
            columns: ["nama", "kategori", "harga", "ada_index"],
            orderSensitive: true,
            requireColumnNames: false,
            rows: [
              ["Nasi Goreng", "Makanan", 25000, 1],
              ["Matcha Latte", "Minuman", 22000, 1],
              ["Mie Ayam", "Makanan", 20000, 1],
            ],
          },
          pola: [
            { pola: "CREATE\\s+VIEW\\s+v_menu_mahal\\s+AS", pesan: "Membuat VIEW v_menu_mahal", flags: "i" },
            { pola: "CREATE\\s+INDEX\\s+idx_menu_kategori\\s+ON\\s+menu", pesan: "Membuat INDEX idx_menu_kategori pada tabel menu", flags: "i" },
          ],
          petunjuk: `Tulis:\nCREATE VIEW v_menu_mahal AS\nSELECT nama, kategori, harga FROM menu WHERE harga >= 20000;\nCREATE INDEX idx_menu_kategori ON menu(kategori);`,
          jawaban: `CREATE VIEW v_menu_mahal AS\nSELECT nama, kategori, harga FROM menu WHERE harga >= 20000;\n\nCREATE INDEX idx_menu_kategori ON menu(kategori);`,
        },
        {
          id: "bd31",
          jenis: "kuis",
          judul: "Kuis: Administrasi Hak Akses MySQL",
          pertanyaan: `Akun staf laporan hanya perlu membaca tabel <code>pesanan</code> di MySQL tanpa boleh menghapus atau mengubah isinya. Perintah dan prinsip apa yang tepat?`,
          pilihan: [
            "GRANT ALL PRIVILEGES dengan prinsip full admin",
            "GRANT SELECT ON ... dengan prinsip least privilege",
            "REVOKE SELECT ON ... agar tabel terkunci",
            "CREATE INDEX ON user untuk membatasi login",
          ],
          jawabanBenar: 1,
          penjelasan: `Prinsip least privilege memberikan izin seminimal mungkin sesuai kebutuhan kerja — cukup GRANT SELECT saja, dan hak bisa dicabut dengan REVOKE.`,
        },
      ],
    },
    {
      id: "bd-drill",
      judul: "Studi Kasus SQL Drill (Pemesanan Makanan)",
      ringkas: "Menggabungkan 3 tabel (pelanggan, menu, pesanan), agregasi, HAVING, dan pengurutan laporan.",
      langkah: [
        {
          id: "bd32",
          jenis: "materi-teks",
          judul: "Strategi Menyusun Laporan SQL Multi-Tabel",
          isi: `<p>Sebelum menulis kueri laporan bisnis multi-tabel (seperti sistem pemesanan makanan pada studi kasus ini), ikuti alur urutan logis SQL:</p>
  <ol>
    <li><strong><code>FROM</code> &amp; <code>JOIN</code></strong>: hubungkan tabel fakta transaksi (<code>pesanan</code>) ke tabel master (<code>pelanggan</code> dan <code>menu</code>) lewat pasangan PK–FK.</li>
    <li><strong><code>WHERE</code></strong>: saring baris transaksi mentah bila ada syarat waktu atau kategori.</li>
    <li><strong><code>GROUP BY</code></strong>: kelompokkan per entitas laporan (misal per pelanggan).</li>
    <li><strong><code>HAVING</code></strong>: saring hasil agregasi per kelompok (misal total belanja minimal).</li>
    <li><strong><code>SELECT</code> &amp; <code>ORDER BY</code></strong>: pilih kolom akhir dan urutkan laporan dari nilai terbesar ke terkecil.</li>
  </ol>`,
        },
        {
          id: "bd33",
          jenis: "latihan",
          fileName: "drill_laporan.sql",
          judul: "Proyek SQL Drill: Laporan Pelanggan Loyal (3 Tabel)",
          isi: `<p>Gabungkan tiga tabel sistem pemesanan makanan untuk mencari pelanggan dengan total belanja besar.</p>`,
          sqlSeed: SEED_FOOD_FULL,
          sqlDataset: [DATASET_PELANGGAN, DATASET_MENU, DATASET_PESANAN],
          tugas: [
            `Gabungkan <code>pesanan</code>, <code>pelanggan</code>, dan <code>menu</code> menggunakan <code>INNER JOIN</code>.`,
            `Tampilkan tepat 2 kolom: <code>nama</code> pelanggan dan total belanja (<code>SUM(ps.qty * m.harga)</code>).`,
            `Kelompokkan berdasarkan pelanggan, saring yang total belanjanya <code>>= 70000</code> memakai <code>HAVING</code>, lalu urutkan dari total belanja terbesar (<code>DESC</code>).`,
          ],
          kodeAwal: `SELECT pl.nama, SUM(ps.qty * m.harga) AS total_belanja\nFROM pesanan ps\n-- Lengkapi 2 INNER JOIN, GROUP BY, HAVING, dan ORDER BY\n`,
          sqlExpected: {
            columns: ["nama", "total_belanja"],
            orderSensitive: true,
            requireColumnNames: false,
            rows: [
              ["Citra", 119000],
              ["Ani", 88000],
            ],
          },
          pola: [
            { pola: "INNER\\s+JOIN|JOIN", pesan: "Menggabungkan tabel transaksi dan master dengan JOIN", flags: "i" },
            { pola: "GROUP\\s+BY[\\s\\S]+HAVING", pesan: "Mengelompokkan data dengan GROUP BY dan menyaringnya via HAVING", flags: "i" },
          ],
          petunjuk: `Hubungkan <code>INNER JOIN pelanggan pl ON ps.id_pelanggan = pl.id_pelanggan INNER JOIN menu m ON ps.id_menu = m.id_menu</code> lalu tambahkan <code>GROUP BY pl.id_pelanggan, pl.nama HAVING SUM(ps.qty * m.harga) >= 70000 ORDER BY total_belanja DESC;</code>.`,
          jawaban: `SELECT pl.nama, SUM(ps.qty * m.harga) AS total_belanja\nFROM pesanan ps\nINNER JOIN pelanggan pl ON ps.id_pelanggan = pl.id_pelanggan\nINNER JOIN menu m ON ps.id_menu = m.id_menu\nGROUP BY pl.id_pelanggan, pl.nama\nHAVING SUM(ps.qty * m.harga) >= 70000\nORDER BY total_belanja DESC;`,
        },
        {
          id: "bd34",
          jenis: "kuis",
          judul: "Kuis Penutup: Urutan Logis Eksekusi SQL",
          pertanyaan: `Dalam pemrosesan kueri SQL, manakah urutan tahapan logis yang benar sebelum hasil akhir diurutkan oleh <code>ORDER BY</code>?`,
          pilihan: [
            "SELECT → ORDER BY → FROM → GROUP BY",
            "FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT",
            "HAVING → WHERE → FROM → SELECT",
            "WHERE → GROUP BY → FROM → JOIN",
          ],
          jawabanBenar: 1,
          penjelasan: `Database membentuk sumber data (FROM/JOIN), memfilter baris (WHERE), mengelompokkan (GROUP BY), menyaring grup (HAVING), memproyeksikan kolom (SELECT), lalu mengurutkan (ORDER BY).`,
        },
      ],
    },
  ],
};

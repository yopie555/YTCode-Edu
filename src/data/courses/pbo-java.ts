import type { CourseDefinition } from "@/types/course";
import { pboJavaExamQuestions } from "@/data/exams/pbo-exam";

export const pboJavaCourse: CourseDefinition = {
  id: "pbo-java",
  slug: "pbo-java",
  title: "Pemrograman Berorientasi Objek (Java)",
  subtitle: "4 pilar OOP, generics/collections, lambda/Stream, SOLID & proyek konsol",
  description:
    "Menguasai Object-Oriented Programming dengan Java 15: class & object, constructor & overloading, enkapsulasi, inheritance, polymorphism, abstract class, interface, exception handling, generics/collections, Stream API, SOLID, unit testing & Git.",
  language: "java",
  levelLabel: "Menengah · 15 Pelajaran",
  estimatedMeetings: "±15 pertemuan",
  accentColor: "#ea580c",
  badgeText: "JAVA",
  topics: ["4 Pilar OOP", "Collections & Stream", "SOLID & Pola Desain"],
  roadmap: [
    "1 · Class & Overloading",
    "2 · Enkapsulasi & Pewarisan",
    "3 · Abstraksi & Exception",
    "4 · Collections, Stream & SOLID",
  ],
  examQuestions: pboJavaExamQuestions,
  glossary: [
    { term: "Class & Object", meaning: "Class adalah cetak biru (blueprint); object adalah wujud nyata yang dibuat lewat operator new." },
    { term: "Constructor", meaning: "Blok inisialisasi bernama sama dengan class dan tanpa return type (bahkan tanpa void)." },
    { term: "Overloading", meaning: "Beberapa method/constructor bernama sama dengan daftar parameter berbeda (jumlah, tipe, atau urutan)." },
    { term: "Enkapsulasi", meaning: "Menyembunyikan atribut dengan private dan membatasi aksesnya via getter/setter bervalidasi." },
    { term: "Inheritance (extends)", meaning: "Pewarisan atribut dan method dari superclass ke subclass, dilengkapi super(...)." },
    { term: "Polymorphism & @Override", meaning: "Referensi bertipe induk memanggil implementasi method subclass saat runtime (dynamic binding)." },
    { term: "Abstract vs Interface", meaning: "Abstract class dapat menyimpan state/method konkret; interface kontrak murni yang bisa di-implements banyak sekaligus." },
    { term: "Exception (try-catch-finally)", meaning: "Menangani kesalahan runtime dengan throw/throws dan custom exception turunan Exception." },
    { term: "Generics <T> & Collections", meaning: "Keamanan tipe kompilasi pada List (duplikat boleh), Set (unik), dan Map (key-value)." },
    { term: "Lambda, Stream & SOLID", meaning: "Pemrograman deklaratif Java modern dan 5 prinsip desain class yang bersih." },
  ],
  readiness: [
    {
      judul: "Class, object, constructor & overloading",
      bisa: "Membuat class berparameter, constructor dengan this, serta method/constructor overloading.",
      langkah: ["pbo4", "pbo7", "pbo10"],
    },
    {
      judul: "Enkapsulasi, inheritance & polymorphism",
      bisa: "Melindungi field private lewat setter, mewarisi dengan extends/super, serta overriding @Override.",
      langkah: ["pbo13", "pbo16", "pbo19"],
    },
    {
      judul: "Abstract class, interface & exception handling",
      bisa: "Merancang abstract class, multiple interface, dan try-catch + custom exception.",
      langkah: ["pbo22", "pbo25", "pbo28"],
    },
    {
      judul: "Generics, Collections, Lambda & Stream API",
      bisa: "Mengolah List/Set/Map secara aman tipe serta menyaring data deklaratif via Stream.",
      langkah: ["pbo31", "pbo34"],
    },
    {
      judul: "SOLID, Design Pattern, Testing/Git & Proyek OOP",
      bisa: "Menerapkan Singleton, memahami JUnit/Git, dan membangun sistem keranjang toko OOP utuh.",
      langkah: ["pbo37", "pbo40", "pbo41", "pbo43"],
    },
  ],
  lessons: [
    {
      id: "pbo-paradigma",
      judul: "Paradigma OOP vs Prosedural",
      ringkas: "Memahami perbedaan cara berpikir prosedural vs Object-Oriented dan relevansinya di industri.",
      langkah: [
        {
          id: "pbo1",
          jenis: "materi-teks",
          judul: "Dari Prosedural ke Object-Oriented Programming",
          isi: `<p>Sebelum menulis kode Java, penting memahami mengapa perangkat lunak modern memakai paradigma <strong>OOP (Object-Oriented Programming)</strong>:</p>
  <ul>
    <li><strong>Prosedural vs OOP</strong>: pemrograman prosedural memisahkan data (variabel global/array) dan fungsi yang mengolahnya secara terpisah. Sebaliknya, <strong>OOP menyatukan data (<em>atribut/state</em>) dan perilaku (<em>method/behavior</em>)</strong> ke dalam satu unit bernama <strong>Object</strong>.</li>
    <li><strong>Class vs Object</strong>: <em>Class</em> adalah cetak biru (<em>blueprint</em>), sedangkan <em>Object</em> adalah wujud nyata yang diciptakan di memori dari cetak biru tersebut.</li>
    <li><strong>4 Pilar OOP</strong>: <em>Enkapsulasi</em> (melindungi data), <em>Inheritance</em> (pewarisan sifat), <em>Polymorphism</em> (satu kontrak banyak bentuk), dan <em>Abstraksi</em> (menyembunyikan kerumitan detail).</li>
    <li><strong>Di Industri Saat Ini</strong>: konsep OOP Java menjadi fondasi pengembangan backend enterprise (Spring Boot), aplikasi mobile (Android/Kotlin), hingga arsitektur gim dan sistem informasi berskala besar.</li>
  </ul>
  <p><em>Catatan Lingkungan Praktikum:</em> Semua contoh dan latihan Java pada platform ini dikompilasi dan dijalankan langsung di sandbox server <strong>Java 15 (OpenJDK)</strong> menggunakan satu berkas utama bernama <code>Main.java</code> yang berisi <code>public class Main</code> — kamu tidak perlu repot memasang IDE desktop secara manual.</p>`,
        },
        {
          id: "pbo2",
          jenis: "kuis",
          judul: "Kuis: Paradigma Prosedural vs OOP",
          pertanyaan: `Apa perbedaan utama antara pemrograman prosedural dan pemrograman berorientasi objek (OOP)?`,
          pilihan: [
            "Prosedural hanya berjalan di terminal, sedangkan OOP hanya di browser",
            "Prosedural memisahkan data dan fungsi, sedangkan OOP menyatukan data dan perilaku dalam object",
            "OOP tidak menggunakan percabangan if maupun perulangan for",
            "Prosedural wajib memiliki class abstrak sebelum variabel dibuat",
          ],
          jawabanBenar: 1,
          penjelasan: `Pada OOP, atribut (state) dan method (behavior) dibungkus bersama dalam objek berdasarkan cetak biru class sehingga kode lebih modular.`,
        },
      ],
    },
    {
      id: "pbo-class-object",
      judul: "Class, Object, Atribut & Method",
      ringkas: "Membuat class beratribut dan bermethod lalu membentuk banyak object memakai operator new.",
      langkah: [
        {
          id: "pbo3",
          jenis: "materi",
          fileName: "Main.java",
          judul: "Membuat Class, Instansiasi Object (new) & Memanggil Method",
          isi: `<p>Pada satu berkas <code>Main.java</code>, hanya boleh ada satu <code>public class Main</code> (tempat method <code>main</code> dijalankan). Class pendukung lain seperti <code>Produk</code> ditulis di file yang sama tanpa kata kunci <code>public</code>:</p>
  <ul>
    <li><strong>Atribut</strong>: variabel di dalam class yang menyimpan data tiap object.</li>
    <li><strong>Method</strong>: fungsi di dalam class yang menggambarkan aksi object.</li>
    <li><strong>Instansiasi (<code>new</code>)</strong>: menciptakan object nyata, misalnya <code>Produk p1 = new Produk();</code>. Satu class dapat melahirkan banyak object yang datanya saling bebas.</li>
  </ul>`,
          kode: `class Produk {\n    String nama;\n    int harga;\n\n    void tampilkan() {\n        System.out.println(nama + " - Rp" + harga);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Produk p1 = new Produk();\n        p1.nama = "Kopi";\n        p1.harga = 15000;\n        p1.tampilkan();\n    }\n}`,
        },
        {
          id: "pbo4",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Membuat Class Mahasiswa & Object",
          isi: `<p>Tuliskan <code>class Mahasiswa</code> di atas <code>public class Main</code> pada berkas <code>Main.java</code> yang sama.</p>`,
          tugas: [
            `Pada <code>class Mahasiswa</code>: deklarasikan atribut <code>String nama;</code> dan <code>String nim;</code>, serta method <code>void tampilkanInfo()</code> yang mencetak <code>"Nama: " + nama + " (" + nim + ")"</code>.`,
            `Di dalam <code>Main.main</code>: instansiasikan object <code>new Mahasiswa()</code>, isi <code>nama = "Rani"</code> dan <code>nim = "2026001"</code>, lalu panggil <code>tampilkanInfo()</code>.`,
          ],
          kodeAwal: `class Mahasiswa {\n    // Tambahkan atribut nama, nim dan method tampilkanInfo()\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        // Buat objek Mahasiswa dan panggil tampilkanInfo()\n    }\n}`,
          output: ["Nama: Rani (2026001)"],
          pola: [
            { pola: "class\\s+Mahasiswa\\b", pesan: "Mendefinisikan class Mahasiswa" },
            { pola: "void\\s+tampilkanInfo\\s*\\(\\s*\\)", pesan: "Memiliki method tampilkanInfo() pada Mahasiswa" },
            { pola: "new\\s+Mahasiswa\\s*\\(\\s*\\)", pesan: "Melakukan instansiasi object dengan new Mahasiswa()" },
            { pola: "\\.tampilkanInfo\\s*\\(\\s*\\)", pesan: "Memanggil method tampilkanInfo() melalui object" },
          ],
          petunjuk: `Di dalam <code>Mahasiswa</code> tulis <code>String nama; String nim; void tampilkanInfo() { System.out.println("Nama: " + nama + " (" + nim + ")"); }</code>, lalu di <code>main</code> buat <code>Mahasiswa m = new Mahasiswa();</code> dan isi atributnya.`,
          jawaban: `class Mahasiswa {\n    String nama;\n    String nim;\n\n    void tampilkanInfo() {\n        System.out.println("Nama: " + nama + " (" + nim + ")");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Mahasiswa m = new Mahasiswa();\n        m.nama = "Rani";\n        m.nim = "2026001";\n        m.tampilkanInfo();\n    }\n}`,
        },
        {
          id: "pbo5",
          jenis: "kuis",
          judul: "Kuis: Operator Instansiasi Object",
          pertanyaan: `Pada baris <code>Mahasiswa m = new Mahasiswa();</code>, apa fungsi kata kunci <code>new</code>?`,
          pilihan: [
            "Menghapus atribut class lama",
            "Menciptakan object nyata di memori dari blueprint class",
            "Mengubah method biasa menjadi method static",
            "Mengimpor package bawaan Java",
          ],
          jawabanBenar: 1,
          penjelasan: `Operator new mengalokasikan ruang di memori heap dan memanggil constructor untuk membentuk instance object baru.`,
        },
      ],
    },
    {
      id: "pbo-constructor",
      judul: "Constructor & Method Berparameter",
      ringkas: "Menginisialisasi object langsung saat new menggunakan constructor, parameter, dan this.",
      langkah: [
        {
          id: "pbo6",
          jenis: "materi",
          fileName: "Main.java",
          judul: "Aturan Constructor, Parameter & Keyword this",
          isi: `<p>Mengisi atribut satu per satu setelah <code>new</code> rawan lupa. <strong>Constructor</strong> otomatis berjalan tepat ketika <code>new</code> dipanggil untuk memastikan object lahir dengan data awal yang utuh:</p>
  <ul>
    <li><strong>Aturan Baku Constructor</strong>: nama constructor <strong>wajib sama persis</strong> dengan nama class, dan <strong>tidak boleh punya return type</strong> — bahkan tidak boleh menulis <code>void</code>!</li>
    <li><strong>Keyword <code>this</code></strong>: membedakan atribut milik class (<code>this.judul</code>) dari parameter masukan constructor (<code>judul</code>).</li>
    <li><strong>Method Bernilai Balik</strong>: method selain constructor dapat menerima parameter dan mengembalikan hasil dengan <code>return</code>.</li>
  </ul>`,
          kode: `class Mobil {\n    String merk;\n    int tahun;\n\n    Mobil(String merk, int tahun) {\n        this.merk = merk;\n        this.tahun = tahun;\n    }\n\n    int umur(int tahunSekarang) {\n        return tahunSekarang - this.tahun;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Mobil m = new Mobil("Honda", 2022);\n        System.out.println(m.merk + " umur " + m.umur(2026) + " th");\n    }\n}`,
        },
        {
          id: "pbo7",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Constructor Buku & Method hitungTotal",
          isi: `<p>Buat <code>class Buku</code> yang langsung menerima judul dan harga melalui constructor.</p>`,
          tugas: [
            `Pada <code>class Buku</code>: buat atribut <code>String judul; int harga;</code> dan constructor <code>Buku(String judul, int harga)</code> memakai <code>this</code>.`,
            `Tambahkan method <code>int hitungTotal(int qty)</code> yang mengembalikan <code>harga * qty</code>.`,
            `Di <code>Main.main</code>: buat <code>new Buku("Pemrograman Java", 85000)</code> lalu cetak hasil <code>hitungTotal(2)</code>.`,
          ],
          kodeAwal: `class Buku {\n    // Atribut, constructor dengan this, dan method hitungTotal(int qty)\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        // Instansiasi Buku dan cetak hitungTotal(2)\n    }\n}`,
          output: ["170000"],
          pola: [
            { pola: "class\\s+Buku\\b", pesan: "Mendefinisikan class Buku" },
            { pola: "Buku\\s*\\(\\s*String\\s+\\w+\\s*,\\s*int\\s+\\w+\\s*\\)", pesan: "Membuat constructor Buku(String, int)" },
            { pola: "this\\.", pesan: "Menggunakan kata kunci this di dalam constructor" },
            { pola: "new\\s+Buku\\s*\\(", pesan: "Memanggil constructor dengan new Buku(...)" },
          ],
          petunjuk: `Tulis constructor <code>Buku(String judul, int harga) { this.judul = judul; this.harga = harga; }</code> dan <code>int hitungTotal(int qty) { return harga * qty; }</code>.`,
          jawaban: `class Buku {\n    String judul;\n    int harga;\n\n    Buku(String judul, int harga) {\n        this.judul = judul;\n        this.harga = harga;\n    }\n\n    int hitungTotal(int qty) {\n        return harga * qty;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Buku b = new Buku("Pemrograman Java", 85000);\n        System.out.println(b.hitungTotal(2));\n    }\n}`,
        },
        {
          id: "pbo8",
          jenis: "kuis",
          judul: "Kuis: Ciri Constructor Sah di Java",
          pertanyaan: `Jika seseorang menulis <code>void Buku(String judul) { ... }</code> di dalam class <code>Buku</code>, apa yang sebenarnya terjadi di Java?`,
          pilihan: [
            "Itu adalah constructor sah yang langsung jalan saat new Buku()",
            "Java menganggapnya method biasa bernama Buku karena ada return type void, bukan constructor",
            "Program otomatis menghapus atribut judul dari memori",
            "Class Buku otomatis berubah menjadi abstract class",
          ],
          jawabanBenar: 1,
          penjelasan: `Penambahan return type (termasuk void) mengubah deklarasi tersebut menjadi method biasa, bukan constructor.`,
        },
      ],
    },
    {
      id: "pbo-overloading",
      judul: "Constructor & Method Overloading",
      ringkas: "Menyediakan banyak versi constructor/method bernama sama dengan daftar parameter berbeda.",
      langkah: [
        {
          id: "pbo9",
          jenis: "materi",
          fileName: "Main.java",
          judul: "Overloading: Jumlah, Tipe & Urutan Parameter",
          isi: `<p><strong>Overloading</strong> memungkinkan satu class memiliki lebih dari satu constructor atau method dengan <strong>nama yang sama</strong>, sehingga pemanggil lebih fleksibel:</p>
  <ul>
    <li><strong>Pembeda yang Sah</strong>: harus berbeda pada <strong>jumlah parameter</strong>, <strong>tipe data parameter</strong>, atau <strong>urutan tipe parameter</strong>.</li>
    <li><strong>Bukan Pembeda</strong>: mengubah tipe kembalian (<em>return type</em>) atau nama variabel parameter saja <strong>tidak</strong> dianggap overloading dan memicu error kompilasi!</li>
    <li><strong>Constructor Chaining</strong>: constructor yang lebih sederhana bisa memanggil constructor utama lewat <code>this(...)</code>.</li>
  </ul>`,
          kode: `class Pesan {\n    String teks;\n\n    Pesan() {\n        this("Halo!");\n    }\n\n    Pesan(String teks) {\n        this.teks = teks;\n    }\n\n    void kirim(String tujuan) {\n        System.out.println("Ke " + tujuan + ": " + teks);\n    }\n\n    void kirim(String tujuan, int prioritas) {\n        System.out.println("[P" + prioritas + "] Ke " + tujuan + ": " + teks);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Pesan p = new Pesan();\n        p.kirim("Rani");\n        p.kirim("Budi", 1);\n    }\n}`,
        },
        {
          id: "pbo10",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Method Overloading pada Kalkulator",
          isi: `<p>Buat <code>class Kalkulator</code> yang memiliki dua versi method <code>tambah</code> (overloading 2 parameter dan 3 parameter).</p>`,
          tugas: [
            `Pada <code>class Kalkulator</code>: tulis <code>int tambah(int a, int b)</code> dan overload <code>int tambah(int a, int b, int c)</code>.`,
            `Di <code>Main.main</code>: buat objek <code>new Kalkulator()</code>, lalu cetak hasil <code>tambah(10, 20)</code> di baris pertama dan <code>tambah(10, 20, 30)</code> di baris kedua.`,
          ],
          kodeAwal: `class Kalkulator {\n    // Tulis dua method overload bernama tambah\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        // Panggil tambah 2 argumen dan 3 argumen\n    }\n}`,
          output: ["30", "60"],
          pola: [
            { pola: "class\\s+Kalkulator\\b", pesan: "Mendefinisikan class Kalkulator" },
            { pola: "int\\s+tambah\\s*\\(\\s*int\\s+\\w+\\s*,\\s*int\\s+\\w+\\s*\\)", pesan: "Memiliki method overload tambah(int, int)" },
            { pola: "int\\s+tambah\\s*\\(\\s*int\\s+\\w+\\s*,\\s*int\\s+\\w+\\s*,\\s*int\\s+\\w+\\s*\\)", pesan: "Memiliki method overload tambah(int, int, int)" },
            { pola: "new\\s+Kalkulator\\s*\\(", pesan: "Membuat objek Kalkulator di main" },
          ],
          petunjuk: `Tulis <code>int tambah(int a, int b) { return a + b; }</code> dan <code>int tambah(int a, int b, int c) { return a + b + c; }</code>.`,
          jawaban: `class Kalkulator {\n    int tambah(int a, int b) {\n        return a + b;\n    }\n\n    int tambah(int a, int b, int c) {\n        return a + b + c;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Kalkulator k = new Kalkulator();\n        System.out.println(k.tambah(10, 20));\n        System.out.println(k.tambah(10, 20, 30));\n    }\n}`,
        },
        {
          id: "pbo11",
          jenis: "kuis",
          judul: "Kuis: Syarat Overloading yang Sah",
          pertanyaan: `Mengapa menulis <code>int hitung(int x)</code> bersama <code>double hitung(int x)</code> di dalam satu class ditolak oleh compiler Java?`,
          pilihan: [
            "Karena hanya dibedakan oleh return type, sedangkan daftar parameternya sama persis",
            "Karena method overloading dilarang menggunakan tipe data double",
            "Karena method harus selalu bersifat private",
            "Karena nama parameter x tidak boleh dipakai ulang",
          ],
          jawabanBenar: 0,
          penjelasan: `Compiler Java membedakan method overload dari jumlah, tipe, atau urutan parameternya, bukan dari return type.`,
        },
      ],
    },
    {
      id: "pbo-enkapsulasi",
      judul: "Enkapsulasi, Access Modifier & Getter/Setter",
      ringkas: "Melindungi field dengan private dan menjaga konsistensi state melalui validasi setter.",
      langkah: [
        {
          id: "pbo12",
          jenis: "materi",
          fileName: "Main.java",
          judul: "private/protected/public, Getter & Setter Bervalidasi",
          isi: `<p>Jika atribut dibiarkan terbuka (<code>public</code> atau tanpa <code>private</code>), kode luar bisa mengisi nilai mustahil seperti <code>akun.saldo = -9000</code>. <strong>Enkapsulasi</strong> mencegah hal tersebut:</p>
  <ul>
    <li><strong>Access Modifier</strong>: <code>private</code> (hanya dapat diakses di dalam class itu sendiri), <code>protected</code> (class itu, package sama, dan subclass), serta <code>public</code> (bebas diakses dari luar).</li>
    <li><strong>Getter &amp; Setter</strong>: sediakan method <code>get...()</code> untuk membaca data secara aman dan <code>set...(nilai)</code> yang memeriksa aturan validasi sebelum menyimpan ke field <code>private</code>.</li>
  </ul>`,
          kode: `class MahasiswaUvers {\n    private double ipk = 0.0;\n\n    public void setIpk(double ipk) {\n        if (ipk >= 0.0 && ipk <= 4.0) {\n            this.ipk = ipk;\n        }\n    }\n\n    public double getIpk() {\n        return ipk;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        MahasiswaUvers m = new MahasiswaUvers();\n        m.setIpk(3.75);\n        m.setIpk(5.0); // ditolak validasi\n        System.out.println("IPK: " + m.getIpk());\n    }\n}`,
        },
        {
          id: "pbo13",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Enkapsulasi & Validasi Setter AkunBank",
          isi: `<p>Lindungi saldo nasabah agar tidak bisa bernilai negatif menggunakan prinsip enkapsulasi.</p>`,
          tugas: [
            `Pada <code>class AkunBank</code>: deklarasikan atribut <code>private double saldo = 0;</code>.`,
            `Buat <code>public void setSaldo(double saldo)</code> yang hanya mengubah <code>this.saldo</code> apabila <code>saldo >= 0</code>, dan <code>public double getSaldo()</code> untuk membaca nilai saldo.`,
            `Di <code>Main.main</code>: instansiasikan <code>AkunBank</code>, panggil <code>setSaldo(50000)</code> lalu coba panggil <code>setSaldo(-1000)</code> (harus diabaikan oleh validasi), dan cetak <code>(int) akun.getSaldo()</code>.`,
          ],
          kodeAwal: `class AkunBank {\n    // 1. Field private double saldo = 0\n    // 2. public void setSaldo(double saldo) dengan validasi >= 0\n    // 3. public double getSaldo()\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        // Uji setSaldo(50000), setSaldo(-1000), lalu cetak (int) getSaldo()\n    }\n}`,
          output: ["50000"],
          pola: [
            { pola: "private\\s+double\\s+saldo", pesan: "Menyembunyikan field saldo dengan access modifier private" },
            { pola: "setSaldo\\s*\\(", pesan: "Menyediakan method setter setSaldo" },
            { pola: "getSaldo\\s*\\(", pesan: "Menyediakan method getter getSaldo" },
            { pola: "new\\s+AkunBank\\s*\\(", pesan: "Menguji object AkunBank di main" },
          ],
          petunjuk: `Di dalam <code>setSaldo</code> tulis <code>if (saldo >= 0) { this.saldo = saldo; }</code> agar <code>setSaldo(-1000)</code> tidak menimpa saldo <code>50000</code>.`,
          jawaban: `class AkunBank {\n    private double saldo = 0;\n\n    public void setSaldo(double saldo) {\n        if (saldo >= 0) {\n            this.saldo = saldo;\n        }\n    }\n\n    public double getSaldo() {\n        return saldo;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        AkunBank akun = new AkunBank();\n        akun.setSaldo(50000);\n        akun.setSaldo(-1000);\n        System.out.println((int) akun.getSaldo());\n    }\n}`,
        },
        {
          id: "pbo14",
          jenis: "kuis",
          judul: "Kuis: Access Modifier Enkapsulasi",
          pertanyaan: `Access modifier mana yang memastikan sebuah field hanya bisa diakses secara langsung dari dalam class itu sendiri?`,
          pilihan: ["public", "protected", "private", "static"],
          jawabanBenar: 2,
          penjelasan: `Modifier private mengunci akses langsung dari luar class sehingga perubahan nilai wajib melewati setter/method resmi class tersebut.`,
        },
      ],
    },
    {
      id: "pbo-inheritance",
      judul: "Inheritance & Keyword super",
      ringkas: "Mewariskan atribut dan method dengan extends serta menginisialisasi induk lewat super(...).",
      langkah: [
        {
          id: "pbo15",
          jenis: "materi",
          fileName: "Main.java",
          judul: "Pewarisan extends & Pemanggilan super(...)",
          isi: `<p>Jika beberapa class (misal <code>Mobil</code> dan <code>Motor</code>) berbagi atribut &amp; perilaku yang sama, pisahkan bagian umum ke superclass <code>Kendaraan</code> agar tidak duplikasi:</p>
  <ul>
    <li><strong><code>extends</code></strong>: <code>class Mobil extends Kendaraan</code> menandai hubungan <em>is-a</em> (Mobil adalah sebuah Kendaraan). Di Java, satu class hanya bisa mewarisi <strong>1 superclass</strong> secara langsung.</li>
    <li><strong><code>super(...)</code></strong>: memanggil constructor superclass — wajib diletakkan di <strong>baris pertama</strong> constructor subclass.</li>
    <li><strong><code>super.namaMethod()</code></strong>: memanggil implementasi method milik induk dari dalam subclass.</li>
  </ul>`,
          kode: `class Kendaraan {\n    String merk;\n\n    Kendaraan(String merk) {\n        this.merk = merk;\n    }\n}\n\nclass Motor extends Kendaraan {\n    int cc;\n\n    Motor(String merk, int cc) {\n        super(merk);\n        this.cc = cc;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Motor m = new Motor("Yamaha", 155);\n        System.out.println(m.merk + " " + m.cc + "cc");\n    }\n}`,
        },
        {
          id: "pbo16",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Inheritance Kendaraan & Mobil",
          isi: `<p>Terapkan pewarisan <code>extends</code> dan pemanggilan <code>super(merk)</code> antara <code>Kendaraan</code> dan <code>Mobil</code>.</p>`,
          tugas: [
            `Buat <code>class Kendaraan</code> dengan atribut <code>String merk;</code> dan constructor <code>Kendaraan(String merk)</code>.`,
            `Buat <code>class Mobil extends Kendaraan</code> dengan atribut <code>int pintu;</code>, constructor <code>Mobil(String merk, int pintu)</code> yang memanggil <code>super(merk);</code>, serta method <code>void info()</code> mencetak <code>merk + " - " + pintu + " pintu"</code>.`,
            `Di <code>Main.main</code>: instansiasikan <code>new Mobil("Toyota", 4)</code> dan panggil <code>info()</code>.`,
          ],
          kodeAwal: `class Kendaraan {\n    // String merk dan constructor Kendaraan(String merk)\n}\n\nclass Mobil extends Kendaraan {\n    // int pintu, constructor Mobil(...) memakai super(merk), dan void info()\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        // Buat objek Mobil("Toyota", 4) dan panggil info()\n    }\n}`,
          output: ["Toyota - 4 pintu"],
          pola: [
            { pola: "class\\s+Mobil\\s+extends\\s+Kendaraan", pesan: "Mobil mewarisi Kendaraan dengan extends" },
            { pola: "super\\s*\\(\\s*\\w+\\s*\\)", pesan: "Memanggil constructor induk dengan super(...)" },
            { pola: "new\\s+Mobil\\s*\\(", pesan: "Membuat objek Mobil di main" },
          ],
          petunjuk: `Pada constructor <code>Mobil</code>, tulis <code>super(merk); this.pintu = pintu;</code> pada baris pertama.`,
          jawaban: `class Kendaraan {\n    String merk;\n\n    Kendaraan(String merk) {\n        this.merk = merk;\n    }\n}\n\nclass Mobil extends Kendaraan {\n    int pintu;\n\n    Mobil(String merk, int pintu) {\n        super(merk);\n        this.pintu = pintu;\n    }\n\n    void info() {\n        System.out.println(merk + " - " + pintu + " pintu");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Mobil m = new Mobil("Toyota", 4);\n        m.info();\n    }\n}`,
        },
        {
          id: "pbo17",
          jenis: "kuis",
          judul: "Kuis: Aturan Keyword super()",
          pertanyaan: `Di dalam constructor sebuah subclass Java, di manakah pemanggilan <code>super(...)</code> harus ditempatkan?`,
          pilihan: [
            "Di baris terakhir setelah semua atribut diisi",
            "Di baris pertama constructor subclass",
            "Di dalam method main sebelum operator new",
            "Bebas di luar atau di dalam method mana pun",
          ],
          jawabanBenar: 1,
          penjelasan: `Java mewajibkan super(...) menjadi pernyataan pertama pada constructor subclass agar state superclass terbentuk sebelum subclass diinisialisasi.`,
        },
      ],
    },
    {
      id: "pbo-polymorphism",
      judul: "Polymorphism & Method Overriding",
      ringkas: "Mengimplementasikan @Override, dynamic binding runtime, dan membedakan overriding vs overloading.",
      langkah: [
        {
          id: "pbo18",
          jenis: "materi",
          fileName: "Main.java",
          judul: "@Override, Dynamic Binding & Overriding vs Overloading",
          isi: `<p><strong>Polymorphism</strong> ("banyak bentuk") memungkinkan satu tipe referensi superclass menampung berbagai object subclass dengan perilaku berbeda saat runtime:</p>
  <ul>
    <li><strong>Method Overriding (<code>@Override</code>)</strong>: subclass mendefinisikan ulang method milik superclass dengan nama dan parameter yang sama persis. Anotasi <code>@Override</code> membuat compiler mengecek agar tidak salah ketik nama method.</li>
    <li><strong>Dynamic Binding</strong>: pada <code>Hewan h = new Anjing(); h.suara();</code>, meski tipe variabelnya <code>Hewan</code>, JVM menjalankan <code>suara()</code> milik objek aktual <code>Anjing</code> saat runtime!</li>
    <li><strong>Overriding vs Overloading</strong>: <em>Overriding</em> terjadi antara induk–anak dengan signature parameter sama (runtime polymorphism); <em>Overloading</em> terjadi pada nama sama dengan parameter berbeda (compile-time).</li>
  </ul>`,
          kode: `class Hewan {\n    String suara() {\n        return "...";\n    }\n}\n\nclass Anjing extends Hewan {\n    @Override\n    String suara() {\n        return "Guk!";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Hewan h = new Anjing();\n        System.out.println(h.suara());\n    }\n}`,
        },
        {
          id: "pbo19",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Polymorphism & @Override pada Hewan",
          isi: `<p>Terapkan <em>method overriding</em> dengan anotasi <code>@Override</code> dan referensi polimorfik bertipe induk.</p>`,
          tugas: [
            `Pada <code>class Hewan</code>: buat method <code>String suara()</code> yang mengembalikan <code>"..."</code>.`,
            `Buat <code>class Kucing extends Hewan</code> dengan <code>@Override String suara()</code> yang mengembalikan <code>"Meong"</code>.`,
            `Di <code>Main.main</code>: deklarasikan referensi bertipe induk <code>Hewan h = new Kucing();</code> lalu cetak <code>h.suara()</code>.`,
          ],
          kodeAwal: `class Hewan {\n    String suara() { return "..."; }\n}\n\nclass Kucing extends Hewan {\n    // Override method suara() dengan @Override\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        // Deklarasikan Hewan h = new Kucing(); dan cetak h.suara()\n    }\n}`,
          output: ["Meong"],
          pola: [
            { pola: "class\\s+Kucing\\s+extends\\s+Hewan", pesan: "Kucing mewarisi class Hewan" },
            { pola: "@Override", pesan: "Menambahkan anotasi @Override pada method suara()" },
            { pola: "Hewan\\s+\\w+\\s*=\\s*new\\s+Kucing\\s*\\(", pesan: "Menggunakan referensi polimorfik Hewan = new Kucing()" },
          ],
          petunjuk: `Tambahkan <code>@Override String suara() { return "Meong"; }</code> di dalam <code>Kucing</code>, lalu di <code>main</code> tulis <code>Hewan h = new Kucing(); System.out.println(h.suara());</code>.`,
          jawaban: `class Hewan {\n    String suara() {\n        return "...";\n    }\n}\n\nclass Kucing extends Hewan {\n    @Override\n    String suara() {\n        return "Meong";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Hewan h = new Kucing();\n        System.out.println(h.suara());\n    }\n}`,
        },
        {
          id: "pbo20",
          jenis: "kuis",
          judul: "Kuis: Dynamic Binding",
          pertanyaan: `Pada kode <code>Hewan[] daftar = { new Kucing(), new Anjing() };</code> saat memanggil <code>daftar[0].suara()</code>, mekanisme apa yang memilih method milik <code>Kucing</code> saat program berjalan?`,
          pilihan: [
            "Static overloading",
            "Dynamic binding (runtime polymorphism)",
            "Encapsulation guard",
            "Exception propagation",
          ],
          jawabanBenar: 1,
          penjelasan: `Dynamic binding membuat JVM menautkan pemanggilan method ke implementasi objek aktual pada saat runtime, bukan sekadar tipe variabel referensinya.`,
        },
      ],
    },
    {
      id: "pbo-abstract",
      judul: "Abstract Class & Abstract Method",
      ringkas: "Merancang template class abstrak yang mewajibkan subclass mengimplementasikan method intinya.",
      langkah: [
        {
          id: "pbo21",
          jenis: "materi",
          fileName: "Main.java",
          judul: "Abstract Class sebagai Cetak Biru Umum",
          isi: `<p>Kadang konsep induk terlalu umum untuk dibuat objek nyatanya (contoh: <code>BangunDatar</code> atau <code>Pegawai</code>). Di sinilah <strong><code>abstract class</code></strong> berperan:</p>
  <ul>
    <li><strong>Tidak Bisa <code>new</code> Langsung</strong>: <code>new BangunDatar()</code> ditolak oleh compiler karena kelas abstrak belum lengkap.</li>
    <li><strong>Abstract Method</strong>: dideklarasikan tanpa isi <code>{ }</code> (misal <code>abstract double luas();</code>) dan <strong>wajib</strong> di-override oleh setiap subclass konkret (non-abstract).</li>
    <li><strong>Tetap Bisa Punya Atribut, Constructor &amp; Method Biasa</strong>: berbeda dari interface, abstract class boleh menyimpan field dan method konkret untuk dibagi ke seluruh turunannya.</li>
  </ul>`,
          kode: `abstract class Bentuk {\n    String warna;\n    Bentuk(String warna) { this.warna = warna; }\n    abstract double luas();\n}\n\nclass Lingkaran extends Bentuk {\n    double r;\n    Lingkaran(String warna, double r) {\n        super(warna);\n        this.r = r;\n    }\n    @Override\n    double luas() { return 3.14 * r * r; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Bentuk b = new Lingkaran("Merah", 10);\n        System.out.println(b.warna + ": " + b.luas());\n    }\n}`,
        },
        {
          id: "pbo22",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Abstract Class BangunDatar & Persegi",
          isi: `<p>Buat kontrak abstrak <code>BangunDatar</code> lalu implementasikan class konkret <code>Persegi</code>.</p>`,
          tugas: [
            `Buat <code>abstract class BangunDatar</code> dengan <code>abstract int luas();</code>.`,
            `Buat <code>class Persegi extends BangunDatar</code> dengan atribut <code>int sisi;</code>, constructor <code>Persegi(int sisi)</code>, dan <code>@Override int luas()</code> mengembalikan <code>sisi * sisi</code>.`,
            `Di <code>Main.main</code>: buat referensi <code>BangunDatar b = new Persegi(6);</code> lalu cetak <code>b.luas()</code>.`,
          ],
          kodeAwal: `abstract class BangunDatar {\n    abstract int luas();\n}\n\n// Buat class Persegi extends BangunDatar\n\npublic class Main {\n    public static void main(String[] args) {\n        // BangunDatar b = new Persegi(6); dan cetak b.luas()\n    }\n}`,
          output: ["36"],
          pola: [
            { pola: "abstract\\s+class\\s+BangunDatar", pesan: "Mendefinisikan abstract class BangunDatar" },
            { pola: "abstract\\s+int\\s+luas\\s*\\(\\s*\\)", pesan: "Memiliki abstract method luas()" },
            { pola: "class\\s+Persegi\\s+extends\\s+BangunDatar", pesan: "Persegi mewarisi BangunDatar" },
            { pola: "@Override", pesan: "Meng-override method luas() pada Persegi" },
          ],
          petunjuk: `Isi <code>class Persegi extends BangunDatar { int sisi; Persegi(int sisi) { this.sisi = sisi; } @Override int luas() { return sisi * sisi; } }</code>.`,
          jawaban: `abstract class BangunDatar {\n    abstract int luas();\n}\n\nclass Persegi extends BangunDatar {\n    int sisi;\n\n    Persegi(int sisi) {\n        this.sisi = sisi;\n    }\n\n    @Override\n    int luas() {\n        return sisi * sisi;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        BangunDatar b = new Persegi(6);\n        System.out.println(b.luas());\n    }\n}`,
        },
        {
          id: "pbo23",
          jenis: "kuis",
          judul: "Kuis: Sifat Abstract Class",
          pertanyaan: `Apa yang terjadi jika kita menulis <code>BangunDatar x = new BangunDatar();</code> pada sebuah <code>abstract class</code>?`,
          pilihan: [
            "Berhasil dan seluruh abstract method otomatis mengembalikan 0",
            "Gagal kompilasi karena abstract class tidak bisa diinstansiasi langsung dengan new",
            "Otomatis berubah menjadi interface saat runtime",
            "Program berjalan tetapi tidak menghasilkan output",
          ],
          jawabanBenar: 1,
          penjelasan: `Abstract class tidak dapat diinstansiasi langsung memakai new; objek hanya dapat dibuat dari subclass konkretnya.`,
        },
      ],
    },
    {
      id: "pbo-interface",
      judul: "Interface & Multiple Interface",
      ringkas: "Mendefinisikan kontrak perilaku dengan interface dan implements banyak interface sekaligus.",
      langkah: [
        {
          id: "pbo24",
          jenis: "materi",
          fileName: "Main.java",
          judul: "Kontrak Interface & Multiple Implements",
          isi: `<p><strong>Interface</strong> adalah kontrak murni yang menetapkan <em>apa yang harus bisa dilakukan</em> suatu class tanpa memaksa garis keturunan yang sama:</p>
  <ul>
    <li><strong><code>extends</code> vs <code>implements</code></strong>: class hanya dapat <code>extends</code> <strong>1</strong> class induk, tetapi bisa <code>implements</code> <strong>banyak interface sekaligus</strong> dipisah koma (<em>multiple interface</em>).</li>
    <li><strong>Method pada Interface</strong>: secara bawaan bersifat <code>public abstract</code> sehingga class pengimplementasi wajib menuliskannya dengan akses <code>public</code>.</li>
    <li><strong>Kapan Abstract Class vs Interface?</strong> Pilih <em>abstract class</em> saat berbagi state/field dan hubungan <em>is-a</em>; pilih <em>interface</em> untuk kontrak kemampuan lintas class berbeda (mis. <code>Pembayaran</code> &amp; <code>Struk</code>).</li>
  </ul>`,
          kode: `interface DapatDicetak {\n    String format();\n}\n\nclass Faktur implements DapatDicetak {\n    @Override\n    public String format() {\n        return "Faktur #001";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        DapatDicetak doc = new Faktur();\n        System.out.println(doc.format());\n    }\n}`,
        },
        {
          id: "pbo25",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Multiple Interface Pembayaran & Struk",
          isi: `<p>Implementasikan dua interface sekaligus pada satu class transaksi <code>Qris</code>.</p>`,
          tugas: [
            `Buat <code>interface Pembayaran { int hitungBayar(int total); }</code> dan <code>interface Struk { String cetak(); }</code>.`,
            `Buat <code>class Qris implements Pembayaran, Struk</code> dengan <code>@Override public int hitungBayar(int total)</code> mengembalikan <code>total</code> dan <code>@Override public String cetak()</code> mengembalikan <code>"Lunas QRIS"</code>.`,
            `Di <code>Main.main</code>: buat objek <code>new Qris()</code>, lalu cetak hasil <code>q.hitungBayar(50000)</code> dan <code>q.cetak()</code>.`,
          ],
          kodeAwal: `interface Pembayaran {\n    int hitungBayar(int total);\n}\n\ninterface Struk {\n    String cetak();\n}\n\n// Buat class Qris implements Pembayaran, Struk\n\npublic class Main {\n    public static void main(String[] args) {\n        // Uji objek Qris\n    }\n}`,
          output: ["50000", "Lunas QRIS"],
          pola: [
            { pola: "interface\\s+Pembayaran", pesan: "Mendefinisikan interface Pembayaran" },
            { pola: "interface\\s+Struk", pesan: "Mendefinisikan interface Struk" },
            { pola: "class\\s+Qris\\s+implements\\s+(Pembayaran\\s*,\\s*Struk|Struk\\s*,\\s*Pembayaran)", pesan: "Qris mengimplementasikan dua interface sekaligus" },
            { pola: "@Override", pesan: "Menambahkan @Override pada method kontrak" },
          ],
          petunjuk: `Pastikan kedua method di <code>Qris</code> diberi modifier <code>public</code> karena seluruh method interface bersifat <code>public</code>.`,
          jawaban: `interface Pembayaran {\n    int hitungBayar(int total);\n}\n\ninterface Struk {\n    String cetak();\n}\n\nclass Qris implements Pembayaran, Struk {\n    @Override\n    public int hitungBayar(int total) {\n        return total;\n    }\n\n    @Override\n    public String cetak() {\n        return "Lunas QRIS";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Qris q = new Qris();\n        System.out.println(q.hitungBayar(50000));\n        System.out.println(q.cetak());\n    }\n}`,
        },
        {
          id: "pbo26",
          jenis: "kuis",
          judul: "Kuis: Multiple Inheritance Perilaku",
          pertanyaan: `Bagaimana cara sebuah class Java mengadopsi dua kontrak perilaku sekaligus, misalnya <code>Pembayaran</code> dan <code>Struk</code>?`,
          pilihan: [
            "class Qris extends Pembayaran, Struk",
            "class Qris implements Pembayaran, Struk",
            "abstract class Qris extends Pembayaran & Struk",
            "Java melarang satu class memakai lebih dari satu interface",
          ],
          jawabanBenar: 1,
          penjelasan: `Java tidak mengizinkan multiple class inheritance dengan extends, namun mendukung multiple interface via implements A, B.`,
        },
      ],
    },
    {
      id: "pbo-exception",
      judul: "Exception Handling & Custom Exception",
      ringkas: "Menangani error runtime dengan try-catch-finally, throw/throws, dan custom exception.",
      langkah: [
        {
          id: "pbo27",
          jenis: "materi",
          fileName: "Main.java",
          judul: "try-catch-finally, throw vs throws & Custom Exception",
          isi: `<p>Program yang andal tidak berhenti berantakan saat terjadi kondisi ilegal (pembagian nol, indeks di luar batas, saldo kurang):</p>
  <ul>
    <li><strong><code>Error</code> vs <code>Exception</code></strong>: <code>Error</code> adalah gangguan fatal sistem/JVM (mis. habis memori), sedangkan <code>Exception</code> dapat ditangkap dan ditangani aplikasi.</li>
    <li><strong><code>try - catch - finally</code></strong>: blok <code>try</code> mencoba kode rawan gagal, <code>catch</code> menangani jenis exception tertentu, dan <strong><code>finally</code> selalu dieksekusi</strong> baik terjadi error maupun tidak.</li>
    <li><strong><code>throw</code> vs <code>throws</code></strong>: <code>throw new ...Exception()</code> melempar objek exception nyata di dalam method; <code>throws ...</code> di deklarasi method menandakan bahwa pemanggil wajib menanganinya (<em>checked exception</em> bila mewarisi <code>Exception</code>).</li>
    <li><strong>Custom Exception</strong>: buat class turunan <code>extends Exception</code> dengan constructor memanggil <code>super(pesan)</code>.</li>
  </ul>`,
          kode: `class NilaiNegatifException extends Exception {\n    NilaiNegatifException(String pesan) {\n        super(pesan);\n    }\n}\n\npublic class Main {\n    static void cek(int n) throws NilaiNegatifException {\n        if (n < 0) throw new NilaiNegatifException("Tidak boleh negatif");\n        System.out.println("Sah: " + n);\n    }\n\n    public static void main(String[] args) {\n        try {\n            cek(-5);\n        } catch (NilaiNegatifException e) {\n            System.out.println("Tertangkap: " + e.getMessage());\n        } finally {\n            System.out.println("Pemeriksaan selesai");\n        }\n    }\n}`,
        },
        {
          id: "pbo28",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Custom Exception SaldoKurangException",
          isi: `<p>Buat validasi penarikan saldo memakai <em>custom exception</em> dan blok <code>try-catch</code>.</p>`,
          tugas: [
            `Buat <code>class SaldoKurangException extends Exception</code> dengan constructor <code>SaldoKurangException(String pesan)</code> yang memanggil <code>super(pesan);</code>.`,
            `Pada <code>Main</code>, tulis method <code>static void tarik(int saldo, int jumlah) throws SaldoKurangException</code> yang melempar <code>throw new SaldoKurangException("Saldo tidak cukup");</code> jika <code>jumlah > saldo</code>, selain itu mencetak <code>"Berhasil tarik"</code>.`,
            `Di <code>main</code>: panggil <code>tarik(10000, 25000);</code> di dalam <code>try { ... } catch (SaldoKurangException e) { ... }</code> lalu cetak <code>e.getMessage()</code>.`,
          ],
          kodeAwal: `class SaldoKurangException extends Exception {\n    // Constructor dengan super(pesan)\n}\n\npublic class Main {\n    // static void tarik(int saldo, int jumlah) throws SaldoKurangException\n\n    public static void main(String[] args) {\n        // Panggil tarik(10000, 25000) dalam try-catch dan cetak e.getMessage()\n    }\n}`,
          output: ["Saldo tidak cukup"],
          pola: [
            { pola: "class\\s+SaldoKurangException\\s+extends\\s+Exception", pesan: "Membuat custom exception SaldoKurangException extends Exception" },
            { pola: "throws\\s+SaldoKurangException", pesan: "Mendeklarasikan throws SaldoKurangException pada method tarik" },
            { pola: "throw\\s+new\\s+SaldoKurangException", pesan: "Melempar exception dengan throw new SaldoKurangException(...)" },
            { pola: "try\\s*\\{[\\s\\S]*catch\\s*\\(\\s*SaldoKurangException", pesan: "Menangkap SaldoKurangException dengan blok try-catch" },
          ],
          petunjuk: `Di constructor tulis <code>super(pesan);</code>. Di <code>tarik</code> periksa <code>if (jumlah > saldo) throw new SaldoKurangException("Saldo tidak cukup");</code>.`,
          jawaban: `class SaldoKurangException extends Exception {\n    SaldoKurangException(String pesan) {\n        super(pesan);\n    }\n}\n\npublic class Main {\n    static void tarik(int saldo, int jumlah) throws SaldoKurangException {\n        if (jumlah > saldo) {\n            throw new SaldoKurangException("Saldo tidak cukup");\n        }\n        System.out.println("Berhasil tarik");\n    }\n\n    public static void main(String[] args) {\n        try {\n            tarik(10000, 25000);\n        } catch (SaldoKurangException e) {\n            System.out.println(e.getMessage());\n        }\n    }\n}`,
        },
        {
          id: "pbo29",
          jenis: "kuis",
          judul: "Kuis: Perbedaan throw, throws & finally",
          pertanyaan: `Pada blok <code>try { ... } catch (Exception e) { ... } finally { ... }</code>, kapan blok <code>finally</code> dijalankan?`,
          pilihan: [
            "Hanya ketika terjadi exception di blok try",
            "Selalu dijalankan setelah try/catch, baik ada error maupun tidak",
            "Hanya apabila exception tidak ditangani di catch",
            "Hanya jika program memanggil System.exit(0)",
          ],
          jawabanBenar: 1,
          penjelasan: `Blok finally dieksekusi dalam kondisi apa pun setelah try/catch selesai, ideal untuk menutup koneksi atau resource.`,
        },
      ],
    },
    {
      id: "pbo-collections",
      judul: "Generics, Collection Framework & Package/Import",
      ringkas: "Mengelola List, Set, Map dengan keamanan tipe Generics <T> serta konsep package/import.",
      langkah: [
        {
          id: "pbo30",
          jenis: "materi",
          fileName: "Main.java",
          judul: "Generics <T>, List/Set/Map & Pengorganisasian Package",
          isi: `<p>Array Java ukurannya tetap. <strong>Collection Framework</strong> (<code>java.util.*</code>) dipadukan dengan <strong>Generics <code>&lt;T&gt;</code></strong> menyediakan struktur data dinamis yang aman tipe sejak kompilasi (menghindari kesalahan <em>casting</em>):</p>
  <ul>
    <li><strong><code>List</code> (<code>ArrayList&lt;T&gt;</code>)</strong>: berurutan, berindeks (<code>get</code>/<code>set</code>/<code>add</code>), dan <strong>membolehkan duplikat</strong>.</li>
    <li><strong><code>Set</code> (<code>HashSet&lt;T&gt;</code>)</strong>: tidak menjamin urutan indeks dan <strong>otomatis menolak elemen duplikat</strong> (hanya menyimpan nilai unik).</li>
    <li><strong><code>Map</code> (<code>HashMap&lt;K, V&gt;</code>)</strong>: menyimpan pasangan kunci–nilai (<code>put(k, v)</code>, <code>get(k)</code>) dengan kunci unik.</li>
    <li><strong>Generics Class/Method</strong>: menulis <code>class Kotak&lt;T&gt;</code> memungkinkan satu template bekerja aman untuk tipe apa pun.</li>
    <li><strong>Package &amp; Import (Konsep Proyek Multi-Berkas)</strong>: di proyek nyata, class dikelompokkan per folder dengan baris pertama <code>package model;</code> lalu dipakai lewat <code>import model.Mahasiswa;</code> atau <code>import java.util.ArrayList;</code>. Karena sandbox platform ini menjalankan satu file <code>Main.java</code>, penataan multi-folder <code>package</code> diuji melalui kuis sedangkan latihan eksekusi berfokus pada Generics, <code>List</code>, <code>Set</code>, dan <code>Map</code>.</li>
  </ul>`,
          kode: `import java.util.*;\n\nclass Kotak<T> {\n    T isi;\n    Kotak(T isi) { this.isi = isi; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Kotak<String> k = new Kotak<>("Halo Generics");\n        List<String> daftar = new ArrayList<>();\n        daftar.add(k.isi);\n        daftar.add("Java 15");\n        System.out.println(daftar.get(0) + " | total: " + daftar.size());\n    }\n}`,
        },
        {
          id: "pbo31",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Generics, HashSet & HashMap",
          isi: `<p>Praktikkan struktur data <code>Set</code> (menghilangkan duplikat), <code>Map</code> (pasangan kunci–nilai), dan generic helper di dalam <code>Main.java</code>.</p>`,
          tugas: [
            `Impor <code>java.util.*</code> dan definisikan generic method <code>static &lt;T&gt; int hitungElemen(Collection&lt;T&gt; data)</code> yang mengembalikan <code>data.size()</code>.`,
            `Buat <code>Set&lt;String&gt; kota = new HashSet&lt;&gt;();</code> lalu tambahkan <code>"Batam"</code>, <code>"Medan"</code>, dan <code>"Batam"</code> lagi.`,
            `Buat <code>Map&lt;String, Integer&gt; nilai = new HashMap&lt;&gt;();</code> dan simpan <code>nilai.put("Andi", 90);</code>.`,
            `Cetak <code>hitungElemen(kota)</code> (harus <code>2</code>) lalu cetak <code>nilai.get("Andi")</code> (<code>90</code>).`,
          ],
          kodeAwal: `import java.util.*;\n\npublic class Main {\n    // Tulis generic method static <T> int hitungElemen(Collection<T> data)\n\n    public static void main(String[] args) {\n        // Buat HashSet kota dan HashMap nilai lalu cetak ukuran Set & nilai Andi\n    }\n}`,
          output: ["2", "90"],
          pola: [
            { pola: "<\\s*T\\s*>", pesan: "Menggunakan parameter tipe Generics <T>" },
            { pola: "(HashSet|Set)\\s*<\\s*String\\s*>", pesan: "Menggunakan Set<String> / HashSet<String>" },
            { pola: "(HashMap|Map)\\s*<\\s*String\\s*,\\s*Integer\\s*>", pesan: "Menggunakan Map<String, Integer> / HashMap<String, Integer>" },
          ],
          petunjuk: `Tulis <code>static &lt;T&gt; int hitungElemen(Collection&lt;T&gt; data) { return data.size(); }</code>, lalu isi <code>HashSet&lt;&gt;</code> dengan 3 panggilan <code>add</code> ("Batam" dua kali) dan <code>HashMap&lt;&gt;</code> dengan <code>put("Andi", 90)</code>.`,
          jawaban: `import java.util.*;\n\npublic class Main {\n    static <T> int hitungElemen(Collection<T> data) {\n        return data.size();\n    }\n\n    public static void main(String[] args) {\n        Set<String> kota = new HashSet<>();\n        kota.add("Batam");\n        kota.add("Medan");\n        kota.add("Batam");\n\n        Map<String, Integer> nilai = new HashMap<>();\n        nilai.put("Andi", 90);\n\n        System.out.println(hitungElemen(kota));\n        System.out.println(nilai.get("Andi"));\n    }\n}`,
        },
        {
          id: "pbo32",
          jenis: "kuis",
          judul: "Kuis: List vs Set vs Map & Package",
          pertanyaan: `Struktur Collection mana yang paling tepat dipakai untuk memetakan NIM unik (sebagai kunci) ke Nama Mahasiswa (sebagai nilai)?`,
          pilihan: ["ArrayList", "HashSet", "HashMap", "Array primitif"],
          jawabanBenar: 2,
          penjelasan: `Map (HashMap<K, V>) dirancang menyimpan pasangan key-value untuk pencarian cepat berdasarkan key.`,
        },
      ],
    },
    {
      id: "pbo-lambda-stream",
      judul: "Functional Interface, Lambda & Stream API",
      ringkas: "Menulis ekspresi lambda ringkas dan mengolah koleksi secara deklaratif dengan Stream API.",
      langkah: [
        {
          id: "pbo33",
          jenis: "materi",
          fileName: "Main.java",
          judul: "@FunctionalInterface, Lambda Expression & Stream API",
          isi: `<p>Java modern mendukung gaya pemrograman fungsional deklaratif yang ringkas:</p>
  <ul>
    <li><strong><code>@FunctionalInterface</code></strong>: interface yang memiliki <strong>tepat satu abstract method</strong> (misal bawaan <code>java.util.function</code>: <code>Predicate</code>, <code>Function</code>, <code>Consumer</code>, <code>Supplier</code>).</li>
    <li><strong>Lambda Expression</strong>: penulisan fungsi anonim ringkas berbentuk <code>(parameter) -&gt; ekspresi</code>, menggantikan kelas anonim yang bertele-tele.</li>
    <li><strong>Stream API</strong>: rangkaian operasi <code>filter</code>, <code>map</code>, <code>sorted</code>, <code>count</code>, <code>collect</code> pada koleksi. Penting: <strong>Stream tidak memodifikasi List aslinya</strong> dan satu Stream hanya dapat dikonsumsi satu kali.</li>
  </ul>`,
          kode: `import java.util.*;\n\n@FunctionalInterface\ninterface Operasi {\n    int hitung(int a, int b);\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Operasi kali = (a, b) -> a * b;\n        System.out.println("Kali: " + kali.hitung(4, 5));\n\n        List<Integer> angka = Arrays.asList(10, 25, 30, 5);\n        long lebih20 = angka.stream().filter(n -> n >= 20).count();\n        System.out.println("Jumlah >= 20: " + lebih20);\n    }\n}`,
        },
        {
          id: "pbo34",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Stream filter & count dengan Lambda",
          isi: `<p>Gunakan <strong>Stream API</strong> dan <strong>Lambda Expression</strong> untuk menyaring daftar nilai kelulusan tanpa menulis loop <code>for</code> manual.</p>`,
          tugas: [
            `Gunakan <code>List&lt;Integer&gt; skor = Arrays.asList(55, 80, 90, 65, 85);</code>.`,
            `Jalankan <code>skor.stream().filter(n -&gt; n &gt;= 75).count()</code> untuk menghitung jumlah skor <code>&gt;= 75</code>.`,
            `Cetak hasil hitungan tersebut.`,
          ],
          kodeAwal: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> skor = Arrays.asList(55, 80, 90, 65, 85);\n        // Hitung skor >= 75 memakai stream().filter(...).count() lalu cetak\n    }\n}`,
          output: ["3"],
          pola: [
            { pola: "\\.stream\\s*\\(\\s*\\)", pesan: "Mengubah list menjadi aliran data dengan .stream()" },
            { pola: "\\.filter\\s*\\([^)]*->", pesan: "Menyaring data dengan .filter(...) dan lambda ->" },
            { pola: "\\.count\\s*\\(\\s*\\)", pesan: "Menghitung elemen hasil filter dengan .count()" },
          ],
          petunjuk: `Tulis <code>long lulus = skor.stream().filter(n -> n >= 75).count(); System.out.println(lulus);</code>.`,
          jawaban: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> skor = Arrays.asList(55, 80, 90, 65, 85);\n        long lulus = skor.stream().filter(n -> n >= 75).count();\n        System.out.println(lulus);\n    }\n}`,
        },
        {
          id: "pbo35",
          jenis: "kuis",
          judul: "Kuis: Sifat Stream & Functional Interface",
          pertanyaan: `Berapa jumlah abstract method yang wajib dimiliki sebuah <code>@FunctionalInterface</code> di Java?`,
          pilihan: [
            "Minimal dua abstract method",
            "Tepat satu abstract method",
            "Tidak boleh ada abstract method sama sekali",
            "Harus sama dengan jumlah atribut class",
          ],
          jawabanBenar: 1,
          penjelasan: `Lambda expression hanya dapat mengisi target bertipe interface yang mempunyai tepat satu abstract method.`,
        },
      ],
    },
    {
      id: "pbo-solid-pattern",
      judul: "Prinsip SOLID & Design Pattern Dasar",
      ringkas: "Menerapkan 5 prinsip SOLID serta pola desain Singleton, Factory, dan Observer.",
      langkah: [
        {
          id: "pbo36",
          jenis: "materi",
          fileName: "Main.java",
          judul: "5 Prinsip SOLID & Pola Singleton, Factory, Observer",
          isi: `<p>Kode OOP yang skalabel mengikuti lima prinsip <strong>SOLID</strong> dan pola desain teruji (<em>Design Pattern</em>):</p>
  <ul>
    <li><strong>S — Single Responsibility (SRP)</strong>: satu class memegang satu tanggung jawab utama saja (mis. pisahkan perhitungan harga dari pencetakan struk).</li>
    <li><strong>O — Open/Closed (OCP)</strong>: terbuka untuk ekstensi fitur baru (lewat subclass/interface), tertutup untuk modifikasi kode lama yang sudah stabil.</li>
    <li><strong>L — Liskov Substitution (LSP)</strong>: subclass harus dapat menggantikan superclass-nya tanpa merusak kontrak perilaku.</li>
    <li><strong>I — Interface Segregation (ISP)</strong>: pecah interface raksasa menjadi beberapa interface kecil yang spesifik.</li>
    <li><strong>D — Dependency Inversion (DIP)</strong>: bergantung pada abstraksi (interface), bukan class konkret.</li>
    <li><strong>3 Design Pattern Dasar</strong>: <strong>Singleton</strong> (constructor <code>private</code> + <code>static getInstance()</code> menjamin hanya 1 objek), <strong>Factory</strong> (pembuatan object lewat method pabrik terpusat), dan <strong>Observer</strong> (subjek menyiarkan notifikasi saat state berubah ke para pendengar).</li>
  </ul>`,
          kode: `interface Notifikasi { void kirim(String pesan); }\nclass EmailNotif implements Notifikasi {\n    public void kirim(String p) { System.out.println("Email: " + p); }\n}\n\nclass NotifFactory {\n    static Notifikasi buat() { return new EmailNotif(); }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Notifikasi n = NotifFactory.buat();\n        n.kirim("Pesanan siap");\n    }\n}`,
        },
        {
          id: "pbo37",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Latihan Java: Implementasi Pattern Singleton",
          isi: `<p>Terapkan pola <strong>Singleton</strong> pada <code>class KoneksiDB</code> agar seluruh aplikasi berbagi tepat satu instance objek.</p>`,
          tugas: [
            `Pada <code>class KoneksiDB</code>: buat atribut <code>private static KoneksiDB instance;</code> dan constructor <code>private KoneksiDB() {}</code> (wajib <code>private</code> agar tidak bisa di-<code>new</code> dari luar).`,
            `Buat method <code>public static KoneksiDB getInstance()</code> yang membuat <code>instance</code> jika masih <code>null</code> lalu mengembalikannya.`,
            `Di <code>Main.main</code>: ambil <code>KoneksiDB a = KoneksiDB.getInstance();</code> dan <code>KoneksiDB b = KoneksiDB.getInstance();</code>, lalu cetak <code>a == b</code>.`,
          ],
          kodeAwal: `class KoneksiDB {\n    // 1. private static KoneksiDB instance;\n    // 2. private KoneksiDB() {}\n    // 3. public static KoneksiDB getInstance()\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        // KoneksiDB a = KoneksiDB.getInstance(); dst, lalu cetak a == b\n    }\n}`,
          output: ["true"],
          pola: [
            { pola: "private\\s+static\\s+KoneksiDB\\s+instance", pesan: "Memiliki field private static KoneksiDB instance" },
            { pola: "private\\s+KoneksiDB\\s*\\(\\s*\\)", pesan: "Mengunci constructor dengan private KoneksiDB()" },
            { pola: "static\\s+KoneksiDB\\s+getInstance\\s*\\(\\s*\\)", pesan: "Menyediakan method static getInstance()" },
          ],
          petunjuk: `Di dalam <code>getInstance()</code> tulis <code>if (instance == null) { instance = new KoneksiDB(); } return instance;</code>.`,
          jawaban: `class KoneksiDB {\n    private static KoneksiDB instance;\n\n    private KoneksiDB() {}\n\n    public static KoneksiDB getInstance() {\n        if (instance == null) {\n            instance = new KoneksiDB();\n        }\n        return instance;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        KoneksiDB a = KoneksiDB.getInstance();\n        KoneksiDB b = KoneksiDB.getInstance();\n        System.out.println(a == b);\n    }\n}`,
        },
        {
          id: "pbo38",
          jenis: "kuis",
          judul: "Kuis: Prinsip SOLID & Pattern",
          pertanyaan: `Kita menambah metode pembayaran baru <code>TransferBank implements Pembayaran</code> tanpa mengedit kode class <code>Kasir</code> yang sudah ada. Prinsip SOLID apa yang tercermin?`,
          pilihan: [
            "Open/Closed Principle (OCP)",
            "Single Instance Principle",
            "Tight Coupling Principle",
            "Dynamic Deletion Principle",
          ],
          jawabanBenar: 0,
          penjelasan: `Open/Closed Principle menganjurkan desain yang terbuka untuk ekstensi fitur baru lewat interface/subclass tanpa merombak kode lama yang sudah teruji.`,
        },
      ],
    },
    {
      id: "pbo-testing-git",
      judul: "Unit Testing (JUnit) & Version Control (Git)",
      ringkas: "Menulis pengujian unit terisolasi dengan JUnit dan berkolaborasi memakai Git/GitHub.",
      langkah: [
        {
          id: "pbo39",
          jenis: "materi-teks",
          judul: "Dasar Unit Testing (JUnit) & Alur Kerja Git",
          isi: `<p>Perangkat lunak OOP profesional selalu dilengkapi pengujian otomatis dan pencatatan riwayat versi kode (pelajaran ini fokus pemahaman konsep dan diuji lewat kuis):</p>
  <h4>1. Unit Testing dengan JUnit</h4>
  <ul>
    <li><strong>Pola AAA (Arrange – Act – Assert)</strong>: siapkan object (<em>Arrange</em>), panggil method target (<em>Act</em>), lalu verifikasi hasil dengan asersi (<em>Assert</em>).</li>
    <li><strong>Anotasi &amp; Method Inti</strong>: <code>@Test</code> menandai method pengujian; <code>@BeforeEach</code> menyiapkan data segar sebelum tiap tes; <code>assertEquals(expected, actual)</code> mengecek kesamaan hasil; <code>assertThrows(...)</code> memastikan exception benar-benar dilempar pada input ilegal.</li>
  </ul>
  <pre class="code-static">@Test
void hitungDiskonPromoBenar() {
    ProdukPromo p = new ProdukPromo("Keyboard", 200000);
    assertEquals(180000, p.hitungHargaAkhir());
}</pre>
  <h4>2. Version Control System (Git &amp; GitHub)</h4>
  <ul>
    <li><strong>Snapshot Lokal</strong>: <code>git status</code> (cek perubahan) → <code>git add</code> (staging) → <code>git commit -m "pesan jelas"</code> (simpan snapshot).</li>
    <li><strong>Branching &amp; Kolaborasi</strong>: buat cabang baru (<code>git branch</code> / <code>git checkout -b fitur</code>) agar pengerjaan fitur terisolasi dan tidak langsung merusak branch utama (<code>main</code>), lalu gabungkan setelah lolos uji lewat <code>git push</code>, <em>Pull Request</em>, dan <code>git pull</code>.</li>
  </ul>`,
        },
        {
          id: "pbo40",
          jenis: "kuis",
          judul: "Kuis: Unit Testing dengan JUnit",
          pertanyaan: `Pada pengujian unit JUnit, asersi mana yang memverifikasi bahwa pemanggilan <code>tarik(10000, 25000)</code> benar-benar melempar <code>SaldoKurangException</code>?`,
          pilihan: [
            "assertEquals(0, 25000)",
            "assertThrows(SaldoKurangException.class, () -> tarik(10000, 25000))",
            "@BeforeEach",
            "git commit -m 'test'",
          ],
          jawabanBenar: 1,
          penjelasan: `assertThrows memverifikasi bahwa eksekusi lambda di dalamnya melempar tipe exception yang diharapkan.`,
        },
        {
          id: "pbo41",
          jenis: "kuis",
          judul: "Kuis: Alur Kerja Git",
          pertanyaan: `Urutan perintah Git yang benar untuk menyimpan perubahan berkas lokal ke riwayat repositori adalah…`,
          pilihan: [
            "git push → git commit → git add",
            "git add → git commit -m '...' → git push",
            "git commit → git init → git status",
            "git branch → git remove → git pull",
          ],
          jawabanBenar: 1,
          penjelasan: `Perubahan di-stage dengan git add, direkam ke riwayat lokal dengan git commit, lalu dikirim ke repositori jarak jauh (mis. GitHub) via git push.`,
        },
      ],
    },
    {
      id: "pbo-proyek",
      judul: "Proyek Mini Konsol OOP Terintegrasi",
      ringkas: "Menggabungkan interface, enkapsulasi, inheritance, polymorphism, Collection, dan Stream.",
      langkah: [
        {
          id: "pbo42",
          jenis: "materi-teks",
          judul: "Arsitektur Sistem Keranjang Toko OOP",
          isi: `<p>Pada proyek penutup PBO ini, seluruh pilar OOP digabungkan menjadi satu aplikasi konsol manajemen produk toko di dalam <code>Main.java</code>:</p>
  <ol>
    <li><strong>Kontrak Interface</strong> (<code>Diskonable</code>) agar berbagai jenis produk atau layanan bisa dihitung harga akhirnya secara seragam (prinsip <em>OCP</em>).</li>
    <li><strong>Enkapsulasi</strong> pada <code>Produk</code> (field <code>private</code> + getter) agar harga asli terlindungi.</li>
    <li><strong>Inheritance &amp; Polymorphism</strong> pada <code>ProdukPromo extends Produk</code> yang meng-override perhitungan harga dengan potongan diskon.</li>
    <li><strong>Collection &amp; Stream API</strong> (<code>List&lt;Diskonable&gt;</code> + <code>.stream().mapToInt(...).sum()</code>) untuk menjumlahkan total belanja secara deklaratif.</li>
  </ol>`,
        },
        {
          id: "pbo43",
          jenis: "latihan",
          fileName: "Main.java",
          judul: "Proyek OOP: Sistem Keranjang Toko (Interface + Inheritance + Stream)",
          isi: `<p>Bangun sistem perhitungan total keranjang toko OOP lengkap di dalam satu berkas <code>Main.java</code>.</p>`,
          tugas: [
            `Buat <code>interface Diskonable { int hitungHargaAkhir(); }</code>.`,
            `Buat <code>class Produk implements Diskonable</code> dengan atribut <code>private String nama;</code> dan <code>private int harga;</code>, constructor <code>Produk(String nama, int harga)</code>, getter <code>getHarga()</code>, serta <code>@Override public int hitungHargaAkhir()</code> mengembalikan <code>harga</code>.`,
            `Buat <code>class ProdukPromo extends Produk</code> dengan constructor memanggil <code>super(nama, harga)</code>, lalu <code>@Override public int hitungHargaAkhir()</code> mengembalikan diskon 10% (<code>(int) (getHarga() * 0.9)</code>).`,
            `Di <code>Main.main</code>: masukkan <code>new Produk("Mouse", 100000)</code> dan <code>new ProdukPromo("Keyboard", 200000)</code> ke dalam <code>List&lt;Diskonable&gt;</code>, hitung total memakai <code>.stream()</code> (atau loop), lalu cetak total akhir (<code>280000</code>).`,
          ],
          kodeAwal: `import java.util.*;\n\ninterface Diskonable {\n    int hitungHargaAkhir();\n}\n\n// Buat class Produk implements Diskonable (private field + getter)\n\n// Buat class ProdukPromo extends Produk (@Override hitungHargaAkhir 90%)\n\npublic class Main {\n    public static void main(String[] args) {\n        // Masukkan ke List<Diskonable>, hitung total harga akhir, dan cetak\n    }\n}`,
          output: ["280000"],
          pola: [
            { pola: "interface\\s+Diskonable", pesan: "Mendefinisikan interface Diskonable" },
            { pola: "class\\s+Produk\\s+implements\\s+Diskonable", pesan: "Produk mengimplementasikan Diskonable" },
            { pola: "private\\s+(String|int)\\s+", pesan: "Menggunakan enkapsulasi field private pada Produk" },
            { pola: "class\\s+ProdukPromo\\s+extends\\s+Produk", pesan: "ProdukPromo mewarisi Produk dengan extends" },
            { pola: "@Override", pesan: "Meng-override hitungHargaAkhir() dengan @Override" },
            { pola: "(ArrayList|List)\\s*<\\s*Diskonable\\s*>", pesan: "Menampung item ke dalam List<Diskonable>" },
          ],
          petunjuk: `Hitung total memakai <code>int total = keranjang.stream().mapToInt(Diskonable::hitungHargaAkhir).sum();</code> lalu <code>System.out.println(total);</code>.`,
          jawaban: `import java.util.*;\n\ninterface Diskonable {\n    int hitungHargaAkhir();\n}\n\nclass Produk implements Diskonable {\n    private String nama;\n    private int harga;\n\n    Produk(String nama, int harga) {\n        this.nama = nama;\n        this.harga = harga;\n    }\n\n    public String getNama() {\n        return nama;\n    }\n\n    public int getHarga() {\n        return harga;\n    }\n\n    @Override\n    public int hitungHargaAkhir() {\n        return harga;\n    }\n}\n\nclass ProdukPromo extends Produk {\n    ProdukPromo(String nama, int harga) {\n        super(nama, harga);\n    }\n\n    @Override\n    public int hitungHargaAkhir() {\n        return (int) (getHarga() * 0.9);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Diskonable> keranjang = new ArrayList<>();\n        keranjang.add(new Produk("Mouse", 100000));\n        keranjang.add(new ProdukPromo("Keyboard", 200000));\n\n        int total = keranjang.stream().mapToInt(Diskonable::hitungHargaAkhir).sum();\n        System.out.println(total);\n    }\n}`,
        },
        {
          id: "pbo44",
          jenis: "kuis",
          judul: "Kuis Penutup: Integrasi OOP",
          pertanyaan: `Pada proyek keranjang di atas, mengapa kita menyimpan <code>Produk</code> dan <code>ProdukPromo</code> ke dalam <code>List&lt;Diskonable&gt;</code>?`,
          pilihan: [
            "Agar keduanya dapat dipanggil seragam melalui method kontrak hitungHargaAkhir() secara polimorfik",
            "Karena Java melarang pembuatan ArrayList yang berisi objek dari class Produk",
            "Supaya atribut private nama berubah menjadi public secara otomatis",
            "Karena Stream API hanya dapat membaca tipe data int primitif",
          ],
          jawabanBenar: 0,
          penjelasan: `Mengacu ke tipe abstrak/interface Diskonable memungkinkan keranjang menghitung berbagai varian produk secara seragam dan mudah diperluas (OCP).`,
        },
      ],
    },
  ],
};

import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/courses";
import {
  calculateCourseProgress,
  computeReadinessSummary,
  flattenCourseSteps,
  getStepXp,
  isExamUnlocked,
  isLessonUnlocked,
} from "@/lib/course-utils";
import { hashPassword, validatePasswordPolicy, verifyPassword } from "@/lib/auth";
import { getPistonBaseUrl } from "@/lib/piston";
import {
  buildJsSandboxDocument,
  buildWebSandboxDocument,
  evaluateJsExercise,
  evaluateSqlExercise,
  evaluateTextExercise,
  evaluateWebExercise,
  getRunnerLabel,
} from "@/lib/runners";

describe("Course curriculum & exam bank integrity", () => {
  it("contains HTML, CSS, JavaScript, Algoritma & Python, and Basis Data & SQL courses with valid steps, readiness links, and 20-question exam banks", () => {
    const ids = COURSES.map((c) => c.id);
    expect(ids).toEqual([
      "html-dasar",
      "css-dasar",
      "javascript-pemula",
      "algoritma-python",
      "basis-data-sql",
      "pbo-java",
    ]);

    for (const course of COURSES) {
      const flat = flattenCourseSteps(course);
      const stepIds = new Set(flat.map((s) => s.step.id));
      expect(stepIds.size).toBe(flat.length);
      expect(course.topics.length).toBeGreaterThanOrEqual(3);

      // Sum of lesson step counts equals total flattened steps and levelLabel matches lesson count
      const sumLessonSteps = course.lessons.reduce((s, l) => s + l.langkah.length, 0);
      expect(sumLessonSteps).toBe(flat.length);
      expect(course.levelLabel).toContain(`${course.lessons.length} Pelajaran`);

      for (const r of course.readiness) {
        expect(r.langkah.length).toBeGreaterThan(0);
        for (const reqId of r.langkah) {
          expect(stepIds.has(reqId)).toBe(true);
        }
      }

      for (const item of flat) {
        if (item.step.jenis === "kuis") {
          expect(item.step.pilihan?.length).toBeGreaterThanOrEqual(2);
          expect(item.step.jawabanBenar).toBeGreaterThanOrEqual(0);
          expect(item.step.jawabanBenar).toBeLessThan(item.step.pilihan!.length);
          expect(getStepXp(item.step)).toBe(20);
        } else if (item.step.jenis === "materi" || item.step.jenis === "materi-teks") {
          expect(getStepXp(item.step)).toBe(0);
        } else {
          expect(getStepXp(item.step, false)).toBe(30);
          expect(getStepXp(item.step, true)).toBe(15);
        }
      }

      // 20-question exam bank per course
      expect(course.examQuestions.length).toBe(20);
      const qIds = new Set(course.examQuestions.map((q) => q.id));
      expect(qIds.size).toBe(20);
      for (const q of course.examQuestions) {
        expect(q.options.length).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
      }
    }
  });

  it("enforces sequential lesson locking, exam locking, and unified progress calculation", () => {
    const html = COURSES.find((c) => c.id === "html-dasar")!;
    expect(isLessonUnlocked(html, 0, new Set())).toBe(true);
    expect(isLessonUnlocked(html, 1, new Set())).toBe(false);
    expect(isLessonUnlocked(html, 1, new Set(["h1", "h2", "h3"]))).toBe(true);

    const allHtmlIds = new Set(flattenCourseSteps(html).map((s) => s.step.id));
    expect(isExamUnlocked(html, new Set(["h1", "h2", "h3"]))).toBe(false);
    expect(isExamUnlocked(html, allHtmlIds)).toBe(true);

    const prog = calculateCourseProgress(
      html,
      [
        {
          courseId: "html-dasar",
          stepId: "h1",
          status: "done",
          xpEarned: 0,
          attempts: 1,
          pasteBlockedCount: 0,
          viewedAnswer: false,
          hintUsed: false,
          suspiciousBursts: 0,
          updatedAt: "2026-01-01",
        },
        {
          courseId: "html-dasar",
          stepId: "h3",
          status: "skipped",
          xpEarned: 0,
          attempts: 1,
          pasteBlockedCount: 0,
          viewedAnswer: false,
          hintUsed: false,
          suspiciousBursts: 0,
          updatedAt: "2026-01-01",
        },
      ],
      false
    );
    expect(prog.doneCount).toBe(1);
    expect(prog.skippedCount).toBe(1);
    expect(prog.totalSteps).toBe(flattenCourseSteps(html).length);
    expect(prog.readinessReady).toBe(0);
  });

  it("requires all proof steps in readiness checklist to mark ready", () => {
    const js = COURSES.find((c) => c.id === "javascript-pemula")!;
    const partial = computeReadinessSummary(js.readiness, new Set(["v3"]));
    expect(partial.items[0].ready).toBe(false);
    expect(partial.items[0].doneCount).toBe(1);

    const complete = computeReadinessSummary(js.readiness, new Set(["v3", "v5"]));
    expect(complete.items[0].ready).toBe(true);
    expect(complete.readyCount).toBe(1);
  });
});

describe("Auth password hashing & policy", () => {
  it("enforces minimum 8-character policy and verifies hashes", () => {
    expect(validatePasswordPolicy("1234567")).not.toBeNull();
    expect(validatePasswordPolicy("12345678")).toBeNull();

    const hash = hashPassword("rahasia123");
    expect(hash).toContain(":");
    expect(verifyPassword("rahasia123", hash)).toBe(true);
    expect(verifyPassword("salah", hash)).toBe(false);
  });
});

describe("Evaluators & sandbox builders", () => {
  it("evaluates JS exercise with output, pattern, and unit test checks", () => {
    const js = COURSES.find((c) => c.id === "javascript-pemula")!;
    const step = flattenCourseSteps(js).find((s) => s.step.id === "f6")!.step;

    const pass = evaluateJsExercise(
      step,
      `const formatRupiah = angka => \`Rp\${angka.toLocaleString("id-ID")}\`;`,
      [{ level: "log", text: "Rp15.000" }],
      true,
      false
    );
    expect(pass.passed).toBe(true);

    const fail = evaluateJsExercise(
      step,
      `function formatRupiah(a) { return "Rp15.000"; }`,
      [{ level: "log", text: "Rp15.000" }],
      false,
      false
    );
    expect(fail.passed).toBe(false);
  });

  it("evaluates HTML/CSS web exercise and builds safe sandbox documents", () => {
    const htmlCourse = COURSES.find((c) => c.id === "html-dasar")!;
    const h3 = flattenCourseSteps(htmlCourse).find((s) => s.step.id === "h3")!.step;
    const doc = buildWebSandboxDocument(
      "tok1",
      "html",
      "<h1>Pengumuman Akademik</h1><script>alert(1)</script>",
      h3
    );
    expect(doc).not.toContain("alert(1)");
    expect(doc).toContain("dom-check");

    const evalWeb = evaluateWebExercise(
      h3,
      "<main><h1>Pengumuman Akademik</h1><h2>Jadwal Praktikum</h2><p>A</p><p>B</p></main>",
      [
        { ok: true, message: "main" },
        { ok: true, message: "h1" },
      ]
    );
    expect(evalWeb.passed).toBe(true);

    const jsDoc = buildJsSandboxDocument("tok2", "console.log(1)", undefined);
    expect(jsDoc.html).toContain("__selesaiSinkron");
    expect(jsDoc.lineOffset).toBeGreaterThan(0);
  });

  it("evaluates ES module text pattern exercises", () => {
    const js = COURSES.find((c) => c.id === "javascript-pemula")!;
    const m3 = flattenCourseSteps(js).find((s) => s.step.id === "m3")!.step;
    const res = evaluateTextExercise(
      m3,
      `export const formatRupiah = angka => \`Rp\${angka.toLocaleString("id-ID")}\`;\nexport const PAJAK = 0.11;`
    );
    expect(res.passed).toBe(true);
  });

  it("reports Piston server sandbox runner labels and normalized base URL", () => {
    expect(getRunnerLabel("javascript")).toBe("Piston Server Sandbox (Node.js)");
    expect(getRunnerLabel("python")).toBe("Piston Server Sandbox (Python)");
    expect(getRunnerLabel("sql")).toBe("Piston Server Sandbox (SQLite 3.36 · Reset Otomatis)");
    expect(getRunnerLabel("java")).toBe("Piston Server Sandbox (Java 15)");
    expect(getRunnerLabel("html")).toBe("HTML5 DOM & Pratinjau Langsung");
    expect(getRunnerLabel("css")).toBe("CSS3 Computed-Style & Pratinjau");

    const prev = process.env.PISTON_API_URL;
    process.env.PISTON_API_URL = "http://ytcode-piston:2000/";
    expect(getPistonBaseUrl()).toBe("http://ytcode-piston:2000");
    if (prev === undefined) {
      delete process.env.PISTON_API_URL;
    } else {
      process.env.PISTON_API_URL = prev;
    }
  });

  it("supports superadmin role in users schema and migrates legacy student/lecturer tables", () => {
    const mem = new DatabaseSync(":memory:");
    mem.exec(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('student', 'lecturer')),
        nim TEXT,
        class_name TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        class_id TEXT,
        email_verified INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );
    `);
    mem.prepare(
      "INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES ('u1', 'Dosen', 'd@x.id', 'h', 'lecturer', '2026-01-01')"
    ).run();

    // Inserting superadmin before migration should throw CHECK constraint error
    expect(() =>
      mem
        .prepare(
          "INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES ('u2', 'SA', 'sa@x.id', 'h', 'superadmin', '2026-01-01')"
        )
        .run()
    ).toThrow();

    // Simulate migration logic from db.ts
    mem.exec(`
      PRAGMA foreign_keys = OFF;
      BEGIN TRANSACTION;
      CREATE TABLE users_migrated (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('student', 'lecturer', 'superadmin')),
        nim TEXT,
        class_name TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        class_id TEXT,
        email_verified INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );
      INSERT INTO users_migrated SELECT id, name, email, password_hash, role, nim, class_name, status, class_id, email_verified, created_at FROM users;
      DROP TABLE users;
      ALTER TABLE users_migrated RENAME TO users;
      COMMIT;
      PRAGMA foreign_keys = ON;
    `);

    mem.prepare(
      "INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES ('u2', 'SA', 'sa@x.id', 'h', 'superadmin', '2026-01-01')"
    ).run();

    const rows = mem.prepare("SELECT id, role FROM users ORDER BY id").all() as Array<{
      id: string;
      role: string;
    }>;
    expect(rows).toEqual([
      { id: "u1", role: "lecturer" },
      { id: "u2", role: "superadmin" },
    ]);
  });
});

describe("XP clamping and lesson lock resilience", () => {
  it("clamps legacy theory XP and excess step XP to each step max and course maxXp", () => {
    const html = COURSES.find((c) => c.id === "html-dasar")!;
    const flat = flattenCourseSteps(html);
    const excessRecords = flat.map((item) => ({
      courseId: "html-dasar",
      stepId: item.step.id,
      status: "done" as const,
      xpEarned: item.step.jenis.startsWith("materi") ? 10 : 99,
      attempts: 1,
      pasteBlockedCount: 0,
      viewedAnswer: false,
      hintUsed: false,
      suspiciousBursts: 0,
      updatedAt: "2026-01-01",
    }));

    const prog = calculateCourseProgress(html, excessRecords, true);
    expect(prog.xp).toBe(prog.maxXp);
    expect(prog.xp).toBe(280);
  });

  it("keeps a completed lesson unlocked even when an earlier lesson adds a new incomplete step", () => {
    const html = COURSES.find((c) => c.id === "html-dasar")!;
    // Suppose lesson 3 (index 2: h7, h8, h9) is 100% done while lesson 1 (index 0) is missing h2
    const lesson3StepIds = html.lessons[2].langkah.map((s) => s.id);
    const doneSet = new Set(["h1", ...lesson3StepIds]);
    expect(isLessonUnlocked(html, 2, doneSet)).toBe(true);
    expect(isLessonUnlocked(html, 1, doneSet)).toBe(false);
  });

  it("enforces heading order on HTML h3 and width/border properties on CSS c4", () => {
    const html = COURSES.find((c) => c.id === "html-dasar")!;
    const h3 = flattenCourseSteps(html).find((s) => s.step.id === "h3")!.step;
    expect(h3.domAssertions?.some((a) => a.selector === "main h1 ~ h2")).toBe(true);

    const css = COURSES.find((c) => c.id === "css-dasar")!;
    const c4 = flattenCourseSteps(css).find((s) => s.step.id === "c4")!.step;
    const props = new Set(c4.domAssertions?.map((a) => a.style?.prop).filter(Boolean));
    expect(props.has("width")).toBe(true);
    expect(props.has("border-top-style")).toBe(true);
    expect(props.has("border-top-color")).toBe(true);
  });

  it("resets only the targeted student's progress, drafts, exams, and feedback", () => {
    const mem = new DatabaseSync(":memory:");
    mem.exec(`
      CREATE TABLE users (id TEXT PRIMARY KEY, role TEXT NOT NULL);
      CREATE TABLE step_progress (user_id TEXT NOT NULL, step_id TEXT NOT NULL);
      CREATE TABLE step_drafts (user_id TEXT NOT NULL, step_id TEXT NOT NULL);
      CREATE TABLE exam_attempts (id TEXT PRIMARY KEY, user_id TEXT NOT NULL);
      CREATE TABLE student_feedback (id TEXT PRIMARY KEY, student_id TEXT NOT NULL);
      INSERT INTO users VALUES ('s1', 'student'), ('s2', 'student');
      INSERT INTO step_progress VALUES ('s1', 'h1'), ('s2', 'h1');
      INSERT INTO step_drafts VALUES ('s1', 'h3'), ('s2', 'h3');
      INSERT INTO exam_attempts VALUES ('e1', 's1'), ('e2', 's2');
      INSERT INTO student_feedback VALUES ('f1', 's1'), ('f2', 's2');
    `);

    mem.prepare("DELETE FROM step_progress WHERE user_id = ?").run("s1");
    mem.prepare("DELETE FROM step_drafts WHERE user_id = ?").run("s1");
    mem.prepare("DELETE FROM exam_attempts WHERE user_id = ?").run("s1");
    mem.prepare("DELETE FROM student_feedback WHERE student_id = ?").run("s1");

    expect(mem.prepare("SELECT COUNT(*) as c FROM step_progress WHERE user_id = 's1'").get()).toEqual({ c: 0 });
    expect(mem.prepare("SELECT COUNT(*) as c FROM exam_attempts WHERE user_id = 's1'").get()).toEqual({ c: 0 });
    expect(mem.prepare("SELECT COUNT(*) as c FROM step_progress WHERE user_id = 's2'").get()).toEqual({ c: 1 });
    expect(mem.prepare("SELECT COUNT(*) as c FROM exam_attempts WHERE user_id = 's2'").get()).toEqual({ c: 1 });
  });

  it("handles Algoritma & Python XP clamping, indentation tolerance, and negative auto-check cases", () => {
    const pyCourse = COURSES.find((c) => c.id === "algoritma-python")!;
    expect(pyCourse.lessons.length).toBe(15);
    const flat = flattenCourseSteps(pyCourse);
    expect(flat.length).toBe(45);

    const excessRecords = flat.map((item) => ({
      courseId: "algoritma-python",
      stepId: item.step.id,
      status: "done" as const,
      xpEarned: item.step.jenis.startsWith("materi") ? 10 : 99,
      attempts: 1,
      pasteBlockedCount: 0,
      viewedAnswer: false,
      hintUsed: false,
      suspiciousBursts: 0,
      updatedAt: "2027-01-01",
    }));
    const prog = calculateCourseProgress(pyCourse, excessRecords, true);
    expect(prog.maxXp).toBe(820);
    expect(prog.xp).toBe(820);

    // Negative & formatting tolerance tests for Flowchart latihan-teks (ap6)
    const ap6 = flat.find((s) => s.step.id === "ap6")!.step;
    const flowMixed = evaluateTextExercise(
      ap6,
      "\t mulai \n  input  panjang ,  lebar\n\tluas <- panjang * lebar\n  output   luas\n\tselesai"
    );
    expect(flowMixed.passed).toBe(true);

    const flowWrongOrder = evaluateTextExercise(
      ap6,
      "SELESAI\nINPUT panjang, lebar\nPROCESS luas = panjang * lebar\nOUTPUT luas\nMULAI"
    );
    expect(flowWrongOrder.passed).toBe(false);
    expect(
      flowWrongOrder.checks.find((c) => c.message.includes("Urutan langkah"))?.ok
    ).toBe(false);

    // Negative & formatting tolerance tests for Pseudocode latihan-teks (ap9)
    const ap9 = flat.find((s) => s.step.id === "ap9")!.step;
    const pseudoMixed = evaluateTextExercise(
      ap9,
      "begin\n\tinput nilai\n  if   nilai >= 60   then\n\t  output 'Lulus'\n  else\n\t  output 'Belum Lulus'\n  endif\nend"
    );
    expect(pseudoMixed.passed).toBe(true);

    const pseudoMissingElse = evaluateTextExercise(
      ap9,
      "BEGIN\nINPUT nilai\nIF nilai >= 60 THEN\nOUTPUT \"Lulus\"\nENDIF\nEND"
    );
    expect(pseudoMissingElse.passed).toBe(false);
    expect(
      pseudoMissingElse.checks.find((c) => c.message.includes("ELSE"))?.ok
    ).toBe(false);

    // Negative tests for Python exercise evaluator (ap23 & ap41)
    const ap23 = flat.find((s) => s.step.id === "ap23")!.step;
    const hardcodeLoopFail = evaluateJsExercise(
      ap23,
      "def jumlah_genap(n):\n  return 30\nprint(jumlah_genap(10))",
      [{ level: "log", text: "30" }],
      false,
      false
    );
    expect(hardcodeLoopFail.passed).toBe(false);
    expect(
      hardcodeLoopFail.checks.find((c) => c.message.includes("perulangan"))?.ok
    ).toBe(false);
    expect(
      hardcodeLoopFail.checks.find((c) => c.message.includes("uji tambahan"))?.ok
    ).toBe(false);

    const wrongOutputFail = evaluateJsExercise(
      ap23,
      "def jumlah_genap(n):\n  total = 0\n  for i in range(n):\n    total += i\n  return total",
      [{ level: "log", text: "45" }],
      false,
      false
    );
    expect(wrongOutputFail.passed).toBe(false);
    expect(wrongOutputFail.expectedOutput).toBe("30");
    expect(wrongOutputFail.actualOutput).toBe("45");

    const syntaxErrFail = evaluateJsExercise(
      ap23,
      "def jumlah_genap(n):\nreturn 0",
      [{ level: "error", text: "IndentationError: expected an indented block" }],
      null,
      true
    );
    expect(syntaxErrFail.passed).toBe(false);
    expect(syntaxErrFail.checks[0].ok).toBe(false);
  });

  it("handles Basis Data & SQL XP clamping, alias/order rules, and negative auto-check rejections", () => {
    const bdCourse = COURSES.find((c) => c.id === "basis-data-sql")!;
    expect(bdCourse.lessons.length).toBe(13);
    const flat = flattenCourseSteps(bdCourse);
    expect(flat.length).toBe(34);

    const excessRecords = flat.map((item) => ({
      courseId: "basis-data-sql",
      stepId: item.step.id,
      status: "done" as const,
      xpEarned: item.step.jenis.startsWith("materi") ? 10 : 99,
      attempts: 1,
      pasteBlockedCount: 0,
      viewedAnswer: false,
      hintUsed: false,
      suspiciousBursts: 0,
      updatedAt: "2027-01-01",
    }));
    const prog = calculateCourseProgress(bdCourse, excessRecords, true);
    expect(prog.maxXp).toBe(600);
    expect(prog.xp).toBe(600);

    // Custom alias on bd14 must pass (requireColumnNames: false)
    const bd14 = flat.find((s) => s.step.id === "bd14")!.step;
    const customAliasPass = evaluateSqlExercise(
      bd14,
      "select nama as menu_pilihan, harga as tarif from menu where kategori='Minuman' and harga>=8000 order by harga desc",
      [
        { menu_pilihan: "Matcha Latte", tarif: 22000 },
        { menu_pilihan: "Kopi Susu", tarif: 18000 },
      ],
      false
    );
    expect(customAliasPass.passed).toBe(true);

    // Negative: matching multiset in wrong order fails when orderSensitive is true
    const wrongOrderFail = evaluateSqlExercise(
      bd14,
      "SELECT nama, harga FROM menu WHERE kategori='Minuman' AND harga>=8000 ORDER BY harga ASC",
      [
        { nama: "Kopi Susu", harga: 18000 },
        { nama: "Matcha Latte", harga: 22000 },
      ],
      false
    );
    expect(wrongOrderFail.passed).toBe(false);
    expect(
      wrongOrderFail.checks.find((c) => c.message.includes("ORDER BY"))?.ok
    ).toBe(false);

    // Negative: too many columns (SELECT *) fails column count check
    const wrongColFail = evaluateSqlExercise(
      bd14,
      "SELECT * FROM menu WHERE kategori='Minuman' AND harga>=8000 ORDER BY harga DESC",
      [
        { id_menu: 5, nama: "Matcha Latte", kategori: "Minuman", harga: 22000, stok: 8 },
        { id_menu: 4, nama: "Kopi Susu", kategori: "Minuman", harga: 18000, stok: 10 },
      ],
      false
    );
    expect(wrongColFail.passed).toBe(false);
    expect(
      wrongColFail.checks.find((c) => c.message.includes("Jumlah kolom"))?.ok
    ).toBe(false);

    // Negative: missing index on bd30 (ada_index = 0) fails data check & pattern check
    const bd30 = flat.find((s) => s.step.id === "bd30")!.step;
    const missingIdxFail = evaluateSqlExercise(
      bd30,
      "CREATE VIEW v_menu_mahal AS SELECT nama, kategori, harga FROM menu WHERE harga >= 20000;",
      [
        { nama: "Nasi Goreng", kategori: "Makanan", harga: 25000, ada_index: 0 },
        { nama: "Matcha Latte", kategori: "Minuman", harga: 22000, ada_index: 0 },
        { nama: "Mie Ayam", kategori: "Makanan", harga: 20000, ada_index: 0 },
      ],
      false
    );
    expect(missingIdxFail.passed).toBe(false);
    expect(
      missingIdxFail.checks.find((c) => c.message.includes("INDEX idx_menu_kategori"))?.ok
    ).toBe(false);

    // Negative: SQL runtime/syntax error
    const sqlErrFail = evaluateSqlExercise(bd14, "SELEC nama FROM menu;", [], true);
    expect(sqlErrFail.passed).toBe(false);
    expect(sqlErrFail.checks[0].ok).toBe(false);
  });

  it("handles PBO Java XP clamping, L14 theory/quiz-only rule, and rejects bare println cheating without OOP constructs", () => {
    const pboCourse = COURSES.find((c) => c.id === "pbo-java")!;
    expect(pboCourse.lessons.length).toBe(15);
    const flat = flattenCourseSteps(pboCourse);
    expect(flat.length).toBe(44);

    // L14 (Unit testing & git) must have no execution exercise
    const l14 = pboCourse.lessons.find((l) => l.id === "pbo-testing-git")!;
    expect(l14.langkah.every((s) => s.jenis === "materi-teks" || s.jenis === "kuis")).toBe(true);

    const excessRecords = flat.map((item) => ({
      courseId: "pbo-java",
      stepId: item.step.id,
      status: "done" as const,
      xpEarned: item.step.jenis.startsWith("materi") ? 10 : 99,
      attempts: 1,
      pasteBlockedCount: 0,
      viewedAnswer: false,
      hintUsed: false,
      suspiciousBursts: 0,
      updatedAt: "2027-01-01",
    }));
    const prog = calculateCourseProgress(pboCourse, excessRecords, true);
    expect(prog.maxXp).toBe(810);
    expect(prog.xp).toBe(810);

    // Negative OOP tests: output matches, but missing required OOP construct
    const barePrint = (outputText: string) =>
      `public class Main { public static void main(String[] args) { System.out.println(${JSON.stringify(outputText)}); } }`;

    const pbo13 = flat.find((s) => s.step.id === "pbo13")!.step;
    const noEncapFail = evaluateJsExercise(
      pbo13,
      barePrint("50000"),
      [{ level: "log", text: "50000" }],
      null,
      false
    );
    expect(noEncapFail.passed).toBe(false);
    expect(
      noEncapFail.checks.find((c) => c.message.includes("private"))?.ok
    ).toBe(false);

    const pbo16 = flat.find((s) => s.step.id === "pbo16")!.step;
    const noExtendsFail = evaluateJsExercise(
      pbo16,
      barePrint("Toyota - 4 pintu"),
      [{ level: "log", text: "Toyota - 4 pintu" }],
      null,
      false
    );
    expect(noExtendsFail.passed).toBe(false);
    expect(
      noExtendsFail.checks.find((c) => c.message.includes("extends"))?.ok
    ).toBe(false);

    const pbo19 = flat.find((s) => s.step.id === "pbo19")!.step;
    const noOverrideFail = evaluateJsExercise(
      pbo19,
      `class Hewan {} class Kucing extends Hewan { String suara() { return "Meong"; } } public class Main { public static void main(String[] a) { Kucing k = new Kucing(); System.out.println(k.suara()); } }`,
      [{ level: "log", text: "Meong" }],
      null,
      false
    );
    expect(noOverrideFail.passed).toBe(false);
    expect(
      noOverrideFail.checks.find((c) => c.message.includes("@Override"))?.ok
    ).toBe(false);
    expect(
      noOverrideFail.checks.find((c) => c.message.includes("polimorfik"))?.ok
    ).toBe(false);

    const pbo25 = flat.find((s) => s.step.id === "pbo25")!.step;
    const noImplementsFail = evaluateJsExercise(
      pbo25,
      `public class Main { public static void main(String[] a) { System.out.println(50000); System.out.println("Lunas QRIS"); } }`,
      [{ level: "log", text: "50000" }, { level: "log", text: "Lunas QRIS" }],
      null,
      false
    );
    expect(noImplementsFail.passed).toBe(false);
    expect(
      noImplementsFail.checks.find((c) => c.message.includes("dua interface"))?.ok
    ).toBe(false);

    // Rp spacing tolerance on Python final project ap44
    const pyCourse = COURSES.find((c) => c.id === "algoritma-python")!;
    const ap44 = flattenCourseSteps(pyCourse).find((s) => s.step.id === "ap44")!.step;
    expect(
      evaluateJsExercise(
        ap44,
        ap44.jawaban!,
        [{ level: "log", text: "Item: 25 | Omzet: Rp 436000 | Target Tercapai" }],
        true,
        false
      ).passed
    ).toBe(true);
  });
});

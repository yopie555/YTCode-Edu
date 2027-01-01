import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/courses";
import { flattenCourseSteps } from "@/lib/course-utils";
import {
  evaluateJsExercise,
  evaluateSqlExercise,
  evaluateTextExercise,
  formatSqlResultTable,
  parseSqliteJsonArrays,
  type ConsoleEntry,
} from "@/lib/runners";

function formatVal(v: unknown): string {
  if (typeof v === "string") return v;
  if (v === undefined) return "undefined";
  if (v === null) return "null";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "function") return `[fungsi ${v.name || "anonim"}]`;
  try {
    const s = JSON.stringify(v, null, 2);
    return s === undefined ? String(v) : s;
  } catch {
    return String(v);
  }
}

async function executeJsInVm(code: string, unitTest?: string) {
  const logs: ConsoleEntry[] = [];
  let unitPassed: boolean | null = null;
  let hasError = false;

  const sandbox = {
    console: {
      log: (...args: unknown[]) => {
        const text = args.map(formatVal).join(" ");
        if (text === "__UJI_LULUS__") {
          unitPassed = true;
          return;
        }
        if (text === "__UJI_GAGAL__") {
          unitPassed = false;
          return;
        }
        logs.push({ level: "log", text });
      },
      error: (...args: unknown[]) => {
        logs.push({ level: "error", text: args.map(formatVal).join(" ") });
      },
    },
    setTimeout,
    clearTimeout,
    Promise,
    Date,
    Number,
    String,
    Array,
    Object,
    JSON,
    Math,
    Error,
    RegExp,
  };

  const context = vm.createContext(sandbox);
  const fullScript = unitTest ? `${code}\n;\n${unitTest}` : code;
  try {
    vm.runInContext(fullScript, context, { timeout: 3000 });
    // Wait for async setTimeout/Promise steps like s3 & s5
    await new Promise((r) => setTimeout(r, 750));
  } catch (err) {
    hasError = true;
    logs.push({
      level: "error",
      text: err instanceof Error ? err.message : String(err),
    });
  }

  return { logs, unitPassed, hasError };
}

describe("Exhaustive verification of all course exercises and exam banks", () => {
  it("passes every JavaScript latihan and latihan-teks step with its official jawaban", async () => {
    const js = COURSES.find((c) => c.id === "javascript-pemula")!;
    const flat = flattenCourseSteps(js);

    for (const item of flat) {
      const step = item.step;
      if (step.jenis === "latihan") {
        expect(step.jawaban, `Missing jawaban on ${step.id}`).toBeTruthy();
        const { logs, unitPassed, hasError } = await executeJsInVm(
          step.jawaban!,
          step.uji
        );
        const result = evaluateJsExercise(
          step,
          step.jawaban!,
          logs,
          unitPassed,
          hasError
        );
        expect(
          result.passed,
          `Step ${step.id} (${step.judul}) failed: ${JSON.stringify(result.checks)}`
        ).toBe(true);
      } else if (step.jenis === "latihan-teks") {
        expect(step.jawaban, `Missing jawaban on ${step.id}`).toBeTruthy();
        const result = evaluateTextExercise(step, step.jawaban!);
        expect(
          result.passed,
          `Text step ${step.id} failed: ${JSON.stringify(result.checks)}`
        ).toBe(true);
      }
    }
  }, 15000);

  it("passes every HTML and CSS latihan pattern check with its official jawaban", () => {
    for (const courseId of ["html-dasar", "css-dasar"]) {
      const course = COURSES.find((c) => c.id === courseId)!;
      for (const item of flattenCourseSteps(course)) {
        const step = item.step;
        if (step.jenis === "latihan") {
          expect(step.jawaban, `Missing jawaban on ${step.id}`).toBeTruthy();
          for (const rule of step.pola ?? []) {
            const re = new RegExp(rule.pola, "i");
            expect(
              re.test(step.jawaban!),
              `Step ${step.id} jawaban failed pattern ${rule.pola}`
            ).toBe(true);
          }
          expect((step.domAssertions ?? []).length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("passes every Algoritma & Python materi, latihan, and latihan-teks step with official jawaban and flexible indentation", () => {
    const pyCourse = COURSES.find((c) => c.id === "algoritma-python")!;
    const flat = flattenCourseSteps(pyCourse);

    function runPython(code: string, stdin?: string, starterFiles?: Array<{ name: string; content: string }>, uji?: string) {
      const dir = mkdtempSync(path.join(os.tmpdir(), "ytcode-py-"));
      try {
        for (const f of starterFiles ?? []) {
          writeFileSync(path.join(dir, f.name), f.content, "utf8");
        }
        const fullCode = uji ? `${code}\n\n${uji}` : code;
        const proc = spawnSync("python3", ["-c", fullCode], {
          cwd: dir,
          input: stdin,
          encoding: "utf8",
          timeout: 4000,
        });
        const logs: ConsoleEntry[] = [];
        let unitPassed: boolean | null = null;
        const outLines = (proc.stdout ?? "").split(/\r?\n/);
        if (outLines.length > 0 && outLines[outLines.length - 1] === "") outLines.pop();
        for (const line of outLines) {
          if (line === "__UJI_LULUS__") {
            unitPassed = true;
          } else if (line === "__UJI_GAGAL__") {
            unitPassed = false;
          } else {
            logs.push({ level: "log", text: line });
          }
        }
        const stderr = (proc.stderr ?? "").trim();
        const errMsg = proc.error ? proc.error.message : stderr;
        const hasError = Boolean(proc.error) || Boolean(stderr) || proc.status !== 0;
        if (errMsg) logs.push({ level: "error", text: errMsg });
        return { logs, unitPassed, hasError };
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }

    for (const item of flat) {
      const step = item.step;
      if (step.jenis === "materi") {
        expect(step.kode, `Missing kode on materi ${step.id}`).toBeTruthy();
        const { hasError, logs } = runPython(step.kode!, step.stdin, step.starterFiles);
        expect(hasError, `Python materi ${step.id} threw an error: ${JSON.stringify(logs)}`).toBe(false);
      } else if (step.jenis === "latihan") {
        expect(step.jawaban, `Missing jawaban on ${step.id}`).toBeTruthy();
        const res = runPython(step.jawaban!, step.stdin, step.starterFiles, step.uji);
        const evalRes = evaluateJsExercise(step, step.jawaban!, res.logs, res.unitPassed, res.hasError);
        expect(evalRes.passed, `Python step ${step.id} failed: ${JSON.stringify(evalRes.checks)}`).toBe(true);

        // Non-strict formatting check: replacing 4-space indent with 2-space indent must still pass
        const twoSpace = step.jawaban!.replace(/^( {4})+/gm, (m) => "  ".repeat(m.length / 4));
        const res2 = runPython(twoSpace, step.stdin, step.starterFiles, step.uji);
        const eval2 = evaluateJsExercise(step, twoSpace, res2.logs, res2.unitPassed, res2.hasError);
        expect(eval2.passed, `Python step ${step.id} failed with 2-space indent`).toBe(true);
      } else if (step.jenis === "latihan-teks") {
        expect(step.jawaban, `Missing jawaban on ${step.id}`).toBeTruthy();
        const evalRes = evaluateTextExercise(step, step.jawaban!);
        expect(evalRes.passed, `Python text step ${step.id} failed: ${JSON.stringify(evalRes.checks)}`).toBe(true);
      }
    }
  });

  it("passes every Basis Data & SQL materi and latihan step in fresh SQLite sandboxes with alias/order tolerance", () => {
    const bdCourse = COURSES.find((c) => c.id === "basis-data-sql")!;
    const flat = flattenCourseSteps(bdCourse);

    function runSql(seed: string | undefined, code: string, verify?: string) {
      const script = [
        "PRAGMA foreign_keys = ON;",
        seed ?? "",
        ".headers on",
        ".mode json",
        code,
        ";",
        "SELECT '__YTCODE_SEP__' AS __ytcode_sep__;",
        verify ?? "",
      ].join("\n");

      const proc = spawnSync("sqlite3", [":memory:"], {
        input: script,
        encoding: "utf8",
        timeout: 4000,
      });
      const rawStdout = proc.stdout ?? "";
      const rawStderr = (proc.stderr ?? "").trim();
      const hasError =
        Boolean(proc.error) || Boolean(rawStderr) || proc.status !== 0;

      const sepPattern = /\[\{\s*"__ytcode_sep__"\s*:\s*"__YTCODE_SEP__"\s*\}\]/;
      const sepMatch = rawStdout.match(sepPattern);
      const beforeSep = sepMatch ? rawStdout.slice(0, sepMatch.index) : rawStdout;
      const afterSep =
        sepMatch && sepMatch.index !== undefined
          ? rawStdout.slice(sepMatch.index + sepMatch[0].length)
          : "";

      const studentSets = parseSqliteJsonArrays(beforeSep);
      const verifySets = parseSqliteJsonArrays(afterSep);
      const targetRows = verify
        ? verifySets[verifySets.length - 1] ?? []
        : studentSets[studentSets.length - 1] ?? [];

      return { targetRows, hasError, rawStderr, formatted: formatSqlResultTable(targetRows) };
    }

    for (const item of flat) {
      const step = item.step;
      if (step.jenis === "materi") {
        expect(step.kode, `Missing kode on SQL materi ${step.id}`).toBeTruthy();
        const res = runSql(step.sqlSeed, step.kode!);
        expect(res.hasError, `SQL materi ${step.id} error: ${res.rawStderr}`).toBe(false);
      } else if (step.jenis === "latihan") {
        expect(step.jawaban, `Missing jawaban on ${step.id}`).toBeTruthy();
        const res = runSql(step.sqlSeed, step.jawaban!, step.sqlVerify);
        expect(res.hasError, `SQL step ${step.id} error: ${res.rawStderr}`).toBe(false);
        const evalRes = evaluateSqlExercise(step, step.jawaban!, res.targetRows, res.hasError);
        expect(evalRes.passed, `SQL step ${step.id} failed: ${JSON.stringify(evalRes.checks)}`).toBe(true);
      }
    }

    // Flexible formatting & alias check on bd14, and order-insensitive check on bd27
    const bd14 = flat.find((s) => s.step.id === "bd14")!.step;
    const alt14 = "\tselect   nama   as  item_minuman ,\n\t  harga as tarif\nfrom  menu\nwhere kategori = 'Minuman' and harga >= 8000\norder by harga desc";
    const r14 = runSql(bd14.sqlSeed, alt14);
    expect(evaluateSqlExercise(bd14, alt14, r14.targetRows, r14.hasError).passed).toBe(true);

    const bd27 = flat.find((s) => s.step.id === "bd27")!.step;
    const alt27 = "SELECT nama, harga FROM menu WHERE harga > (SELECT AVG(harga) FROM menu) ORDER BY harga ASC;";
    const r27 = runSql(bd27.sqlSeed, alt27);
    expect(evaluateSqlExercise(bd27, alt27, r27.targetRows, r27.hasError).passed).toBe(true);
  });

  it("compiles and passes every PBO Java materi and latihan step with flexible indentation", () => {
    const pboCourse = COURSES.find((c) => c.id === "pbo-java")!;
    const flat = flattenCourseSteps(pboCourse);

    function runJava(code: string) {
      const dir = mkdtempSync(path.join(os.tmpdir(), "ytcode-java-"));
      try {
        writeFileSync(path.join(dir, "Main.java"), code, "utf8");
        const comp = spawnSync("javac", ["Main.java"], {
          cwd: dir,
          encoding: "utf8",
          timeout: 8000,
        });
        if (comp.error || comp.status !== 0) {
          const err = comp.error?.message || (comp.stderr ?? "").trim() || "javac failed";
          return {
            logs: [{ level: "error" as const, text: err }],
            hasError: true,
          };
        }

        const run = spawnSync("java", ["-cp", dir, "Main"], {
          cwd: dir,
          encoding: "utf8",
          timeout: 5000,
        });
        const logs: ConsoleEntry[] = [];
        const outLines = (run.stdout ?? "").split(/\r?\n/);
        if (outLines.length > 0 && outLines[outLines.length - 1] === "") outLines.pop();
        for (const line of outLines) {
          logs.push({ level: "log", text: line });
        }
        const stderr = (run.stderr ?? "").trim();
        const errMsg = run.error ? run.error.message : stderr;
        const hasError = Boolean(run.error) || Boolean(stderr) || run.status !== 0;
        if (errMsg) logs.push({ level: "error", text: errMsg });
        return { logs, hasError };
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }

    for (const item of flat) {
      const step = item.step;
      if (step.jenis === "materi") {
        expect(step.kode, `Missing kode on Java materi ${step.id}`).toBeTruthy();
        const res = runJava(step.kode!);
        expect(res.hasError, `Java materi ${step.id} error: ${JSON.stringify(res.logs)}`).toBe(false);
      } else if (step.jenis === "latihan") {
        expect(step.jawaban, `Missing jawaban on ${step.id}`).toBeTruthy();
        const res = runJava(step.jawaban!);
        const evalRes = evaluateJsExercise(step, step.jawaban!, res.logs, null, res.hasError);
        expect(evalRes.passed, `Java step ${step.id} failed: ${JSON.stringify(evalRes.checks)}`).toBe(true);

        // Non-strict indentation check: convert 4 spaces to tabs & mixed spaces
        const mixed = step.jawaban!.replace(/^( {4})+/gm, (m) => "\t".repeat(m.length / 4));
        const resMixed = runJava(mixed);
        const evalMixed = evaluateJsExercise(step, mixed, resMixed.logs, null, resMixed.hasError);
        expect(evalMixed.passed, `Java step ${step.id} failed with tab indentation`).toBe(true);
      }
    }
  }, 60000);

  it("validates all exam questions across all courses have balanced option lengths and valid explanations", () => {
    for (const course of COURSES) {
      expect(course.examQuestions.length).toBe(20);
      let longestIsCorrectCount = 0;

      for (const q of course.examQuestions) {
        expect(q.question.trim().length).toBeGreaterThan(10);
        expect(q.explanation.trim().length).toBeGreaterThan(10);
        expect(q.options.length).toBe(4);
        const maxLen = Math.max(...q.options.map((o) => o.length));
        if (q.options[q.correctIndex].length === maxLen) {
          longestIsCorrectCount += 1;
        }
      }

      // Ensure correct answers aren't systematically the longest option (<= 45% of 20)
      expect(
        longestIsCorrectCount,
        `Course ${course.id} has too many longest-option correct answers (${longestIsCorrectCount}/20)`
      ).toBeLessThanOrEqual(9);
    }
  });
});

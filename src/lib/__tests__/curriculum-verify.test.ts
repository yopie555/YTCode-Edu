import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/courses";
import { flattenCourseSteps } from "@/lib/course-utils";
import {
  evaluateJsExercise,
  evaluateTextExercise,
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

  it("validates all 60 exam questions have balanced option lengths and valid explanations", () => {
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

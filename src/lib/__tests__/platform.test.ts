import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/courses";
import { computeReadinessSummary, flattenCourseSteps, getStepXp } from "@/lib/course-utils";
import { hashPassword, verifyPassword } from "@/lib/auth";
import {
  buildJsSandboxDocument,
  buildWebSandboxDocument,
  evaluateJsExercise,
  evaluateTextExercise,
  evaluateWebExercise,
} from "@/lib/runners";

describe("Course curriculum integrity", () => {
  it("contains HTML, CSS, and JavaScript courses with valid step IDs and readiness links", () => {
    const ids = COURSES.map((c) => c.id);
    expect(ids).toEqual(["html-dasar", "css-dasar", "javascript-pemula"]);

    for (const course of COURSES) {
      const flat = flattenCourseSteps(course);
      const stepIds = new Set(flat.map((s) => s.step.id));
      expect(stepIds.size).toBe(flat.length);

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
        }
        expect(getStepXp(item.step)).toBeGreaterThan(0);
      }
    }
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

describe("Auth password hashing", () => {
  it("verifies valid passwords and rejects wrong passwords", () => {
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
    const doc = buildWebSandboxDocument("tok1", "html", "<h1>Pengumuman Akademik</h1><script>alert(1)</script>", h3);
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
});

import type { CourseStep, DomAssertion, LanguageId } from "@/types/course";

export interface ConsoleEntry {
  level: "log" | "info" | "warn" | "error";
  text: string;
}

export interface CheckItem {
  ok: boolean;
  message: string;
}

export interface EvaluationResult {
  passed: boolean;
  checks: CheckItem[];
  expectedOutput?: string;
  actualOutput?: string;
}

function buildJsPrelude(token: string): string {
  return [
    "(function(){",
    `var TOKEN = ${JSON.stringify(token)};`,
    "function kirim(tipe, data){ parent.postMessage({ token:TOKEN, tipe:tipe, data:data }, '*'); }",
    "function format(v){",
    "  if (typeof v === 'string') return v;",
    "  if (v === undefined) return 'undefined';",
    "  if (v === null) return 'null';",
    "  if (typeof v === 'number' || typeof v === 'boolean') return String(v);",
    "  if (typeof v === 'function') return '[fungsi ' + (v.name || 'anonim') + ']';",
    "  try { var s = JSON.stringify(v, null, 2); return s === undefined ? String(v) : s; }",
    "  catch (e) { return String(v); }",
    "}",
    "['log','info','warn','error'].forEach(function(level){",
    "  console[level] = function(){",
    "    var bagian = [];",
    "    for (var i = 0; i < arguments.length; i++) bagian.push(format(arguments[i]));",
    "    kirim('log', { level:level, teks:bagian.join(' ') });",
    "  };",
    "});",
    "console.table = console.log;",
    "window.addEventListener('error', function(ev){",
    "  var pesan = ev.message || 'Terjadi error';",
    "  if (pesan.indexOf('serviceWorker') !== -1 || pesan.indexOf('Service worker') !== -1) return;",
    "  kirim('error', { pesan: pesan, baris: ev.lineno || 0 });",
    "});",
    "window.addEventListener('unhandledrejection', function(ev){",
    "  var alasan = ev.reason;",
    "  kirim('error', { pesan: 'Promise gagal: ' + (alasan && alasan.message ? alasan.message : String(alasan)), baris: 0 });",
    "});",
    "var pending = 0, sinkronSelesai = false, idleTimer = null, timers = {};",
    "var setTimeoutAsli = window.setTimeout.bind(window);",
    "var clearTimeoutAsli = window.clearTimeout.bind(window);",
    "var setIntervalAsli = window.setInterval.bind(window);",
    "var clearIntervalAsli = window.clearInterval.bind(window);",
    "function jadwalIdle(){",
    "  if (!sinkronSelesai) return;",
    "  if (idleTimer) clearTimeoutAsli(idleTimer);",
    "  idleTimer = setTimeoutAsli(function(){ if (pending === 0) kirim('idle', {}); }, 70);",
    "}",
    "window.setTimeout = function(fn, ms){",
    "  var args = Array.prototype.slice.call(arguments, 2);",
    "  pending++;",
    "  var id = setTimeoutAsli(function(){",
    "    delete timers[id]; pending--;",
    "    try { fn.apply(null, args); } finally { jadwalIdle(); }",
    "  }, ms);",
    "  timers[id] = true;",
    "  return id;",
    "};",
    "window.clearTimeout = function(id){",
    "  if (timers[id]){ delete timers[id]; pending--; jadwalIdle(); }",
    "  clearTimeoutAsli(id);",
    "};",
    "window.setInterval = function(fn, ms){",
    "  var args = Array.prototype.slice.call(arguments, 2);",
    "  pending++;",
    "  var id = setIntervalAsli(function(){ fn.apply(null, args); }, ms);",
    "  timers[id] = true;",
    "  return id;",
    "};",
    "window.clearInterval = function(id){",
    "  if (timers[id]){ delete timers[id]; pending--; jadwalIdle(); }",
    "  clearIntervalAsli(id);",
    "};",
    "if (window.fetch){",
    "  var fetchAsli = window.fetch.bind(window);",
    "  window.fetch = function(){",
    "    pending++;",
    "    var p = fetchAsli.apply(null, arguments);",
    "    p.then(function(){ pending--; jadwalIdle(); }, function(){ pending--; jadwalIdle(); });",
    "    return p;",
    "  };",
    "}",
    "window.__selesaiSinkron = function(){ sinkronSelesai = true; jadwalIdle(); };",
    "})();",
  ].join("\n");
}

export function buildJsSandboxDocument(
  token: string,
  code: string,
  testCode?: string
): { html: string; lineOffset: number } {
  const beforeCode = `<!doctype html><html><head><meta charset="utf-8"></head><body><script>${buildJsPrelude(token)}</script><script>`;
  const lineOffset = beforeCode.split("\n").length - 1;
  const safeCode = code.replace(/<\/script/gi, "<\\/script");
  const safeTest = testCode ? `\n;\n${testCode.replace(/<\/script/gi, "<\\/script")}` : "";
  const html = `${beforeCode}${safeCode}${safeTest}\n</script><script>window.__selesaiSinkron();</script></body></html>`;
  return { html, lineOffset };
}

export function buildWebSandboxDocument(
  token: string,
  language: "html" | "css",
  code: string,
  step: CourseStep
): string {
  const assertions = step.domAssertions ?? [];
  const safeAssertions = JSON.stringify(assertions).replace(/<\/script/gi, "<\\/script");
  const bodyContent = language === "html" ? code : step.starterHtml ?? "";
  const styleBlock =
    language === "css"
      ? `<style>body{margin:0;padding:16px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;background:#ffffff;}\n${code.replace(/<\/style/gi, "<\\/style")}</style>`
      : `<style>body{margin:0;padding:16px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;background:#ffffff;}</style>`;

  const inspectorScript = `
<script>
(function(){
  var TOKEN = ${JSON.stringify(token)};
  var ASSERTIONS = ${safeAssertions};
  function runChecks(){
    var results = ASSERTIONS.map(function(a){
      var ok = false;
      try {
        var nodes = document.querySelectorAll(a.selector);
        if (a.minCount !== undefined) {
          ok = nodes.length >= a.minCount;
        } else if (a.exists) {
          ok = nodes.length > 0;
        } else {
          ok = nodes.length > 0;
        }
        if (ok && a.textIncludes && nodes.length > 0) {
          ok = Array.prototype.some.call(nodes, function(n){
            return (n.textContent || '').toLowerCase().indexOf(a.textIncludes.toLowerCase()) !== -1;
          });
        }
        if (ok && a.attr && nodes.length > 0) {
          var attrSpec = a.attr;
          ok = Array.prototype.some.call(nodes, function(n){
            var val = n.getAttribute(attrSpec.name);
            if (val === null) return false;
            if (attrSpec.value !== undefined) return val === attrSpec.value;
            if (attrSpec.includes !== undefined) return val.indexOf(attrSpec.includes) !== -1;
            return val.trim().length > 0;
          });
        }
        if (ok && a.style && nodes.length > 0) {
          var stSpec = a.style;
          ok = Array.prototype.some.call(nodes, function(n){
            var computed = getComputedStyle(n).getPropertyValue(stSpec.prop).trim();
            if (computed === stSpec.expected) return true;
            if (stSpec.alt && stSpec.alt.indexOf(computed) !== -1) return true;
            return false;
          });
        }
      } catch (e) {
        ok = false;
      }
      return { ok: ok, message: a.description };
    });
    parent.postMessage({ token: TOKEN, tipe: 'dom-check', data: { results: results } }, '*');
  }
  window.addEventListener('DOMContentLoaded', function(){
    requestAnimationFrame(function(){ setTimeout(runChecks, 30); });
  });
})();
</script>`;

  // Prevent user HTML from running unexpected script tags in HTML/CSS courses while allowing our inspector
  const sanitizedBody = bodyContent.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

  return `<!doctype html><html lang="id"><head><meta charset="utf-8">${styleBlock}</head><body>${sanitizedBody}${inspectorScript}</body></html>`;
}

function commaVariant(line: string): string {
  let out = line;
  for (let i = 0; i < 3; i++) {
    out = out.replace(/(\d)\.(\d{3})(?!\d)/g, "$1,$2");
  }
  return out;
}

function normalizeRpSpace(line: string): string {
  return line.replace(/\bRp\s+(\d)/g, "Rp$1");
}

export function evaluateJsExercise(
  step: CourseStep,
  code: string,
  logs: ConsoleEntry[],
  unitPassed: boolean | null,
  hasError: boolean
): EvaluationResult {
  const checks: CheckItem[] = [
    {
      ok: !hasError,
      message: hasError
        ? "Kode masih menghasilkan error — periksa pesan merah di konsol"
        : "Kode berjalan tanpa error",
    },
  ];

  let expectedOutput: string | undefined;
  let actualOutput: string | undefined;

  if (step.output && step.output.length > 0) {
    const actualLines: string[] = [];
    for (const log of logs) {
      if (log.level !== "log") continue;
      for (const line of log.text.split("\n")) {
        actualLines.push(line.replace(/\s+$/, ""));
      }
    }
    while (actualLines.length > 0 && actualLines[actualLines.length - 1] === "") {
      actualLines.pop();
    }

    const expectedJoined = step.output.join("\n");
    const expectedAlt = step.output.map(commaVariant).join("\n");
    const actualJoined = actualLines.join("\n");
    const actualRpNorm = actualLines.map(normalizeRpSpace).join("\n");
    const expectedRpNorm = step.output.map(normalizeRpSpace).join("\n");
    const matches =
      actualJoined === expectedJoined ||
      actualJoined === expectedAlt ||
      actualRpNorm === expectedRpNorm;

    checks.push({
      ok: matches,
      message: matches
        ? "Output sesuai dengan yang diharapkan"
        : "Output belum sesuai dengan yang diharapkan",
    });

    if (!matches) {
      expectedOutput = expectedJoined;
      actualOutput = actualLines.length > 0 ? actualJoined : "(tidak ada output)";
    }
  }

  for (const rule of step.pola ?? []) {
    let ok = false;
    try {
      ok = new RegExp(rule.pola, rule.flags).test(code);
    } catch {
      ok = false;
    }
    checks.push({ ok, message: rule.pesan });
  }

  if (step.uji) {
    checks.push({
      ok: unitPassed === true,
      message:
        unitPassed === true
          ? "Lolos uji tambahan dengan data uji lain"
          : "Belum lolos uji tambahan — logika programmu diuji juga dengan kasus uji lain",
    });
  }

  return {
    passed: checks.every((c) => c.ok),
    checks,
    expectedOutput,
    actualOutput,
  };
}

export const evaluateCodeExercise = evaluateJsExercise;

export function evaluateWebExercise(
  step: CourseStep,
  code: string,
  domChecks: CheckItem[]
): EvaluationResult {
  const checks: CheckItem[] = [...domChecks];
  for (const rule of step.pola ?? []) {
    let ok = false;
    try {
      ok = new RegExp(rule.pola, "i").test(code);
    } catch {
      ok = false;
    }
    checks.push({ ok, message: rule.pesan });
  }
  return {
    passed: checks.length > 0 && checks.every((c) => c.ok),
    checks,
  };
}

export function evaluateTextExercise(step: CourseStep, code: string): EvaluationResult {
  const checks: CheckItem[] = (step.pola ?? []).map((rule) => {
    let ok = false;
    try {
      ok = new RegExp(rule.pola, rule.flags).test(code);
    } catch {
      ok = false;
    }
    return { ok, message: rule.pesan };
  });
  return {
    passed: checks.every((c) => c.ok),
    checks,
  };
}

export function parseSqliteJsonArrays(raw: string): Array<Array<Record<string, unknown>>> {
  const results: Array<Array<Record<string, unknown>>> = [];
  let i = 0;
  while (i < raw.length) {
    const start = raw.indexOf("[", i);
    if (start === -1) break;
    let depth = 0;
    let inString = false;
    let escaped = false;
    let end = -1;
    for (let j = start; j < raw.length; j++) {
      const ch = raw[j];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
      } else {
        if (ch === '"') {
          inString = true;
        } else if (ch === "[") {
          depth += 1;
        } else if (ch === "]") {
          depth -= 1;
          if (depth === 0) {
            end = j;
            break;
          }
        }
      }
    }
    if (end === -1) break;
    const slice = raw.slice(start, end + 1);
    try {
      const parsed = JSON.parse(slice);
      if (Array.isArray(parsed)) {
        results.push(parsed as Array<Record<string, unknown>>);
      }
    } catch {
      // ignore non-JSON bracket snippet
    }
    i = end + 1;
  }
  return results;
}

export function formatSqlResultTable(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return "(0 baris hasil)";
  const cols = Object.keys(rows[0]);
  const widths = cols.map((col) => {
    let maxW = col.length;
    for (const r of rows) {
      const val = r[col] === null || r[col] === undefined ? "NULL" : String(r[col]);
      if (val.length > maxW) maxW = val.length;
    }
    return Math.min(maxW, 40);
  });
  const pad = (s: string, w: number) =>
    s.length > w ? `${s.slice(0, Math.max(1, w - 1))}…` : s.padEnd(w, " ");
  const header = cols.map((c, idx) => pad(c, widths[idx])).join(" | ");
  const sep = widths.map((w) => "-".repeat(w)).join("-+-");
  const body = rows.map((r) =>
    cols
      .map((c, idx) => {
        const val = r[c] === null || r[c] === undefined ? "NULL" : String(r[c]);
        return pad(val, widths[idx]);
      })
      .join(" | ")
  );
  return [header, sep, ...body].join("\n");
}

function normalizeSqlCell(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") {
    return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(4)));
  }
  if (typeof v === "string") {
    const trimmed = v.trim();
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      const num = Number(trimmed);
      if (Number.isFinite(num)) {
        return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(4)));
      }
    }
    return trimmed;
  }
  return String(v);
}

export function evaluateSqlExercise(
  step: CourseStep,
  code: string,
  actualResultRows: Array<Record<string, unknown>>,
  hasError: boolean
): EvaluationResult {
  const checks: CheckItem[] = [
    {
      ok: !hasError,
      message: hasError
        ? "Kueri SQL masih menghasilkan error — periksa pesan merah di konsol"
        : "Kueri SQL berjalan tanpa error",
    },
  ];

  let expectedOutput: string | undefined;
  let actualOutput: string | undefined;

  const spec = step.sqlExpected;
  if (spec && !hasError) {
    const expectedRowCount = spec.rows.length;
    const expectedColCount = spec.columns?.length ?? spec.rows[0]?.length ?? 0;

    const actualCols =
      actualResultRows.length > 0 ? Object.keys(actualResultRows[0]) : [];
    const actualColCount = actualCols.length;

    const rowCountOk = actualResultRows.length === expectedRowCount;
    checks.push({
      ok: rowCountOk,
      message: rowCountOk
        ? `Jumlah baris hasil sesuai (${expectedRowCount} baris)`
        : `Jumlah baris hasil kueri tidak sesuai (diharapkan ${expectedRowCount} baris, didapat ${actualResultRows.length} baris)`,
    });

    const colCountOk =
      expectedRowCount === 0
        ? actualResultRows.length === 0
        : actualResultRows.length > 0 && actualColCount === expectedColCount;

    if (expectedRowCount > 0 && actualResultRows.length > 0) {
      checks.push({
        ok: colCountOk,
        message: colCountOk
          ? `Jumlah kolom hasil sesuai (${expectedColCount} kolom)`
          : `Jumlah kolom hasil tidak sesuai (diharapkan ${expectedColCount} kolom, didapat ${actualColCount} kolom)`,
      });
    }

    if (spec.requireColumnNames && spec.columns && actualResultRows.length > 0) {
      const expCols = spec.columns.map((c) => c.toLowerCase());
      const actCols = actualCols.map((c) => c.toLowerCase());
      const namesOk =
        expCols.length === actCols.length &&
        expCols.every((c, idx) => actCols[idx] === c);
      checks.push({
        ok: namesOk,
        message: namesOk
          ? `Nama/alias kolom sesuai (${spec.columns.join(", ")})`
          : `Nama/alias kolom belum sesuai (diharapkan ${spec.columns.join(", ")}, didapat ${actualCols.join(", ")})`,
      });
    }

    if (rowCountOk && colCountOk && expectedRowCount > 0) {
      const normActualRows = actualResultRows.map((row) =>
        actualCols.map((c) => normalizeSqlCell(row[c]))
      );
      const normExpectedRows = spec.rows.map((row) =>
        row.map((c) => normalizeSqlCell(c))
      );

      const serialize = (r: string[]) => JSON.stringify(r);
      const actSerialized = normActualRows.map(serialize);
      const expSerialized = normExpectedRows.map(serialize);

      const sortedAct = [...actSerialized].sort();
      const sortedExp = [...expSerialized].sort();
      const multisetMatch =
        sortedAct.length === sortedExp.length &&
        sortedAct.every((v, idx) => v === sortedExp[idx]);

      if (spec.orderSensitive) {
        const exactOrderMatch = actSerialized.every(
          (v, idx) => v === expSerialized[idx]
        );
        checks.push({
          ok: exactOrderMatch,
          message: exactOrderMatch
            ? "Data baris dan urutan hasil sesuai ORDER BY"
            : multisetMatch
            ? "Data baris sudah cocok, tetapi urutannya belum sesuai ORDER BY yang diminta"
            : "Isi baris data hasil kueri belum sesuai dengan yang diharapkan",
        });
      } else {
        checks.push({
          ok: multisetMatch,
          message: multisetMatch
            ? "Isi baris data hasil kueri sesuai"
            : "Isi baris data hasil kueri belum sesuai dengan yang diharapkan",
        });
      }

      const finalDataOk = spec.orderSensitive
        ? actSerialized.every((v, idx) => v === expSerialized[idx])
        : multisetMatch;
      if (!finalDataOk) {
        const headerCols = spec.columns ?? actualCols;
        expectedOutput = spec.rows
          .map((r) => r.map((v) => (v === null ? "NULL" : String(v))).join(" | "))
          .join("\n");
        if (headerCols.length > 0 && expectedOutput) {
          expectedOutput = `${headerCols.join(" | ")}\n${expectedOutput}`;
        }
        actualOutput = formatSqlResultTable(actualResultRows);
      }
    } else if (!rowCountOk || !colCountOk) {
      const headerCols = spec.columns ?? [];
      expectedOutput = spec.rows
        .map((r) => r.map((v) => (v === null ? "NULL" : String(v))).join(" | "))
        .join("\n");
      if (headerCols.length > 0 && expectedOutput) {
        expectedOutput = `${headerCols.join(" | ")}\n${expectedOutput}`;
      }
      actualOutput = formatSqlResultTable(actualResultRows);
    }
  }

  for (const rule of step.pola ?? []) {
    let ok = false;
    try {
      ok = new RegExp(rule.pola, rule.flags).test(code);
    } catch {
      ok = false;
    }
    checks.push({ ok, message: rule.pesan });
  }

  return {
    passed: checks.every((c) => c.ok),
    checks,
    expectedOutput,
    actualOutput,
  };
}

export function wrapJavaForPiston(code: string): string {
  if (!/\bclass\s+Main\b/.test(code)) return code;
  const lines = code.split(/\r?\n/);
  let insertIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("package ") || trimmed.startsWith("import ")) {
      insertIdx = i + 1;
      continue;
    }
    if (
      /^(public\s+|abstract\s+|final\s+)?(class|interface|enum)\b/.test(trimmed) ||
      trimmed.startsWith("@")
    ) {
      break;
    }
  }
  const wrapper =
    "class _YtRunner { public static void main(String[] args) throws Exception { Main.main(args); } }";
  lines.splice(insertIdx, 0, wrapper);
  return lines.join("\n");
}

export function getRunnerLabel(language: LanguageId): string {
  switch (language) {
    case "javascript":
      return "Piston Server Sandbox (Node.js)";
    case "python":
      return "Piston Server Sandbox (Python)";
    case "sql":
      return "Piston Server Sandbox (SQLite 3.36 · Reset Otomatis)";
    case "java":
      return "Piston Server Sandbox (Java 15)";
    case "html":
      return "HTML5 DOM & Pratinjau Langsung";
    case "css":
      return "CSS3 Computed-Style & Pratinjau";
    default:
      return "Code Runner";
  }
}

export type { DomAssertion };

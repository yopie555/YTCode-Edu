export interface PistonRuntime {
  language: string;
  version: string;
  aliases: string[];
  runtime?: string;
}

export interface PistonPackage {
  language: string;
  language_version: string;
  installed: boolean;
}

export interface PistonExecuteResponse {
  language: string;
  version: string;
  run: {
    stdout: string;
    stderr: string;
    code: number | null;
    signal: string | null;
    output: string;
  };
  compile?: {
    stdout: string;
    stderr: string;
    code: number | null;
    output: string;
  };
}

export function getPistonBaseUrl(): string {
  return (process.env.PISTON_API_URL || "http://ytcode-piston:2000").replace(/\/+$/, "");
}

async function pistonFetch(path: string, init?: RequestInit, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${getPistonBaseUrl()}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function getPistonRuntimes(): Promise<PistonRuntime[]> {
  const res = await pistonFetch("/api/v2/runtimes", undefined, 5000);
  if (!res.ok) {
    throw new Error(`Piston runtimes error: HTTP ${res.status}`);
  }
  return (await res.json()) as PistonRuntime[];
}

export async function getPistonPackages(): Promise<PistonPackage[]> {
  const res = await pistonFetch("/api/v2/packages", undefined, 8000);
  if (!res.ok) {
    throw new Error(`Piston packages error: HTTP ${res.status}`);
  }
  return (await res.json()) as PistonPackage[];
}

export async function installPistonPackage(language: string, version: string): Promise<void> {
  const res = await pistonFetch(
    "/api/v2/packages",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, version }),
    },
    120000
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gagal memasang paket Piston ${language}@${version}: ${res.status} ${text}`);
  }
}

let nodeInstallPromise: Promise<{ language: string; version: string }> | null = null;
let pythonInstallPromise: Promise<{ language: string; version: string }> | null = null;
let sqliteInstallPromise: Promise<{ language: string; version: string }> | null = null;
let javaInstallPromise: Promise<{ language: string; version: string }> | null = null;

/**
 * Ensures a JavaScript (Node.js) runtime is installed on the Piston instance.
 */
export async function ensureJsRuntime(): Promise<{ language: string; version: string }> {
  const runtimes = await getPistonRuntimes();
  const existing = runtimes.find(
    (r) =>
      r.language === "javascript" ||
      r.language === "node" ||
      r.aliases.includes("js") ||
      r.aliases.includes("node-javascript")
  );
  if (existing) {
    return { language: existing.language, version: existing.version };
  }

  if (!nodeInstallPromise) {
    nodeInstallPromise = (async () => {
      try {
        const pkgs = await getPistonPackages();
        const nodePkg = pkgs.find((p) => p.language === "node") || pkgs.find((p) => p.language === "javascript");
        if (!nodePkg) {
          throw new Error("Paket runtime Node/JavaScript tidak tersedia di indeks Piston.");
        }
        await installPistonPackage(nodePkg.language, nodePkg.language_version);
        const updated = await getPistonRuntimes();
        const installed = updated.find(
          (r) =>
            r.language === "javascript" ||
            r.language === "node" ||
            r.aliases.includes("js")
        );
        if (!installed) {
          throw new Error("Runtime JavaScript belum muncul setelah instalasi paket Piston.");
        }
        return { language: installed.language, version: installed.version };
      } finally {
        nodeInstallPromise = null;
      }
    })();
  }

  return nodeInstallPromise;
}

/**
 * Ensures a Python 3 runtime is installed on the Piston instance.
 */
export async function ensurePythonRuntime(): Promise<{ language: string; version: string }> {
  const runtimes = await getPistonRuntimes();
  const existing = runtimes.find(
    (r) =>
      r.language === "python" ||
      r.language === "python3" ||
      r.aliases.includes("py") ||
      r.aliases.includes("py3")
  );
  if (existing) {
    return { language: existing.language, version: existing.version };
  }

  if (!pythonInstallPromise) {
    pythonInstallPromise = (async () => {
      try {
        const pkgs = await getPistonPackages();
        const py3Pkgs = pkgs.filter((p) => p.language === "python" && p.language_version.startsWith("3."));
        const target =
          py3Pkgs.find((p) => p.language_version.startsWith("3.12")) ??
          py3Pkgs[py3Pkgs.length - 1] ??
          pkgs.find((p) => p.language === "python");
        if (!target) {
          throw new Error("Paket runtime Python tidak tersedia di indeks Piston.");
        }
        await installPistonPackage(target.language, target.language_version);
        const updated = await getPistonRuntimes();
        const installed = updated.find(
          (r) => r.language === "python" || r.language === "python3" || r.aliases.includes("py")
        );
        if (!installed) {
          throw new Error("Runtime Python belum muncul setelah instalasi paket Piston.");
        }
        return { language: installed.language, version: installed.version };
      } finally {
        pythonInstallPromise = null;
      }
    })();
  }

  return pythonInstallPromise;
}

/**
 * Ensures an SQLite 3 runtime is installed on the Piston instance.
 */
export async function ensureSqliteRuntime(): Promise<{ language: string; version: string }> {
  const runtimes = await getPistonRuntimes();
  const existing = runtimes.find(
    (r) =>
      r.language === "sqlite3" ||
      r.language === "sqlite" ||
      r.aliases.includes("sqlite") ||
      r.aliases.includes("sql")
  );
  if (existing) {
    return { language: existing.language, version: existing.version };
  }

  if (!sqliteInstallPromise) {
    sqliteInstallPromise = (async () => {
      try {
        const pkgs = await getPistonPackages();
        const target =
          pkgs.find((p) => p.language === "sqlite3") ??
          pkgs.find((p) => p.language === "sqlite");
        if (!target) {
          throw new Error("Paket runtime sqlite3 tidak tersedia di indeks Piston.");
        }
        await installPistonPackage(target.language, target.language_version);
        const updated = await getPistonRuntimes();
        const installed = updated.find(
          (r) =>
            r.language === "sqlite3" ||
            r.language === "sqlite" ||
            r.aliases.includes("sql")
        );
        if (!installed) {
          throw new Error("Runtime sqlite3 belum muncul setelah instalasi paket Piston.");
        }
        return { language: installed.language, version: installed.version };
      } finally {
        sqliteInstallPromise = null;
      }
    })();
  }

  return sqliteInstallPromise;
}

/**
 * Ensures a Java 15 runtime is installed on the Piston instance.
 */
export async function ensureJavaRuntime(): Promise<{ language: string; version: string }> {
  const runtimes = await getPistonRuntimes();
  const existing = runtimes.find((r) => r.language === "java");
  if (existing) {
    return { language: existing.language, version: existing.version };
  }

  if (!javaInstallPromise) {
    javaInstallPromise = (async () => {
      try {
        const pkgs = await getPistonPackages();
        const target =
          pkgs.find((p) => p.language === "java" && p.language_version.startsWith("15")) ??
          pkgs.find((p) => p.language === "java");
        if (!target) {
          throw new Error("Paket runtime Java tidak tersedia di indeks Piston.");
        }
        await installPistonPackage(target.language, target.language_version);
        const updated = await getPistonRuntimes();
        const installed = updated.find((r) => r.language === "java");
        if (!installed) {
          throw new Error("Runtime Java belum muncul setelah instalasi paket Piston.");
        }
        return { language: installed.language, version: installed.version };
      } finally {
        javaInstallPromise = null;
      }
    })();
  }

  return javaInstallPromise;
}

export async function executeOnPiston(params: {
  language: string;
  version: string;
  filename: string;
  content: string;
  stdin?: string;
  extraFiles?: Array<{ name: string; content: string }>;
  runTimeoutMs?: number;
}): Promise<PistonExecuteResponse> {
  const res = await pistonFetch(
    "/api/v2/execute",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: params.language,
        version: params.version,
        files: [
          { name: params.filename, content: params.content },
          ...(params.extraFiles ?? []),
        ],
        ...(params.stdin !== undefined ? { stdin: params.stdin } : {}),
        run_timeout: params.runTimeoutMs ?? 5000,
        compile_timeout: 10000,
      }),
    },
    15000
  );

  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new Error(`Piston execute gagal (${res.status}): ${msg}`);
  }

  return (await res.json()) as PistonExecuteResponse;
}

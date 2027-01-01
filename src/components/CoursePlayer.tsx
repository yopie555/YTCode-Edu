"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Eye,
  Info,
  Lightbulb,
  List,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { CodeEditor } from "./CodeEditor";
import { ExamPanel } from "./ExamModal";
import {
  ANSWER_UNLOCK_MIN_ATTEMPTS,
  calculateCourseProgress,
  computeReadinessSummary,
  flattenCourseSteps,
  getStepXp,
  isExamUnlocked,
  isLessonUnlocked,
} from "@/lib/course-utils";
import {
  buildWebSandboxDocument,
  evaluateTextExercise,
  evaluateWebExercise,
  getRunnerLabel,
  type CheckItem,
  type ConsoleEntry,
  type EvaluationResult,
} from "@/lib/runners";
import type {
  CourseDefinition,
  CourseStep,
  StepProgressRecord,
  UserPublic,
} from "@/types/course";

interface CoursePlayerProps {
  user: UserPublic;
  course: CourseDefinition;
  initialRecords: StepProgressRecord[];
  initialDrafts: Record<string, string>;
  initialTotalXp: number;
  initialExamPassed: boolean;
}

export function CoursePlayer({
  user,
  course,
  initialRecords,
  initialDrafts,
  initialTotalXp,
  initialExamPassed,
}: CoursePlayerProps) {
  const router = useRouter();
  const isLecturer = user.role === "lecturer" || user.role === "superadmin";
  const allFlat = useMemo(() => flattenCourseSteps(course), [course]);

  const [view, setView] = useState<"overview" | "lesson">("overview");
  const [lessonIdx, setLessonIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [mobilePane, setMobilePane] = useState<"editor" | "output">("editor");

  const [records, setRecords] = useState<StepProgressRecord[]>(initialRecords);
  const [examPassed, setExamPassed] = useState(initialExamPassed);
  const [globalTotalXp, setGlobalTotalXp] = useState(initialTotalXp);

  useEffect(() => {
    setRecords(initialRecords);
  }, [initialRecords]);

  useEffect(() => {
    setExamPassed(initialExamPassed);
  }, [initialExamPassed]);

  useEffect(() => {
    setGlobalTotalXp(initialTotalXp);
  }, [initialTotalXp]);

  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    const prefix = `${course.id}:`;
    for (const [key, val] of Object.entries(initialDrafts)) {
      if (key.startsWith(prefix)) {
        map[key.slice(prefix.length)] = val;
      }
    }
    return map;
  });

  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [pasteWarning, setPasteWarning] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [quizPick, setQuizPick] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; html: string } | null>(null);

  const [running, setRunning] = useState(false);
  const [runtimeLabel, setRuntimeLabel] = useState<string>("");
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [previewSrcDoc, setPreviewSrcDoc] = useState<string>("");

  const runnerContainerRef = useRef<HTMLDivElement | null>(null);
  const draftSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pasteWarnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runCounterRef = useRef(0);

  const currentLesson = course.lessons[lessonIdx];
  const currentStep: CourseStep = currentLesson.langkah[stepIdx];

  const doneMap = useMemo(() => {
    const m: Record<string, boolean> = {};
    for (const r of records) {
      if (r.courseId === course.id && r.status === "done") m[r.stepId] = true;
    }
    return m;
  }, [records, course.id]);

  const skippedMap = useMemo(() => {
    const m: Record<string, boolean> = {};
    for (const r of records) {
      if (r.courseId === course.id && r.status === "skipped") m[r.stepId] = true;
    }
    return m;
  }, [records, course.id]);

  const attemptsMap = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of records) {
      if (r.courseId === course.id) m[r.stepId] = r.attempts;
    }
    return m;
  }, [records, course.id]);

  const viewedAnswerMap = useMemo(() => {
    const m: Record<string, boolean> = {};
    for (const r of records) {
      if (r.courseId === course.id && r.viewedAnswer) m[r.stepId] = true;
    }
    return m;
  }, [records, course.id]);

  const doneSet = useMemo(() => {
    const s = new Set<string>();
    for (const [id, val] of Object.entries(doneMap)) {
      if (val) s.add(id);
    }
    return s;
  }, [doneMap]);

  const unifiedProgress = useMemo(
    () => calculateCourseProgress(course, records, examPassed),
    [course, records, examPassed]
  );

  const readinessSummary = useMemo(
    () => computeReadinessSummary(course.readiness, doneSet),
    [course.readiness, doneSet]
  );

  const stepById = useMemo(() => {
    const m = new Map<string, (typeof allFlat)[number]>();
    for (const item of allFlat) m.set(item.step.id, item);
    return m;
  }, [allFlat]);

  const globalIndex = useMemo(() => {
    return allFlat.findIndex(
      (item) => item.lessonIndex === lessonIdx && item.stepIndex === stepIdx
    );
  }, [allFlat, lessonIdx, stepIdx]);

  const nextIncomplete = useMemo(() => {
    return (
      allFlat.find(
        (item) =>
          !doneMap[item.step.id] &&
          (isLecturer || isLessonUnlocked(course, item.lessonIndex, doneSet))
      ) ?? null
    );
  }, [allFlat, doneMap, isLecturer, course, doneSet]);

  const emitXpUpdate = useCallback(
    (totalXp: number) => {
      setGlobalTotalXp(totalXp);
      window.dispatchEvent(new CustomEvent("ytcode:xp-update", { detail: { totalXp } }));
      try {
        sessionStorage.setItem("ytcode:progress-dirty", "1");
      } catch {
        // ignore storage restrictions
      }
      router.refresh();
    },
    [router]
  );

  function getInitialCode(step: CourseStep): string {
    if (step.jenis === "materi") return step.kode ?? "";
    return step.kodeAwal ?? "";
  }

  const currentCode =
    drafts[currentStep.id] !== undefined
      ? drafts[currentStep.id]
      : getInitialCode(currentStep);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const resetStepTransientUi = useCallback(() => {
    setShowHint(false);
    setShowAnswer(false);
    setQuizPick(null);
    setQuizFeedback(null);
    setConsoleLogs([]);
    setEvalResult(null);
    setPasteWarning(null);
    setMobilePane("editor");
  }, []);

  function openStep(li: number, si: number) {
    if (!isLecturer && !isLessonUnlocked(course, li, doneSet)) {
      showToast("Selesaikan pelajaran sebelumnya untuk membuka pelajaran ini.");
      return;
    }
    setLessonIdx(li);
    setStepIdx(si);
    setView("lesson");
    resetStepTransientUi();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    if (view !== "lesson") return;
    if (
      (course.language === "html" || course.language === "css") &&
      (currentStep.jenis === "materi" || currentStep.jenis === "latihan")
    ) {
      const token = `preview-${currentStep.id}`;
      setPreviewSrcDoc(buildWebSandboxDocument(token, course.language, currentCode, currentStep));
    } else {
      setPreviewSrcDoc("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, currentStep.id, course.language]);

  function upsertLocalRecord(
    stepId: string,
    patch: Partial<StepProgressRecord>
  ) {
    setRecords((prev) => {
      const idx = prev.findIndex((r) => r.courseId === course.id && r.stepId === stepId);
      const now = new Date().toISOString();
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], ...patch, updatedAt: now };
        return next;
      }
      return [
        ...prev,
        {
          courseId: course.id,
          stepId,
          status: "in_progress",
          xpEarned: 0,
          attempts: 0,
          pasteBlockedCount: 0,
          viewedAnswer: false,
          hintUsed: false,
          suspiciousBursts: 0,
          updatedAt: now,
          ...patch,
        },
      ];
    });
  }

  async function persistStepComplete(step: CourseStep, code?: string) {
    const alreadyDone = !!doneMap[step.id];
    const usedAnswer = !!viewedAnswerMap[step.id];
    const expectedXp = getStepXp(step, usedAnswer);
    const prevTotalXp = globalTotalXp;

    if (!alreadyDone) {
      upsertLocalRecord(step.id, {
        status: "done",
        xpEarned: expectedXp,
        attempts: (attemptsMap[step.id] ?? 0) + 1,
      });
    }
    if (isLecturer) {
      if (!alreadyDone) {
        showToast(
          expectedXp > 0
            ? `+${expectedXp} XP — langkah selesai!`
            : "Materi ditandai selesai!"
        );
      }
      return;
    }

    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          courseId: course.id,
          stepId: step.id,
          code,
          viewedAnswer: usedAnswer,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          progress?: { records: StepProgressRecord[]; totalXp: number };
        };
        if (data.progress) {
          setRecords(data.progress.records);
          emitXpUpdate(data.progress.totalXp);
          const xpGain = Math.max(0, data.progress.totalXp - prevTotalXp);
          if (!alreadyDone && xpGain > 0) {
            showToast(`+${xpGain} XP — langkah selesai!`);
          } else if (!alreadyDone && expectedXp === 0) {
            showToast("Materi ditandai selesai!");
          } else if (alreadyDone && expectedXp > 0) {
            showToast("Jawaban benar! (Progres sudah tercatat sebelumnya)");
          }
        }
      }
    } catch {
      // ignore network error
    }
  }

  async function persistSkip(step: CourseStep) {
    if (!doneMap[step.id]) {
      upsertLocalRecord(step.id, { status: "skipped", xpEarned: 0 });
    }
    if (isLecturer) return;
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "skip",
          courseId: course.id,
          stepId: step.id,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          progress?: { records: StepProgressRecord[]; totalXp: number };
        };
        if (data.progress) {
          setRecords(data.progress.records);
          try {
            sessionStorage.setItem("ytcode:progress-dirty", "1");
          } catch {
            // ignore
          }
          router.refresh();
        }
      }
    } catch {
      // ignore
    }
  }

  function recordFailedAttempt(stepId: string) {
    const nextAttempts = (attemptsMap[stepId] ?? 0) + 1;
    upsertLocalRecord(stepId, { attempts: nextAttempts });
    if (isLecturer) return;
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "telemetry",
        courseId: course.id,
        stepId,
        incrementAttempt: true,
      }),
    }).catch(() => undefined);
  }

  function handleCodeChange(nextCode: string) {
    const sid = currentStep.id;
    setDrafts((prev) => ({ ...prev, [sid]: nextCode }));
    if (isLecturer) return;
    if (draftSaveTimerRef.current) clearTimeout(draftSaveTimerRef.current);
    draftSaveTimerRef.current = setTimeout(() => {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "draft",
          courseId: course.id,
          stepId: sid,
          code: nextCode,
        }),
      }).catch(() => undefined);
    }, 700);
  }

  function handlePasteBlocked(reason: string) {
    setPasteWarning(reason);
    if (pasteWarnTimerRef.current) clearTimeout(pasteWarnTimerRef.current);
    pasteWarnTimerRef.current = setTimeout(() => setPasteWarning(null), 4000);
    if (isLecturer) return;
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "telemetry",
        courseId: course.id,
        stepId: currentStep.id,
        pasteBlockedDelta: 1,
      }),
    }).catch(() => undefined);
  }

  function handleSuspiciousBurst() {
    if (isLecturer) return;
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "telemetry",
        courseId: course.id,
        stepId: currentStep.id,
        suspiciousBurstsDelta: 1,
      }),
    }).catch(() => undefined);
  }

  function handleToggleHint() {
    const next = !showHint;
    setShowHint(next);
    if (next && !isLecturer) {
      upsertLocalRecord(currentStep.id, { hintUsed: true });
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "telemetry",
          courseId: course.id,
          stepId: currentStep.id,
          hintUsed: true,
        }),
      }).catch(() => undefined);
    }
  }

  const currentAttempts = attemptsMap[currentStep.id] ?? 0;
  const answerUnlocked =
    isLecturer ||
    !!doneMap[currentStep.id] ||
    !!viewedAnswerMap[currentStep.id] ||
    currentAttempts >= ANSWER_UNLOCK_MIN_ATTEMPTS;

  function handleToggleAnswer() {
    if (!answerUnlocked) {
      showToast(
        `Lihat Jawaban terbuka setelah ${ANSWER_UNLOCK_MIN_ATTEMPTS}x percobaan gagal (${currentAttempts}/${ANSWER_UNLOCK_MIN_ATTEMPTS}).`
      );
      return;
    }
    const next = !showAnswer;
    setShowAnswer(next);
    if (next && !viewedAnswerMap[currentStep.id]) {
      upsertLocalRecord(currentStep.id, { viewedAnswer: true });
      if (!isLecturer) {
        fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "telemetry",
            courseId: course.id,
            stepId: currentStep.id,
            viewedAnswer: true,
          }),
        }).catch(() => undefined);
      }
    }
  }

  function handleResetCode() {
    const initial = getInitialCode(currentStep);
    setDrafts((prev) => ({ ...prev, [currentStep.id]: initial }));
    setConsoleLogs([]);
    setEvalResult(null);
    if (course.language === "html" || course.language === "css") {
      setPreviewSrcDoc(
        buildWebSandboxDocument(
          `reset-${currentStep.id}`,
          course.language,
          initial,
          currentStep
        )
      );
    }
  }

  function runCode(shouldCheck: boolean) {
    const step = currentStep;
    const code = currentCode;

    if (step.jenis === "latihan-teks") {
      if (shouldCheck) {
        const res = evaluateTextExercise(step, code);
        setEvalResult(res);
        setConsoleLogs([
          {
            level: "info",
            text: res.passed
              ? "Tulisan kode modulmu sudah benar."
              : "Ada bagian yang belum sesuai — periksa daftar pengecekan.",
          },
        ]);
        if (res.passed) {
          void persistStepComplete(step, code);
        } else {
          recordFailedAttempt(step.id);
        }
      }
      return;
    }

    if (course.language === "html" || course.language === "css") {
      if (running) return;
      const token = `web-${++runCounterRef.current}-${Date.now()}`;
      const doc = buildWebSandboxDocument(token, course.language, code, step);
      setPreviewSrcDoc(doc);
      setMobilePane("output");
      if (!shouldCheck) return;

      setRunning(true);
      let settled = false;

      const finish = (domChecks: CheckItem[]) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        window.removeEventListener("message", onMessage);
        setRunning(false);
        const result = evaluateWebExercise(step, code, domChecks);
        setEvalResult(result);
        if (result.passed) {
          void persistStepComplete(step, code);
        } else {
          recordFailedAttempt(step.id);
        }
      };

      const onMessage = (ev: MessageEvent) => {
        const payload = ev.data as {
          token?: string;
          tipe?: string;
          data?: { results?: CheckItem[] };
        };
        if (!payload || payload.token !== token) return;
        if (payload.tipe === "dom-check") {
          finish(payload.data?.results ?? []);
        }
      };

      window.addEventListener("message", onMessage);
      const timeout = setTimeout(() => {
        finish([{ ok: false, message: "Pratinjau membutuhkan waktu terlalu lama." }]);
      }, 4000);
      return;
    }

    // Server-side Piston Runner (JavaScript, Python, SQL, Java)
    if (running) return;
    const wasDone = Boolean(doneMap[step.id]);
    const prevTotalXp = globalTotalXp;
    setRunning(true);
    setConsoleLogs([]);
    setEvalResult(null);
    setMobilePane("output");

    void (async () => {
      try {
        const res = await fetch("/api/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId: course.id,
            stepId: step.id,
            code,
            check: shouldCheck,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          runtime?: string;
          logs?: ConsoleEntry[];
          evaluation?: EvaluationResult | null;
          progress?: { records: StepProgressRecord[]; totalXp: number } | null;
        };

        if (!res.ok) {
          setConsoleLogs([
            {
              level: "error",
              text: data.error ?? "Gagal mengeksekusi kode pada server Piston.",
            },
          ]);
          return;
        }

        if (data.runtime) setRuntimeLabel(data.runtime);
        setConsoleLogs(data.logs ?? []);

        if (shouldCheck && data.evaluation) {
          setEvalResult(data.evaluation);
          if (data.progress) {
            setRecords(data.progress.records);
            emitXpUpdate(data.progress.totalXp);
          }
          if (data.evaluation.passed && !isLecturer) {
            const xpGain = data.progress
              ? Math.max(0, data.progress.totalXp - prevTotalXp)
              : wasDone
              ? 0
              : getStepXp(step, !!viewedAnswerMap[step.id]);
            const baseXp = getStepXp(step, !!viewedAnswerMap[step.id]);
            if (!wasDone && xpGain > 0) {
              showToast(`+${xpGain} XP — langkah selesai!`);
            } else if (!wasDone && baseXp === 0) {
              showToast("Materi ditandai selesai!");
            } else if (wasDone && baseXp > 0) {
              showToast("Jawaban benar! (Progres sudah tercatat sebelumnya)");
            }
          }
        }
      } catch {
        setConsoleLogs([
          { level: "error", text: "Gagal menghubungi server eksekusi kode. Coba lagi." },
        ]);
      } finally {
        setRunning(false);
      }
    })();
  }

  function handleCheckQuiz() {
    if (quizPick === null) {
      setQuizFeedback({
        ok: false,
        html: "Pilih dulu salah satu jawaban di atas, lalu tekan Periksa Jawaban.",
      });
      return;
    }
    if (quizPick === currentStep.jawabanBenar) {
      setQuizFeedback({
        ok: true,
        html: currentStep.penjelasan ?? "Jawabanmu benar!",
      });
      void persistStepComplete(currentStep);
    } else {
      recordFailedAttempt(currentStep.id);
      setQuizFeedback({
        ok: false,
        html: "Belum tepat. Cermati kembali pertanyaannya dan coba pilihan lain.",
      });
    }
  }

  function canAdvance(step: CourseStep): boolean {
    if (isLecturer) return true;
    if (step.jenis === "materi" || step.jenis === "materi-teks") return true;
    return !!doneMap[step.id] || !!skippedMap[step.id];
  }

  function handleNext() {
    if (
      !isLecturer &&
      (currentStep.jenis === "materi" || currentStep.jenis === "materi-teks")
    ) {
      void persistStepComplete(currentStep);
    }
    if (globalIndex >= allFlat.length - 1) {
      setView("overview");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const nextItem = allFlat[globalIndex + 1];
    // Allow advancing within current lesson or next unlocked lesson
    if (
      nextItem.lessonIndex !== lessonIdx &&
      !isLecturer &&
      !isLessonUnlocked(course, nextItem.lessonIndex, new Set([...doneSet, currentStep.id]))
    ) {
      showToast("Selesaikan semua latihan pelajaran ini (bukan dilewati) untuk membuka pelajaran berikutnya.");
      setView("overview");
      return;
    }
    setLessonIdx(nextItem.lessonIndex);
    setStepIdx(nextItem.stepIndex);
    setView("lesson");
    resetStepTransientUi();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePrev() {
    if (globalIndex <= 0) return;
    const prevItem = allFlat[globalIndex - 1];
    openStep(prevItem.lessonIndex, prevItem.stepIndex);
  }

  async function handleSkip() {
    await persistSkip(currentStep);
    if (globalIndex >= allFlat.length - 1) {
      setView("overview");
      return;
    }
    const nextItem = allFlat[globalIndex + 1];
    if (nextItem.lessonIndex !== lessonIdx) {
      showToast("Langkah dilewati. Kamu perlu menyelesaikannya nanti untuk membuka pelajaran berikutnya.");
      setView("overview");
      return;
    }
    setLessonIdx(nextItem.lessonIndex);
    setStepIdx(nextItem.stepIndex);
    resetStepTransientUi();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const ringRadius = 45;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - unifiedProgress.percent / 100);
  const examUnlocked = isExamUnlocked(course, doneSet);

  return (
    <div className="flex-1 flex flex-col">
      <div ref={runnerContainerRef} aria-hidden="true" />

      {/* Sub-header */}
      <div className="bg-[var(--surface)] border-b border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-3">
          {view === "lesson" ? (
            <button
              type="button"
              onClick={() => setView("overview")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line)] text-sm font-bold hover:border-[var(--accent)] cursor-pointer"
            >
              <List className="w-4 h-4" aria-hidden="true" />
              Jalur Belajar
            </button>
          ) : (
            <Link
              href={isLecturer ? "/dosen" : "/"}
              onClick={() => router.refresh()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line)] text-sm font-bold hover:border-[var(--accent)]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {isLecturer ? "Dashboard Dosen" : "Semua Kursus"}
            </Link>
          )}

          <div className="flex items-center gap-2">
            <span
              className="px-2 py-0.5 rounded-md text-xs font-mono font-extrabold text-white"
              style={{ backgroundColor: course.accentColor }}
            >
              {course.badgeText}
            </span>
            <span className="font-extrabold text-sm sm:text-base">{course.title}</span>
          </div>

          <div className="flex-1" />

          {isLecturer ? (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
              Mode Pratinjau Dosen (progres tidak dicatat)
            </span>
          ) : (
            <span className="text-xs font-bold text-[var(--muted)]">
              {unifiedProgress.doneCount}/{unifiedProgress.totalSteps} langkah ·{" "}
              {unifiedProgress.xp}/{unifiedProgress.maxXp} XP (Total Akun: {globalTotalXp} XP)
            </span>
          )}
        </div>
      </div>

      {view === "overview" ? (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
          {/* Hero */}
          <section className="rounded-3xl bg-gradient-to-br from-[var(--navy)] to-[var(--navy-2)] text-[#eef1ff] p-6 sm:p-9 shadow-lg">
            <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] items-center">
              <div>
                <span className="inline-block bg-[#f7df1e] text-[#2b2604] text-xs font-extrabold tracking-wider uppercase px-3 py-1 rounded-full">
                  {course.levelLabel} · {course.estimatedMeetings}
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-3">
                  {course.title}
                </h1>
                <p className="text-[#dbe1ff] mt-2 max-w-2xl">{course.description}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {course.topics.map((topic) => (
                    <span
                      key={topic}
                      className="text-xs font-bold px-3 py-1 rounded-full border border-[#39437a] bg-white/5 text-[#f7df1e]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white/5 border border-[#39437a] rounded-2xl p-5">
                <div className="flex items-center gap-4">
                  <div className="relative w-24 h-24 shrink-0">
                    <svg width="96" height="96" viewBox="0 0 104 104" className="-rotate-90">
                      <circle cx="52" cy="52" r={ringRadius} fill="none" stroke="#2a3468" strokeWidth="10" />
                      <circle
                        cx="52"
                        cy="52"
                        r={ringRadius}
                        fill="none"
                        stroke="#f7df1e"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference.toFixed(1)}
                        strokeDashoffset={ringOffset.toFixed(1)}
                      />
                    </svg>
                    <div className="absolute inset-0 grid place-items-center text-center">
                      <div>
                        <div className="text-xl font-extrabold leading-none">{unifiedProgress.percent}%</div>
                        <div className="text-[10px] font-bold text-[#d1d7f5] mt-0.5">SELESAI</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold">
                      {!nextIncomplete
                        ? "Semua pelajaran tuntas!"
                        : unifiedProgress.doneCount === 0
                        ? "Siap mulai?"
                        : `${unifiedProgress.doneCount} dari ${unifiedProgress.totalSteps} langkah`}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#dbe1ff] mt-0.5">
                      {!nextIncomplete
                        ? "Silakan ikuti Ujian Akhir 20 soal di bawah."
                        : `Berikutnya: ${nextIncomplete.lessonTitle} — ${nextIncomplete.step.judul}`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    nextIncomplete
                      ? openStep(nextIncomplete.lessonIndex, nextIncomplete.stepIndex)
                      : openStep(0, 0)
                  }
                  className="mt-4 w-full min-h-11 rounded-xl bg-[#f7df1e] text-[#2b2604] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#ffe94a] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  {!nextIncomplete
                    ? "Ulangi dari Awal"
                    : unifiedProgress.doneCount > 0
                    ? "Lanjutkan Belajar"
                    : "Mulai Belajar"}
                </button>
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="bg-white/5 border border-[#39437a] rounded-xl py-2 px-1">
                    <b className="block text-base text-[#f7df1e]">{course.lessons.length}</b>
                    <span className="text-[10px] font-bold text-[#d1d7f5]">PELAJARAN</span>
                  </div>
                  <div className="bg-white/5 border border-[#39437a] rounded-xl py-2 px-1">
                    <b className="block text-base text-[#f7df1e]">{unifiedProgress.totalSteps}</b>
                    <span className="text-[10px] font-bold text-[#d1d7f5]">LANGKAH</span>
                  </div>
                  <div className="bg-white/5 border border-[#39437a] rounded-xl py-2 px-1">
                    <b className="block text-base text-[#f7df1e]">{unifiedProgress.maxXp}</b>
                    <span className="text-[10px] font-bold text-[#d1d7f5]">MAKS XP</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Aturan XP & Penilaian */}
          <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-xs sm:text-sm flex items-start gap-3">
            <Info className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-[var(--muted)]">
              <strong className="text-[var(--ink)]">Aturan Penilaian &amp; Penguncian:</strong>{" "}
              Langkah <em>Materi</em> bernilai <strong>0 XP</strong> (fokus memahami teori &amp; mencoba contoh).{" "}
              <em>Latihan</em> bernilai <strong>30 XP</strong> (<strong>15 XP</strong> jika membuka{" "}
              <em>Lihat Jawaban</em> setelah 2x percobaan gagal), <em>Kuis</em> <strong>20 XP</strong>, dan{" "}
              <em>Ujian Akhir</em> <strong>100 XP</strong>. Pelajaran berikutnya terbuka berurutan setelah pelajaran sebelumnya selesai tanpa dilewati.
            </div>
          </section>

          {/* Lesson path */}
          <section className="mt-8" aria-labelledby="jalur-heading">
            <h2 id="jalur-heading" className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Jalur Belajar ({unifiedProgress.totalSteps} langkah)
            </h2>
            <p className="text-sm text-[var(--muted)] mt-0.5 mb-4">
              Kerjakan berurutan dari atas. Editor memblokir tempel (paste) agar kamu terbiasa mengetik sintaks sendiri.
            </p>
            <div className="grid gap-3">
              {course.lessons.map((lesson, li) => {
                const total = lesson.langkah.length;
                const done = lesson.langkah.filter((s) => doneMap[s.id]).length;
                const xp = lesson.langkah.reduce((t, s) => t + getStepXp(s), 0);
                const isDone = done === total;
                const unlocked = isLecturer || isLessonUnlocked(course, li, doneSet);
                const isCurrent = unlocked && nextIncomplete?.lessonIndex === li;
                const firstPending = lesson.langkah.findIndex((s) => !doneMap[s.id]);

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => openStep(li, firstPending >= 0 ? firstPending : 0)}
                    className={`w-full text-left bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 shadow-sm grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-4 items-center transition-colors ${
                      unlocked
                        ? "hover:border-[var(--accent)] cursor-pointer"
                        : "opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`w-12 h-12 rounded-full grid place-items-center font-mono font-bold text-sm border-2 ${
                        isDone
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : !unlocked
                          ? "bg-[var(--surface-2)] border-[var(--line)] text-[var(--muted)]"
                          : isCurrent
                          ? "bg-[#f7df1e] border-[#f7df1e] text-[#2b2604]"
                          : "bg-[var(--surface-2)] border-[var(--line)] text-[var(--muted)]"
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-5 h-5" aria-hidden="true" />
                      ) : !unlocked ? (
                        <Lock className="w-4.5 h-4.5" aria-hidden="true" />
                      ) : (
                        String(li + 1).padStart(2, "0")
                      )}
                    </span>

                    <span className="min-w-0">
                      <h3 className="text-base sm:text-lg font-extrabold">{lesson.judul}</h3>
                      <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">{lesson.ringkas}</p>
                      <span className="flex flex-wrap gap-3 text-xs font-semibold text-[var(--muted)] mt-2">
                        <span>{done}/{total} langkah</span>
                        <span>{xp} XP latihan/kuis</span>
                        {!unlocked && <span>Terkunci · selesaikan pelajaran {li} dulu</span>}
                        {isDone && (
                          <span className="text-emerald-700 dark:text-emerald-400">Selesai</span>
                        )}
                      </span>
                      <span className="block h-2 rounded-full bg-[var(--surface-2)] border border-[var(--line)] overflow-hidden mt-2 max-w-md">
                        <i
                          className="block h-full bg-emerald-600 rounded-full transition-all"
                          style={{ width: `${Math.round((done / total) * 100)}%` }}
                        />
                      </span>
                    </span>

                    <span
                      className={`hidden sm:inline-flex items-center gap-1 text-sm font-extrabold ${
                        !unlocked
                          ? "text-[var(--muted)]"
                          : isDone
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-[var(--accent)]"
                      }`}
                    >
                      {!unlocked ? "Terkunci" : isDone ? "Ulangi" : done > 0 ? "Lanjutkan" : "Mulai"}
                      {unlocked && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Readiness Checklist */}
          <section className="mt-10" aria-labelledby="kesiapan-heading">
            <h2 id="kesiapan-heading" className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Cek Kesiapan Kompetensi
            </h2>
            <p className="text-sm text-[var(--muted)] mt-0.5 mb-4">
              Label <strong>Siap</strong> tercapai otomatis apabila seluruh latihan &amp; kuis pembuktinya benar-benar dituntaskan (langkah yang dilewati tidak dihitung).
            </p>
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold">
                    {readinessSummary.readyCount === readinessSummary.totalCount
                      ? "Semua kompetensi fondasi siap!"
                      : readinessSummary.readyCount > 0
                      ? `${readinessSummary.readyCount} dari ${readinessSummary.totalCount} kompetensi siap`
                      : "Belum ada kompetensi yang tuntas"}
                  </h3>
                  <p className="text-sm text-[var(--muted)]">
                    Kompetensi yang pelajarannya masih terkunci akan terbuka bertahap.
                  </p>
                </div>
                <div className="bg-[var(--surface-2)] border border-[var(--line)] rounded-xl px-4 py-2 text-center">
                  <b className="block font-mono text-xl">
                    {readinessSummary.readyCount}/{readinessSummary.totalCount}
                  </b>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    Siap
                  </span>
                </div>
              </div>

              <div className="h-2.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] overflow-hidden my-4">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all"
                  style={{
                    width: `${
                      readinessSummary.totalCount
                        ? Math.round((readinessSummary.readyCount / readinessSummary.totalCount) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>

              <ul className="grid gap-4 lg:grid-cols-2 pt-2">
                {readinessSummary.items.map((item, idx) => {
                  const targetStepId =
                    item.langkah.find((id) => !doneMap[id]) ?? item.langkah[0];
                  const target = stepById.get(targetStepId);
                  const targetUnlocked =
                    target && (isLecturer || isLessonUnlocked(course, target.lessonIndex, doneSet));
                  return (
                    <li
                      key={item.judul}
                      className="flex items-start gap-3 pt-3 border-t border-[var(--line)]"
                    >
                      <span
                        className={`w-8 h-8 rounded-full grid place-items-center font-mono text-xs font-bold shrink-0 border-2 ${
                          item.ready
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : item.doneCount > 0
                            ? "bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300"
                            : "bg-[var(--surface-2)] border-[var(--line)] text-[var(--muted)]"
                        }`}
                      >
                        {item.ready ? (
                          <Check className="w-4 h-4" aria-hidden="true" />
                        ) : item.doneCount > 0 ? (
                          `${item.doneCount}/${item.totalSteps}`
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm sm:text-base">{item.judul}</h4>
                        <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">{item.bisa}</p>
                      </div>
                      {target && (
                        <button
                          type="button"
                          disabled={!targetUnlocked}
                          onClick={() => openStep(target.lessonIndex, target.stepIndex)}
                          className="shrink-0 px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {!targetUnlocked
                            ? "Terkunci"
                            : item.ready
                            ? "Ulangi"
                            : item.doneCount > 0
                            ? "Lanjutkan"
                            : "Latih"}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* 20-Question Timed Randomized Final Exam */}
          <ExamPanel
            courseId={course.id}
            courseTitle={course.title}
            isLecturer={isLecturer}
            unlockedByProgress={examUnlocked}
            onXpUpdate={(totalXp, passed) => {
              if (passed) {
                setExamPassed(true);
              }
              emitXpUpdate(totalXp);
            }}
          />

          {/* Glossary */}
          {course.glossary && course.glossary.length > 0 && (
            <details className="mt-8 bg-[var(--surface)] border border-[var(--line)] rounded-2xl px-5 py-2 shadow-sm">
              <summary className="font-extrabold py-3 cursor-pointer">Glosarium Singkat</summary>
              <div className="pb-4 overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--surface-2)]">
                      <th scope="col" className="border border-[var(--line)] px-3 py-2 text-left">Istilah</th>
                      <th scope="col" className="border border-[var(--line)] px-3 py-2 text-left">Arti</th>
                    </tr>
                  </thead>
                  <tbody>
                    {course.glossary.map((g) => (
                      <tr key={g.term}>
                        <td className="border border-[var(--line)] px-3 py-2 font-mono font-semibold">{g.term}</td>
                        <td className="border border-[var(--line)] px-3 py-2 text-[var(--muted)]">{g.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </main>
      ) : (
        /* ================= LESSON STEP VIEW ================= */
        <div className="flex-1 flex flex-col">
          <div className="sticky top-15 z-30 bg-[var(--bg)]/95 backdrop-blur border-b border-[var(--line)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="text-lg sm:text-xl font-extrabold">{currentLesson.judul}</h1>
                <span className="text-xs sm:text-sm font-bold text-[var(--muted)]">
                  Langkah {stepIdx + 1} dari {currentLesson.langkah.length}
                </span>
              </div>
              <div
                className="flex gap-1.5 mt-2.5"
                role="navigation"
                aria-label="Langkah dalam pelajaran ini"
              >
                {currentLesson.langkah.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    title={s.judul}
                    aria-label={`Langkah ${i + 1}: ${s.judul}`}
                    onClick={() => openStep(lessonIdx, i)}
                    className={`flex-1 h-2.5 rounded-full border transition-all cursor-pointer ${
                      i === stepIdx
                        ? "bg-[#f7df1e] border-[#d4be0e] ring-2 ring-[#f7df1e]/35"
                        : doneMap[s.id]
                        ? "bg-emerald-600 border-emerald-600"
                        : "bg-[var(--surface)] border-[var(--line)] hover:border-[var(--accent)]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full flex-1">
            {currentStep.jenis === "materi-teks" ? (
              <section className="max-w-3xl mx-auto bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-6 sm:p-8 shadow-sm">
                <StepHeader step={currentStep} />
                <div
                  className="course-prose mt-3"
                  onCopy={(e) => e.preventDefault()}
                  dangerouslySetInnerHTML={{ __html: currentStep.isi ?? "" }}
                />
              </section>
            ) : currentStep.jenis === "kuis" ? (
              <section className="max-w-3xl mx-auto bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-6 sm:p-8 shadow-sm">
                <StepHeader step={currentStep} />
                <div
                  className="course-prose mt-3 text-base"
                  dangerouslySetInnerHTML={{ __html: currentStep.pertanyaan ?? "" }}
                />
                <div className="grid gap-2.5 mt-5">
                  {(currentStep.pilihan ?? []).map((choice, idx) => {
                    const letters = ["A", "B", "C", "D"];
                    const isAlreadyDone = !!doneMap[currentStep.id];
                    const isCorrect = idx === currentStep.jawabanBenar;
                    const isPicked = quizPick === idx;

                    let cardCls =
                      "bg-[var(--surface-2)] border-[var(--line)] hover:border-[var(--accent)]";
                    if (isAlreadyDone && isCorrect) {
                      cardCls = "bg-emerald-500/15 border-emerald-600";
                    } else if (isPicked && quizFeedback?.ok === false) {
                      cardCls = "bg-red-500/15 border-red-500";
                    } else if (isPicked) {
                      cardCls = "bg-[var(--accent-soft)] border-[var(--accent)]";
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAlreadyDone}
                        onClick={() => {
                          setQuizPick(idx);
                          setQuizFeedback(null);
                        }}
                        className={`w-full text-left border-2 rounded-xl px-4 py-3 font-semibold flex items-center gap-3 transition-colors cursor-pointer disabled:cursor-default ${cardCls}`}
                      >
                        <span className="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--line)] grid place-items-center font-mono text-xs font-bold shrink-0">
                          {letters[idx]}
                        </span>
                        <span
                          className="course-prose"
                          dangerouslySetInnerHTML={{ __html: choice }}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={!!doneMap[currentStep.id]}
                    onClick={handleCheckQuiz}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Periksa Jawaban
                  </button>
                </div>

                {(quizFeedback || doneMap[currentStep.id]) && (
                  <div
                    role="status"
                    className={`mt-4 rounded-xl border p-4 text-sm ${
                      quizFeedback?.ok || doneMap[currentStep.id]
                        ? "bg-emerald-500/10 border-emerald-600/50 text-emerald-900 dark:text-emerald-200"
                        : "bg-red-500/10 border-red-500/50 text-red-900 dark:text-red-200"
                    }`}
                  >
                    <strong className="flex items-center gap-1.5 font-extrabold mb-1">
                      {quizFeedback?.ok || doneMap[currentStep.id] ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                          Benar!
                        </>
                      ) : (
                        <>
                          <X className="w-4 h-4 text-red-600" aria-hidden="true" />
                          Belum tepat
                        </>
                      )}
                    </strong>
                    <p>
                      {doneMap[currentStep.id]
                        ? currentStep.penjelasan
                        : quizFeedback?.html}
                    </p>
                  </div>
                )}

                {!doneMap[currentStep.id] && !isLecturer && (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="mt-4 text-xs font-bold text-[var(--muted)] underline hover:text-[var(--accent)] cursor-pointer"
                  >
                    Lewati langkah ini untuk sekarang
                  </button>
                )}
              </section>
            ) : (
              /* Interactive Code Step */
              <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr] items-start">
                {/* Left Instructions Panel */}
                <section className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 shadow-sm">
                  <StepHeader step={currentStep} />
                  <div
                    className="course-prose mt-3"
                    onCopy={(e) => e.preventDefault()}
                    dangerouslySetInnerHTML={{ __html: currentStep.isi ?? "" }}
                  />

                  {currentStep.starterHtml && course.language === "css" && (
                    <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                        HTML Target (Baca Saja)
                      </div>
                      <pre
                        className="no-copy-block !my-0 text-xs"
                        onCopy={(e) => e.preventDefault()}
                      >
                        {currentStep.starterHtml}
                      </pre>
                    </div>
                  )}

                  {currentStep.starterFiles && currentStep.starterFiles.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {currentStep.starterFiles.map((f) => (
                        <div
                          key={f.name}
                          className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3.5"
                        >
                          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1.5">
                            File Data Sandbox: <code className="normal-case">{f.name}</code> (Baca Saja)
                          </div>
                          <pre
                            className="no-copy-block !my-0 text-xs whitespace-pre-wrap"
                            onCopy={(e) => e.preventDefault()}
                          >
                            {f.content}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}

                  {currentStep.sqlDataset && currentStep.sqlDataset.length > 0 && (
                    <div className="mt-4 space-y-2.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                        Dataset Sandbox SQLite (Direset Tiap Percobaan)
                      </div>
                      {currentStep.sqlDataset.map((tbl) => (
                        <div
                          key={tbl.table}
                          className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3 overflow-x-auto"
                        >
                          <div className="text-xs font-mono font-extrabold text-[var(--ink)] mb-1.5">
                            Tabel: {tbl.table}
                          </div>
                          <table className="w-full text-[11px] font-mono border-collapse">
                            <thead>
                              <tr className="bg-[var(--surface)]">
                                {tbl.columns.map((col) => (
                                  <th
                                    key={col}
                                    scope="col"
                                    className="border border-[var(--line)] px-2 py-1 text-left font-bold"
                                  >
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {tbl.sampleRows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="border border-[var(--line)] px-2 py-1 text-[var(--muted)]"
                                    >
                                      {cell === null ? "NULL" : String(cell)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))}
                    </div>
                  )}

                  {currentStep.tugas && (
                    <div className="mt-4 rounded-xl border-2 border-dashed border-[var(--accent)]/60 bg-[var(--surface-2)] p-4">
                      <strong className="block text-sm font-extrabold text-[var(--accent)] mb-2">
                        Tugasmu
                      </strong>
                      <ol className="list-decimal pl-5 space-y-1.5 text-sm course-prose">
                        {currentStep.tugas.map((t, idx) => (
                          <li key={idx} dangerouslySetInnerHTML={{ __html: t }} />
                        ))}
                      </ol>
                      {currentStep.stdin !== undefined && (
                        <div className="mt-3">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1">
                            Input uji otomatis (stdin untuk input())
                          </div>
                          <pre className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3 py-2 text-xs font-mono whitespace-pre-wrap">
                            {currentStep.stdin}
                          </pre>
                        </div>
                      )}
                      {currentStep.output && currentStep.output.length > 0 && (
                        <div className="mt-3">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] mb-1">
                            Output yang diharapkan
                          </div>
                          <pre className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3 py-2 text-xs font-mono whitespace-pre-wrap">
                            {currentStep.output.join("\n")}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}

                  {(currentStep.jenis === "latihan" ||
                    currentStep.jenis === "latihan-teks") && (
                    <div className="mt-4">
                      <div className="flex flex-wrap gap-2">
                        {currentStep.petunjuk && (
                          <button
                            type="button"
                            onClick={handleToggleHint}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-bold hover:border-[var(--accent)] cursor-pointer"
                          >
                            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                            {showHint ? "Tutup Petunjuk" : "Petunjuk"}
                          </button>
                        )}
                        {currentStep.jawaban && (
                          <button
                            type="button"
                            onClick={handleToggleAnswer}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                              answerUnlocked
                                ? "border-[var(--line)] hover:border-[var(--accent)]"
                                : "border-[var(--line)] opacity-75"
                            }`}
                          >
                            {answerUnlocked ? (
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {showAnswer
                              ? "Sembunyikan Jawaban"
                              : answerUnlocked
                              ? "Lihat Jawaban (-50% XP)"
                              : `Lihat Jawaban (${currentAttempts}/${ANSWER_UNLOCK_MIN_ATTEMPTS} coba)`}
                          </button>
                        )}
                      </div>

                      {showHint && currentStep.petunjuk && (
                        <div className="mt-3 rounded-xl bg-amber-500/15 border border-amber-500/35 p-3.5 text-sm flex items-start gap-3">
                          <img
                            src="/assets/yoti-berpikir-200.webp"
                            alt="Yoti membantu berpikir memberi petunjuk latihan"
                            width={52}
                            height={90}
                            className="w-12 h-auto shrink-0 [clip-path:inset(0_4%_0_4%)] hidden sm:block"
                          />
                          <div className="min-w-0 flex-1">
                            <strong className="flex items-center gap-1.5 font-extrabold mb-1">
                              <Lightbulb className="w-4 h-4 text-amber-600" aria-hidden="true" />
                              Petunjuk Yoti
                            </strong>
                            <div
                              className="course-prose"
                              dangerouslySetInnerHTML={{ __html: currentStep.petunjuk }}
                            />
                          </div>
                        </div>
                      )}

                      {showAnswer && currentStep.jawaban && (
                        <div className="mt-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3.5 text-sm">
                          <strong className="flex items-center gap-1.5 font-extrabold mb-1">
                            <Eye className="w-4 h-4" aria-hidden="true" />
                            Referensi Jawaban (Penalti -50% XP · Tidak Bisa Disalin)
                          </strong>
                          <pre
                            className="no-copy-block text-xs"
                            onCopy={(e) => e.preventDefault()}
                            onContextMenu={(e) => e.preventDefault()}
                          >
                            {currentStep.jawaban}
                          </pre>
                          <p className="text-xs text-[var(--muted)] mt-1">
                            Ketik ulang polanya sendiri di editor. Pembukaan referensi ini tercatat untuk dosen pengampu.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Feedback */}
                  {evalResult && (
                    <div
                      role="status"
                      className={`mt-4 rounded-xl border p-4 text-sm ${
                        evalResult.passed
                          ? "bg-emerald-500/10 border-emerald-600/50"
                          : "bg-red-500/10 border-red-500/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-extrabold flex items-center gap-1.5">
                          {evalResult.passed ? (
                            <>
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" aria-hidden="true" />
                              Berhasil! Jawabanmu benar &amp; bug Kukuk kabur.
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-4.5 h-4.5 text-red-600" aria-hidden="true" />
                              Belum tepat, coba periksa lagi
                            </>
                          )}
                        </h4>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {evalResult.passed ? (
                            <>
                              <img
                                src="/assets/kukuk-kabur-200.webp"
                                alt="Kukuk kabur karena bug berhasil diperbaiki"
                                width={38}
                                height={54}
                                className="w-9 h-auto"
                              />
                              <img
                                src="/assets/yoti-yes-200.webp"
                                alt="Yoti merayakan jawaban benar"
                                width={42}
                                height={64}
                                className="w-10 h-auto [clip-path:inset(0_16%_0_0)] translate-x-[8%]"
                              />
                            </>
                          ) : (
                            <img
                              src="/assets/kukuk-bingung-200.webp"
                              alt="Kukuk bingung melihat kode yang belum tepat"
                              width={42}
                              height={56}
                              className="w-10 h-auto"
                            />
                          )}
                        </div>
                      </div>
                      <ul className="space-y-1.5">
                        {evalResult.checks.map((c, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            {c.ok ? (
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                            ) : (
                              <X className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                            )}
                            <span>{c.message}</span>
                          </li>
                        ))}
                      </ul>
                      {evalResult.expectedOutput !== undefined && (
                        <div className="mt-3 grid gap-2">
                          <div>
                            <div className="text-[11px] font-bold uppercase text-[var(--muted)]">
                              Output diharapkan
                            </div>
                            <pre className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3 py-1.5 text-xs font-mono">
                              {evalResult.expectedOutput}
                            </pre>
                          </div>
                          <div>
                            <div className="text-[11px] font-bold uppercase text-[var(--muted)]">
                              Output kodemu
                            </div>
                            <pre className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3 py-1.5 text-xs font-mono">
                              {evalResult.actualOutput}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {!evalResult &&
                    (currentStep.jenis === "latihan" || currentStep.jenis === "latihan-teks") &&
                    doneMap[currentStep.id] && (
                      <div className="mt-4 rounded-xl border border-emerald-600/40 bg-emerald-500/10 p-3.5 text-sm">
                        <strong className="flex items-center gap-1.5 font-extrabold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Langkah ini sudah selesai
                        </strong>
                        <p className="text-xs text-[var(--muted)] mt-0.5">
                          Kamu bisa bereksperimen mengubah kode atau lanjut ke langkah berikutnya.
                        </p>
                      </div>
                    )}

                  {!doneMap[currentStep.id] &&
                    (currentStep.jenis === "latihan" || currentStep.jenis === "latihan-teks") &&
                    !isLecturer && (
                      <button
                        type="button"
                        onClick={handleSkip}
                        className="mt-4 text-xs font-bold text-[var(--muted)] underline hover:text-[var(--accent)] cursor-pointer"
                      >
                        Lewati langkah ini untuk sekarang
                      </button>
                    )}
                </section>

                {/* Right Code Editor + Output/Preview Panel */}
                <section
                  aria-label="Ruang kerja kode"
                  className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl overflow-hidden shadow-sm lg:sticky lg:top-36"
                >
                  <div className="bg-[var(--navy)] text-[#dbe1ff] px-4 py-2.5 flex items-center gap-2.5">
                    <span className="flex gap-1.5" aria-hidden="true">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                    </span>
                    <span className="font-mono text-xs text-[#d1d7f5]">
                      {currentStep.fileName ??
                        (currentStep.jenis === "materi" ? "contoh.js" : "latihan.js")}
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#1a2350] border border-[#39437a] text-[#f7df1e]">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      Ketik Manual · Paste Diblokir
                    </span>
                    <div className="flex-1" />
                    <button
                      type="button"
                      onClick={handleResetCode}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1a2350] border border-[#39437a] text-xs font-bold hover:bg-[#232c5c] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Atur Ulang
                    </button>
                  </div>

                  {/* Mobile Editor / Output Tab Switcher */}
                  <div className="lg:hidden grid grid-cols-2 border-b border-[var(--line)] bg-[var(--surface-2)]">
                    <button
                      type="button"
                      onClick={() => setMobilePane("editor")}
                      className={`py-2 text-xs font-extrabold cursor-pointer ${
                        mobilePane === "editor"
                          ? "bg-[var(--surface)] text-[var(--accent)] border-b-2 border-[var(--accent)]"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      Editor Kode
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobilePane("output")}
                      className={`py-2 text-xs font-extrabold cursor-pointer ${
                        mobilePane === "output"
                          ? "bg-[var(--surface)] text-[var(--accent)] border-b-2 border-[var(--accent)]"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      {course.language === "html" || course.language === "css"
                        ? "Pratinjau"
                        : "Konsol"}
                    </button>
                  </div>

                  {pasteWarning && (
                    <div
                      role="alert"
                      className="bg-amber-500/20 border-b border-amber-500/40 px-4 py-2 text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2"
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
                      <span>{pasteWarning}</span>
                    </div>
                  )}

                  <div className={mobilePane === "output" ? "hidden lg:block" : "block"}>
                    <CodeEditor
                      value={currentCode}
                      language={course.language}
                      onChange={handleCodeChange}
                      onSubmitShortcut={() =>
                        runCode(
                          currentStep.jenis === "latihan" || currentStep.jenis === "latihan-teks"
                        )
                      }
                      onPasteBlocked={handlePasteBlocked}
                      onSuspiciousBurst={handleSuspiciousBurst}
                    />
                  </div>

                  {/* Console or Live Preview */}
                  <div className={mobilePane === "editor" ? "hidden lg:block" : "block"}>
                    {course.language === "html" || course.language === "css" ? (
                      <div className="border-t border-[var(--line)]">
                        <div className="px-4 py-2 bg-[var(--surface-2)] border-b border-[var(--line)] flex items-center justify-between">
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                            Pratinjau Langsung ({course.language.toUpperCase()})
                          </span>
                          <span className="text-[11px] text-[var(--muted)]">
                            {getRunnerLabel(course.language)}
                          </span>
                        </div>
                        <iframe
                          title="Pratinjau langsung hasil kode HTML/CSS"
                          sandbox="allow-scripts"
                          srcDoc={previewSrcDoc}
                          className="w-full h-56 bg-white border-0 block"
                        />
                      </div>
                    ) : (
                      <div className="border-t border-[var(--line)]">
                        <div className="px-4 py-2 bg-[var(--surface-2)] border-b border-[var(--line)] flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                            Konsol · {runtimeLabel ? `Piston (${runtimeLabel})` : getRunnerLabel(course.language)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setConsoleLogs([])}
                            className="text-xs font-bold text-[var(--muted)] hover:text-[var(--accent)] cursor-pointer"
                          >
                            Bersihkan
                          </button>
                        </div>
                        <div
                          className="bg-[#070b20] text-[#d7f9e3] font-mono text-xs sm:text-sm p-3.5 min-h-28 max-h-56 overflow-auto whitespace-pre-wrap"
                          aria-live="polite"
                        >
                          {consoleLogs.length === 0 ? (
                            <span className="text-[#8e9ad4] italic">
                              {running
                                ? "Menjalankan kode..."
                                : "Output program akan muncul di sini. Tekan Jalankan untuk mencoba."}
                            </span>
                          ) : (
                            consoleLogs.map((entry, idx) => (
                              <div
                                key={idx}
                                className={
                                  entry.level === "error"
                                    ? "text-red-300"
                                    : entry.level === "warn"
                                    ? "text-amber-300"
                                    : entry.level === "info"
                                    ? "text-indigo-300"
                                    : ""
                                }
                              >
                                {entry.text}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="p-3.5 bg-[var(--surface)] border-t border-[var(--line)] flex flex-wrap gap-2.5">
                    {currentStep.jenis === "materi" ? (
                      <button
                        type="button"
                        disabled={running}
                        onClick={() => runCode(false)}
                        className="flex-1 min-h-11 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        Jalankan Contoh
                      </button>
                    ) : currentStep.jenis === "latihan-teks" ? (
                      <button
                        type="button"
                        onClick={() => runCode(true)}
                        className="flex-1 min-h-11 rounded-xl bg-emerald-600 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-emerald-700 cursor-pointer"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Periksa Jawaban
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={running}
                          onClick={() => runCode(false)}
                          className="flex-1 min-h-11 rounded-xl border border-[var(--line)] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:border-[var(--accent)] disabled:opacity-50 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                          Jalankan
                        </button>
                        <button
                          type="button"
                          disabled={running}
                          onClick={() => runCode(true)}
                          className="flex-1 min-h-11 rounded-xl bg-emerald-600 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                          {running ? "Memeriksa..." : "Periksa Jawaban"}
                        </button>
                      </>
                    )}
                    <p className="w-full text-center text-[11px] text-[var(--muted)]">
                      Tips: tekan <code>Ctrl/Cmd + Enter</code> di editor untuk menjalankan/memeriksa.
                    </p>
                  </div>
                </section>
              </div>
            )}
          </main>

          {/* Sticky Bottom Navigation Bar */}
          <footer className="sticky bottom-0 z-40 bg-[var(--surface)] border-t border-[var(--line)] px-4 sm:px-6 py-3">
            <div className="max-w-7xl mx-auto flex items-center gap-3">
              <button
                type="button"
                disabled={globalIndex <= 0}
                onClick={handlePrev}
                className="min-h-11 px-4 rounded-xl border border-[var(--line)] font-bold text-sm inline-flex items-center gap-1.5 hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Sebelumnya
              </button>

              <div className="flex-1 text-center text-xs sm:text-sm font-bold text-[var(--muted)] hidden sm:block">
                {canAdvance(currentStep)
                  ? `${currentLesson.judul} · Langkah ${stepIdx + 1} dari ${currentLesson.langkah.length}`
                  : "Selesaikan langkah ini (atau lewati) untuk lanjut"}
              </div>

              <button
                type="button"
                disabled={!canAdvance(currentStep)}
                onClick={handleNext}
                className={`min-h-11 px-5 rounded-xl font-extrabold text-sm inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${
                  canAdvance(currentStep) && doneMap[currentStep.id]
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-[var(--navy)] text-[#f7df1e] hover:opacity-95"
                }`}
              >
                <span>
                  {globalIndex >= allFlat.length - 1
                    ? "Selesai — ke Jalur Belajar"
                    : "Berikutnya"}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 bottom-20 -translate-x-1/2 z-50 bg-[var(--navy)] text-white border border-[#39437a] rounded-full px-4 py-2 text-sm font-extrabold shadow-lg flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-[#f7df1e]" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

function StepHeader({ step }: { step: CourseStep }) {
  const isExercise = step.jenis === "latihan" || step.jenis === "latihan-teks";
  const isQuiz = step.jenis === "kuis";
  const xp = getStepXp(step);

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
            isExercise
              ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
              : isQuiz
              ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
              : "bg-[var(--accent-soft)] text-[var(--accent)]"
          }`}
        >
          {isExercise ? (
            <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : isQuiz ? (
            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {isExercise ? "Latihan" : isQuiz ? "Kuis" : "Materi Teori"}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--muted)]">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
          {xp > 0 ? `${xp} XP` : "0 XP (Teori)"}
        </span>
      </div>
      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-2.5">{step.judul}</h2>
    </div>
  );
}

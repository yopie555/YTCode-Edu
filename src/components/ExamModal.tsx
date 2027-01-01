"use client";

import { useEffect, useState } from "react";
import { Award, CheckCircle2, Clock, Lock, Play, X, XCircle } from "lucide-react";
import {
  EXAM_DURATION_MINUTES,
  EXAM_MAX_ATTEMPTS,
  EXAM_PASS_PERCENT,
  EXAM_PASS_XP,
} from "@/lib/course-utils";

interface SanitizedQuestion {
  id: string;
  question: string;
  options: string[];
}

interface ExamStatus {
  unlocked: boolean;
  maxAttempts: number;
  attemptsUsed: number;
  passPercent: number;
  durationMinutes: number;
  totalQuestions: number;
  bestScore: number;
  passed: boolean;
  history: Array<{
    id: string;
    score: number;
    passed: boolean;
    startedAt: string;
    submittedAt: string | null;
  }>;
  activeAttempt: {
    id: string;
    expiresAt: string;
    questions: SanitizedQuestion[];
  } | null;
}

interface ReviewItem {
  id: string;
  question: string;
  isCorrect: boolean;
  yourAnswerText: string;
  correctAnswerText: string;
  explanation: string;
}

interface ExamPanelProps {
  courseId: string;
  courseTitle: string;
  isLecturer: boolean;
  unlockedByProgress: boolean;
  onXpUpdate: (totalXp: number, passed?: boolean) => void;
}

export function ExamPanel({
  courseId,
  courseTitle,
  isLecturer,
  unlockedByProgress,
  onXpUpdate,
}: ExamPanelProps) {
  const [status, setStatus] = useState<ExamStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<SanitizedQuestion[]>([]);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
    passed: boolean;
    review: ReviewItem[];
  } | null>(null);

  async function loadStatus() {
    setLoading(true);
    try {
      const res = await fetch(`/api/exam?courseId=${encodeURIComponent(courseId)}`);
      if (res.ok) {
        const data = (await res.json()) as ExamStatus;
        setStatus(data);
        if (data.activeAttempt) {
          setActiveId(data.activeAttempt.id);
          setQuestions(data.activeAttempt.questions);
          setExpiresAt(data.activeAttempt.expiresAt);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, unlockedByProgress]);

  useEffect(() => {
    if (!expiresAt || !activeId) return;
    const tick = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
      if (diff === 0 && !submitting) {
        void handleSubmit(true);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt, activeId]);

  async function handleStart() {
    setError("");
    setResult(null);
    setAnswers({});
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", courseId }),
      });
      const data = (await res.json()) as {
        error?: string;
        attempt?: { id: string; expiresAt: string; questions: SanitizedQuestion[] };
      };
      if (!res.ok || !data.attempt) {
        setError(data.error ?? "Gagal memulai ujian.");
        return;
      }
      setActiveId(data.attempt.id);
      setQuestions(data.attempt.questions);
      setExpiresAt(data.attempt.expiresAt);
    } catch {
      setError("Terjadi gangguan jaringan.");
    }
  }

  async function handleSubmit(isTimeout = false) {
    if (!activeId || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          courseId,
          attemptId: activeId,
          answers,
          isTimeout,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        score?: number;
        correctCount?: number;
        totalQuestions?: number;
        passed?: boolean;
        review?: ReviewItem[];
        progress?: { totalXp: number };
      };
      if (!res.ok) {
        setError(data.error ?? "Gagal mengumpulkan ujian.");
        return;
      }
      setActiveId(null);
      setExpiresAt(null);
      setQuestions([]);
      setResult({
        score: data.score ?? 0,
        correctCount: data.correctCount ?? 0,
        totalQuestions: data.totalQuestions ?? 20,
        passed: Boolean(data.passed),
        review: data.review ?? [],
      });
      if (data.progress) {
        onXpUpdate(data.progress.totalXp, Boolean(data.passed));
      }
      await loadStatus();
    } catch {
      setError("Terjadi gangguan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const unlocked = isLecturer || unlockedByProgress || Boolean(status?.unlocked);

  return (
    <section className="mt-10" aria-labelledby="ujian-kursus-heading">
      <h2 id="ujian-kursus-heading" className="text-xl sm:text-2xl font-extrabold tracking-tight">
        Ujian Akhir Kursus (Bank Soal Teracak)
      </h2>
      <p className="text-sm text-[var(--muted)] mt-0.5 mb-4">
        {status?.totalQuestions ?? 20} soal diacak urutan dan pilihannya, batas waktu{" "}
        {status?.durationMinutes ?? EXAM_DURATION_MINUTES} menit, maksimal{" "}
        {status?.maxAttempts ?? EXAM_MAX_ATTEMPTS} percobaan, nilai kelulusan minimal{" "}
        {status?.passPercent ?? EXAM_PASS_PERCENT}% (+{EXAM_PASS_XP} XP).
      </p>

      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 shadow-sm">
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {activeId && questions.length > 0 ? (
          <div className="space-y-6">
            <div className="sticky top-16 z-20 bg-[var(--navy)] text-white rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
              <div>
                <div className="text-xs text-[#d1d7f5] font-semibold">
                  Sedang Mengerjakan · {courseTitle}
                </div>
                <div className="font-extrabold text-sm">
                  Terjawab: {Object.keys(answers).length}/{questions.length} soal
                </div>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 font-mono font-extrabold text-base px-3 py-1 rounded-lg ${
                  secondsLeft <= 120 ? "bg-red-600 text-white" : "bg-[#1a2350] text-[#f7df1e]"
                }`}
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                {mins}:{secs}
              </div>
            </div>

            <div className="space-y-5">
              {questions.map((q, idx) => (
                <fieldset
                  key={q.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/50 p-4"
                >
                  <legend className="font-extrabold text-sm sm:text-base px-2">
                    {idx + 1}. {q.question}
                  </legend>
                  <div className="grid gap-2 mt-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = answers[q.id] === optIdx;
                      return (
                        <label
                          key={optIdx}
                          className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-semibold cursor-pointer transition-colors ${
                            picked
                              ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                              : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            checked={picked}
                            onChange={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className="accent-[var(--accent)]"
                          />
                          <span className="font-mono">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit(false)}
                className="min-h-11 px-6 rounded-xl bg-emerald-600 text-white font-extrabold text-sm hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Mengumpulkan..." : "Kumpulkan Jawaban Ujian"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className={`w-12 h-12 rounded-2xl grid place-items-center ${
                    status?.passed
                      ? "bg-emerald-600 text-white"
                      : unlocked
                      ? "bg-[#f7df1e] text-[#2b2604]"
                      : "bg-[var(--surface-2)] text-[var(--muted)] border border-[var(--line)]"
                  }`}
                >
                  {status?.passed ? (
                    <Award className="w-6 h-6" aria-hidden="true" />
                  ) : unlocked ? (
                    <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  ) : (
                    <Lock className="w-5 h-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold">
                    {status?.passed
                      ? `Lulus Ujian Akhir (Skor Terbaik: ${status.bestScore}%)`
                      : unlocked
                      ? "Ujian Akhir Terbuka"
                      : "Ujian Akhir Terkunci"}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--muted)]">
                    {loading
                      ? "Memuat status ujian..."
                      : !unlocked
                      ? "Selesaikan seluruh pelajaran dan latihan kursus ini terlebih dahulu."
                      : `Percobaan terpakai: ${status?.attemptsUsed ?? 0}/${status?.maxAttempts ?? 3} · Nilai terbaik: ${status?.bestScore ?? 0}%`}
                  </p>
                </div>
              </div>

              {!isLecturer && (
                <div className="flex items-center gap-3">
                  {unlocked && !status?.passed && (
                    <img
                      src="/assets/kukuk-jahil-200.webp"
                      alt="Kukuk menantang mahasiswa di ujian akhir"
                      width={44}
                      height={62}
                      className="hidden sm:block w-11 h-auto [clip-path:inset(0_0_3%_0)] shrink-0"
                    />
                  )}
                  <button
                    type="button"
                    disabled={
                      !unlocked ||
                      loading ||
                      (status ? status.attemptsUsed >= status.maxAttempts : false)
                    }
                    onClick={() => void handleStart()}
                    className="min-h-11 px-5 rounded-xl bg-[var(--navy)] text-[#f7df1e] font-extrabold text-sm inline-flex items-center gap-2 hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    {status && status.attemptsUsed >= status.maxAttempts
                      ? "Batas Percobaan Habis"
                      : status && status.attemptsUsed > 0
                      ? "Ulangi Ujian (20 Soal)"
                      : "Mulai Ujian (20 Soal)"}
                  </button>
                </div>
              )}
            </div>

            {result && (
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/60 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {result.passed ? (
                      <img
                        src="/assets/yoti-yes-200.webp"
                        alt="Yoti merayakan kelulusan ujian akhir"
                        width={48}
                        height={73}
                        className="w-12 h-auto shrink-0 [clip-path:inset(0_16%_0_0)] translate-x-[8%]"
                      />
                    ) : (
                      <img
                        src="/assets/kukuk-bingung-200.webp"
                        alt="Kukuk menunggu percobaan ujian berikutnya"
                        width={48}
                        height={64}
                        className="w-12 h-auto shrink-0"
                      />
                    )}
                    <div>
                      <div className="font-extrabold text-lg flex items-center gap-2">
                        {result.passed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          Skor Anda: {result.score}% ({result.correctCount}/{result.totalQuestions} benar)
                        </span>
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {result.passed
                          ? `Selamat! Anda lulus ujian akhir (+${EXAM_PASS_XP} XP).`
                          : `Belum mencapai batas minimal ${EXAM_PASS_PERCENT}%. Pelajari pembahasannya lalu coba lagi.`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    aria-label="Tutup hasil ujian"
                    className="p-1.5 rounded-lg border border-[var(--line)] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <details className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2">
                  <summary className="font-bold text-sm py-1.5 cursor-pointer">
                    Lihat Pembahasan 20 Soal
                  </summary>
                  <div className="space-y-3 py-3">
                    {result.review.map((r, i) => (
                      <div
                        key={r.id}
                        className="border-t border-[var(--line)] pt-3 first:border-t-0 first:pt-0 text-xs sm:text-sm"
                      >
                        <div className="font-bold">
                          {i + 1}. {r.question}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-3">
                          <span
                            className={
                              r.isCorrect
                                ? "text-emerald-700 dark:text-emerald-300 font-semibold"
                                : "text-red-700 dark:text-red-300 font-semibold"
                            }
                          >
                            Jawaban Anda: {r.yourAnswerText}
                          </span>
                          {!r.isCorrect && (
                            <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                              Kunci: {r.correctAnswerText}
                            </span>
                          )}
                        </div>
                        <p className="text-[var(--muted)] mt-1">{r.explanation}</p>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

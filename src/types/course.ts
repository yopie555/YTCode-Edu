export type LanguageId = "javascript" | "html" | "css" | "python" | "sql" | "java";

export type StepKind =
  | "materi"
  | "materi-teks"
  | "latihan"
  | "latihan-teks"
  | "kuis";

export interface PatternRule {
  pola: string;
  pesan: string;
  flags?: string;
}

export interface DomAssertion {
  selector: string;
  exists?: boolean;
  minCount?: number;
  textIncludes?: string;
  attr?: {
    name: string;
    value?: string;
    includes?: string;
  };
  style?: {
    prop: string;
    expected: string;
    alt?: string[];
  };
  description: string;
}

export interface StarterFile {
  name: string;
  content: string;
}

export interface SqlDatasetTable {
  table: string;
  columns: string[];
  sampleRows: Array<Array<string | number | null>>;
}

export interface SqlExpectedSpec {
  columns?: string[];
  rows: Array<Array<string | number | null>>;
  orderSensitive?: boolean;
  requireColumnNames?: boolean;
}

export interface CourseStep {
  id: string;
  jenis: StepKind;
  judul: string;
  isi?: string;
  kode?: string;
  kodeAwal?: string;
  starterHtml?: string;
  stdin?: string;
  starterFiles?: StarterFile[];
  sqlSeed?: string;
  sqlDataset?: SqlDatasetTable[];
  sqlVerify?: string;
  sqlExpected?: SqlExpectedSpec;
  fileName?: string;
  tugas?: string[];
  output?: string[];
  pola?: PatternRule[];
  uji?: string;
  domAssertions?: DomAssertion[];
  petunjuk?: string;
  jawaban?: string;
  pertanyaan?: string;
  pilihan?: string[];
  jawabanBenar?: number;
  penjelasan?: string;
}

export interface CourseLesson {
  id: string;
  judul: string;
  ringkas: string;
  langkah: CourseStep[];
}

export interface ReadinessItem {
  judul: string;
  bisa: string;
  langkah: string[];
}

export interface ExamQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface CourseDefinition {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  language: LanguageId;
  levelLabel: string;
  estimatedMeetings: string;
  accentColor: string;
  badgeText: string;
  topics: string[];
  roadmap: string[];
  lessons: CourseLesson[];
  readiness: ReadinessItem[];
  examQuestions: ExamQuestion[];
  glossary?: Array<{ term: string; meaning: string }>;
}

export type UserRole = "student" | "lecturer" | "superadmin";

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  nim: string | null;
  className: string | null;
  classId: string | null;
  status: "active" | "pending" | "rejected" | "removed";
}

export interface StepProgressRecord {
  courseId: string;
  stepId: string;
  status: "in_progress" | "done" | "skipped";
  xpEarned: number;
  attempts: number;
  pasteBlockedCount: number;
  viewedAnswer: boolean;
  hintUsed: boolean;
  suspiciousBursts: boolean | number;
  updatedAt: string;
}

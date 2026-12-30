// Static GitHub Pages build: no server. Python progress lives in
// localStorage (v7/store.js); 高数上/下 progress lives in IndexedDB via
// v8/storage.js (localStorage fallback). Same action names as the space
// version so the V8 client code runs unchanged.
import { mutate, fetchItem, storeItem } from "./v8/storage";

export interface Attempt {
  problemId: string;
  problemTitle: string;
  kind: string;
  correct: boolean;
  answer: string;
  viewedSolution: boolean;
  createdAt: string;
}
export interface Favorite {
  problemId: string;
  starred: boolean;
  note: string;
  updatedAt?: string;
}
export interface Exam {
  id: number;
  score: number;
  total: number;
  correctCount: number;
  questionCount: number;
  secondsUsed: number;
  detail: string;
  ticket?: string;
  createdAt: string;
}
export interface CourseState {
  attempts: Attempt[];
  favorites: Favorite[];
  exams: Exam[];
}

export type ApiResponse<T, K extends keyof T> = T[K] extends (
  ...args: never[]
) => Promise<infer R>
  ? R
  : never;

const blank = (): CourseState => ({ attempts: [], favorites: [], exams: [] });
const ok = { ok: true as const };
const examRow = (exam: Omit<Exam, "id" | "createdAt"> & Partial<Exam>, id: number): Exam =>
  ({ ...exam, id, createdAt: exam.createdAt || new Date().toISOString() }) as Exam;

function courseApi(group: "Gaoshu" | "Gaoshu2") {
  const k = "course:" + group.toLowerCase();
  const change =
    <A,>(fn: (s: CourseState, a: A) => void) =>
    async (data: A) => {
      await mutate(k, (old: CourseState | null) => {
        const state = old || blank();
        fn(state, data);
        return state;
      });
      return ok;
    };
  return {
    [`get${group}State`]: async (): Promise<CourseState> =>
      ((await fetchItem(k)) as CourseState) || blank(),
    [`record${group}Attempt`]: change((s, a: Omit<Attempt, "createdAt">) =>
      s.attempts.push({ ...a, createdAt: new Date().toISOString() }),
    ),
    [`set${group}Favorite`]: change((s, a: Favorite) => {
      s.favorites = s.favorites.filter((x) => x.problemId !== a.problemId);
      if (a.starred || a.note) s.favorites.push(a);
    }),
    [`record${group}Exam`]: change((s, a: Omit<Exam, "id" | "createdAt">) =>
      s.exams.unshift(examRow(a, Date.now())),
    ),
    [`submit${group}Paper`]: change(
      (
        s,
        a: {
          ticket: string;
          attempts: Omit<Attempt, "createdAt">[];
          exam: Omit<Exam, "id" | "createdAt">;
        },
      ) => {
        if (s.exams.some((x) => x.ticket === a.ticket || x.detail === a.exam.detail)) return;
        const createdAt = new Date().toISOString();
        s.attempts.push(...a.attempts.map((x) => ({ ...x, createdAt })));
        s.exams.unshift(examRow({ ...a.exam, ticket: a.ticket }, Date.now()));
      },
    ),
    [`reset${group}`]: async () => {
      await storeItem(k, blank());
      return ok;
    },
    [`import${group}State`]: async (data: CourseState) => {
      await storeItem(k, {
        ...data,
        exams: data.exams.map((e, i) => examRow(e, data.exams.length - i)),
      });
      return ok;
    },
  };
}

type Ok = Promise<{ ok: true }>;
export const api = {
  // Python's complete record is stored by the V7 store in localStorage.
  getProgress: async () => ({ attempts: [] as Attempt[] }),
  resetProgress: async () => ok,
  recordAttempt: async (_args: Omit<Attempt, "createdAt">) => ok,
  ...courseApi("Gaoshu"),
  ...courseApi("Gaoshu2"),
} as {
  getProgress: (args?: object) => Promise<{ attempts: Attempt[] }>;
  resetProgress: (args?: object) => Ok;
  recordAttempt: (args: Omit<Attempt, "createdAt">) => Ok;
  getGaoshuState: (args?: object) => Promise<CourseState>;
  getGaoshu2State: (args?: object) => Promise<CourseState>;
  recordGaoshuAttempt: (args: Omit<Attempt, "createdAt">) => Ok;
  recordGaoshu2Attempt: (args: Omit<Attempt, "createdAt">) => Ok;
  setGaoshuFavorite: (args: Favorite) => Ok;
  setGaoshu2Favorite: (args: Favorite) => Ok;
  recordGaoshuExam: (args: Omit<Exam, "id" | "createdAt">) => Ok;
  recordGaoshu2Exam: (args: Omit<Exam, "id" | "createdAt">) => Ok;
  submitGaoshuPaper: (args: {
    ticket: string;
    attempts: Omit<Attempt, "createdAt">[];
    exam: Omit<Exam, "id" | "createdAt">;
  }) => Ok;
  submitGaoshu2Paper: (args: {
    ticket: string;
    attempts: Omit<Attempt, "createdAt">[];
    exam: Omit<Exam, "id" | "createdAt">;
  }) => Ok;
  resetGaoshu: (args?: object) => Ok;
  resetGaoshu2: (args?: object) => Ok;
  importGaoshuState: (args: CourseState) => Ok;
  importGaoshu2State: (args: CourseState) => Ok;
};

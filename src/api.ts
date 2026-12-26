// Local progress store. The original Muse Space version kept attempts in a
// server-side SQLite database behind three actions (getProgress /
// recordAttempt / resetProgress). This static build keeps the exact same
// interface but stores attempts in the browser's localStorage, so it can be
// hosted anywhere (e.g. GitHub Pages) with no backend. Progress therefore
// lives in this browser only and does not sync across devices.

export interface Attempt {
  problemId: string;
  problemTitle: string;
  kind: "choice" | "program";
  correct: boolean;
  viewedSolution: boolean;
  createdAt: string;
}

interface StoredAttempt extends Attempt {
  answer: string;
}

const STORAGE_KEY = "learn-py:attempts:v1";
// Same cap the server version applied when reading progress back.
const MAX_ATTEMPTS = 5000;

function loadAttempts(): StoredAttempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a): a is StoredAttempt =>
        typeof a === "object" &&
        a !== null &&
        typeof (a as StoredAttempt).problemId === "string" &&
        typeof (a as StoredAttempt).correct === "boolean",
    );
  } catch {
    return [];
  }
}

function saveAttempts(attempts: StoredAttempt[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
}

export const api = {
  async getProgress(_args: Record<string, never>): Promise<{
    attempts: Attempt[];
  }> {
    return {
      attempts: loadAttempts()
        .slice(-MAX_ATTEMPTS)
        .map(({ answer: _answer, ...attempt }) => attempt),
    };
  },

  async recordAttempt(args: {
    problemId: string;
    problemTitle: string;
    kind: "choice" | "program";
    correct: boolean;
    answer?: string;
    viewedSolution?: boolean;
  }): Promise<{ ok: true }> {
    const attempts = loadAttempts();
    attempts.push({
      problemId: args.problemId,
      problemTitle: args.problemTitle,
      kind: args.kind,
      correct: args.correct,
      answer: args.answer ?? "",
      viewedSolution: args.viewedSolution ?? false,
      createdAt: new Date().toISOString(),
    });
    saveAttempts(attempts.slice(-MAX_ATTEMPTS));
    return { ok: true };
  },

  async resetProgress(_args: Record<string, never>): Promise<{ ok: true }> {
    localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  },
};

// Convenience type mirroring the platform SDK's helper, so call sites can
// keep writing ApiResponse<typeof api, "getProgress">.
export type ApiResponse<T, K extends keyof T> = T[K] extends (
  ...args: never[]
) => Promise<infer R>
  ? R
  : never;

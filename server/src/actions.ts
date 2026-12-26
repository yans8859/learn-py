import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc } from "drizzle-orm";
import * as schema from "./schema";

const attemptSchema = z.object({
  problemId: z.string(),
  problemTitle: z.string(),
  kind: z.enum(["choice", "program"]),
  correct: z.boolean(),
  viewedSolution: z.boolean(),
  createdAt: z.string(),
});

export const Actions = {
  getProgress: defineAction({
    description:
      "Returns every recorded attempt in order, so the client can derive per-problem status, accuracy and the wrong-question book.",
    request: z.object({}),
    response: z.object({ attempts: z.array(attemptSchema) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.attempts)
        .orderBy(asc(schema.attempts.id))
        .limit(5000);
      return {
        attempts: rows.map((row) => ({
          problemId: row.problemId,
          problemTitle: row.problemTitle,
          kind: row.kind,
          correct: row.correct,
          viewedSolution: row.viewedSolution,
          createdAt: row.createdAt.toISOString(),
        })),
      };
    },
  }),

  recordAttempt: defineAction({
    description:
      "Records one submission (choice answer or judged program) into the learner's progress.",
    request: z.object({
      problemId: z.string().trim().min(1).max(80),
      problemTitle: z.string().trim().min(1).max(120),
      kind: z.enum(["choice", "program"]),
      correct: z.boolean(),
      answer: z.string().max(20000).default(""),
      viewedSolution: z.boolean().default(false),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.attempts).values({
        problemId: args.problemId,
        problemTitle: args.problemTitle,
        kind: args.kind,
        correct: args.correct,
        answer: args.answer,
        viewedSolution: args.viewedSolution,
      });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  resetProgress: defineAction({
    description: "Clears all recorded attempts so the learner can start over.",
    request: z.object({}),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.attempts);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;

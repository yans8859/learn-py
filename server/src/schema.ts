import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// One row per submission (a choice answer or a program judging run).
// Problem content itself lives in the client question bank; rows here are
// only the learner's own progress, so refresh never loses it.
export const attempts = sqliteTable("attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  problemId: text("problem_id").notNull(),
  problemTitle: text("problem_title").notNull(),
  kind: text("kind", { enum: ["choice", "program"] }).notNull(),
  correct: integer("correct", { mode: "boolean" }).notNull(),
  answer: text("answer").notNull().default(""),
  viewedSolution: integer("viewed_solution", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

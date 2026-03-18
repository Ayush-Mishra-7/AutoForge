import { pgTable, text, varchar, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const repos = pgTable("repos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  fullName: text("full_name").notNull(),
  owner: text("owner").notNull(),
  description: text("description"),
  language: text("language"),
  stars: integer("stars").default(0),
  url: text("url").notNull(),
  isEligible: boolean("is_eligible").default(false),
  eligibilityReason: text("eligibility_reason"),
  connectedAt: text("connected_at"),
});

export const experiments = pgTable("experiments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  repoId: varchar("repo_id").notNull(),
  name: text("name").notNull(),
  status: text("status").notNull().default("configured"),
  metricName: text("metric_name").notNull(),
  metricDirection: text("metric_direction").notNull().default("lower"),
  targetFile: text("target_file").notNull(),
  runCommand: text("run_command").notNull(),
  timeBudgetMinutes: integer("time_budget_minutes").default(5),
  llmProvider: text("llm_provider").notNull().default("claude"),
  totalRuns: integer("total_runs").default(0),
  bestScore: real("best_score"),
  createdAt: text("created_at"),
});

export const runs = pgTable("runs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  experimentId: varchar("experiment_id").notNull(),
  runNumber: integer("run_number").notNull(),
  status: text("status").notNull(),
  score: real("score"),
  previousScore: real("previous_score"),
  description: text("description"),
  diff: text("diff"),
  duration: integer("duration"),
  memoryMb: real("memory_mb"),
  commitHash: text("commit_hash"),
  createdAt: text("created_at"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertRepoSchema = createInsertSchema(repos).omit({ id: true });
export const insertExperimentSchema = createInsertSchema(experiments).omit({ id: true });
export const insertRunSchema = createInsertSchema(runs).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Repo = typeof repos.$inferSelect;
export type InsertRepo = z.infer<typeof insertRepoSchema>;
export type Experiment = typeof experiments.$inferSelect;
export type InsertExperiment = z.infer<typeof insertExperimentSchema>;
export type Run = typeof runs.$inferSelect;
export type InsertRun = z.infer<typeof insertRunSchema>;

import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export * from "./auth-schema";

export const medications = sqliteTable("medications", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  unit: text("unit").notNull().default("mg"),
  color: text("color").notNull().default("#14b8a6"),
  notes: text("notes"),
  stockCount: integer("stock_count"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const schedules = sqliteTable("schedules", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  medicationId: text("medication_id").notNull(),
  userId: text("user_id").notNull(),
  time: text("time").notNull(), // HH:MM format
  days: text("days").notNull(), // JSON array: ["mon","tue","wed",...]
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const intakeLogs = sqliteTable("intake_logs", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  scheduleId: text("schedule_id").notNull(),
  medicationId: text("medication_id").notNull(),
  userId: text("user_id").notNull(),
  scheduledAt: integer("scheduled_at", { mode: "timestamp" }).notNull(),
  takenAt: integer("taken_at", { mode: "timestamp" }),
  status: text("status").notNull().default("pending"), // pending | taken | missed
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

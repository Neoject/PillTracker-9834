import { Hono } from "hono";
import { eq, and, desc, gte, lte } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth } from "../middleware/auth";

export const intakeLogs = new Hono()
  // Get today's schedule with status
  .get("/today", requireAuth, async (c) => {
    const user = c.get("user")!;
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1);

    const logs = await db
      .select({
        log: schema.intakeLogs,
        medication: schema.medications,
        schedule: schema.schedules,
      })
      .from(schema.intakeLogs)
      .innerJoin(schema.medications, eq(schema.intakeLogs.medicationId, schema.medications.id))
      .innerJoin(schema.schedules, eq(schema.intakeLogs.scheduleId, schema.schedules.id))
      .where(
        and(
          eq(schema.intakeLogs.userId, user.id),
          gte(schema.intakeLogs.scheduledAt, startOfDay),
          lte(schema.intakeLogs.scheduledAt, endOfDay)
        )
      )
      .orderBy(schema.intakeLogs.scheduledAt);

    return c.json({ logs }, 200);
  })
  // Get history
  .get("/history", requireAuth, async (c) => {
    const user = c.get("user")!;
    const limitParam = c.req.query("limit") ?? "50";
    const limit = parseInt(limitParam);

    const logs = await db
      .select({
        log: schema.intakeLogs,
        medication: schema.medications,
      })
      .from(schema.intakeLogs)
      .innerJoin(schema.medications, eq(schema.intakeLogs.medicationId, schema.medications.id))
      .where(eq(schema.intakeLogs.userId, user.id))
      .orderBy(desc(schema.intakeLogs.scheduledAt))
      .limit(limit);

    return c.json({ logs }, 200);
  })
  // Get missed doses
  .get("/missed", requireAuth, async (c) => {
    const user = c.get("user")!;
    const logs = await db
      .select({
        log: schema.intakeLogs,
        medication: schema.medications,
      })
      .from(schema.intakeLogs)
      .innerJoin(schema.medications, eq(schema.intakeLogs.medicationId, schema.medications.id))
      .where(
        and(
          eq(schema.intakeLogs.userId, user.id),
          eq(schema.intakeLogs.status, "missed")
        )
      )
      .orderBy(desc(schema.intakeLogs.scheduledAt))
      .limit(20);

    return c.json({ logs }, 200);
  })
  // Mark as taken/missed
  .post("/:id/mark", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    const body = await c.req.json();
    const status = body.status as "taken" | "missed";

    const [log] = await db
      .update(schema.intakeLogs)
      .set({
        status,
        takenAt: status === "taken" ? new Date() : null,
      })
      .where(
        and(eq(schema.intakeLogs.id, id), eq(schema.intakeLogs.userId, user.id))
      )
      .returning();

    return c.json({ log }, 200);
  })
  // Generate today's logs from active schedules
  .post("/generate-today", requireAuth, async (c) => {
    const user = c.get("user")!;
    const now = new Date();
    const dayNames = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    const today = dayNames[now.getDay()];
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1);

    // Get active schedules for today
    const activeSchedules = await db
      .select()
      .from(schema.schedules)
      .where(and(eq(schema.schedules.userId, user.id), eq(schema.schedules.isActive, true)));

    const todaySchedules = activeSchedules.filter((s) => {
      const days = JSON.parse(s.days) as string[];
      return days.includes(today);
    });

    // Check existing logs
    const existingLogs = await db
      .select()
      .from(schema.intakeLogs)
      .where(
        and(
          eq(schema.intakeLogs.userId, user.id),
          gte(schema.intakeLogs.scheduledAt, startOfDay),
          lte(schema.intakeLogs.scheduledAt, endOfDay)
        )
      );

    const existingScheduleIds = new Set(existingLogs.map((l) => l.scheduleId));

    // Create missing logs
    const toCreate = todaySchedules.filter((s) => !existingScheduleIds.has(s.id));

    if (toCreate.length > 0) {
      const newLogs = toCreate.map((s) => {
        const [hours, minutes] = s.time.split(":").map(Number);
        const scheduledAt = new Date(startOfDay);
        scheduledAt.setHours(hours, minutes, 0, 0);
        return {
          scheduleId: s.id,
          medicationId: s.medicationId,
          userId: user.id,
          scheduledAt,
          status: "pending" as const,
        };
      });
      await db.insert(schema.intakeLogs).values(newLogs);
    }

    // Mark past pending as missed
    await db
      .update(schema.intakeLogs)
      .set({ status: "missed" })
      .where(
        and(
          eq(schema.intakeLogs.userId, user.id),
          eq(schema.intakeLogs.status, "pending"),
          lte(schema.intakeLogs.scheduledAt, now)
        )
      );

    return c.json({ created: toCreate.length }, 200);
  });

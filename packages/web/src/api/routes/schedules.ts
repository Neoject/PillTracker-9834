import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth } from "../middleware/auth";

export const schedules = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const schedList = await db
      .select()
      .from(schema.schedules)
      .where(eq(schema.schedules.userId, user.id));
    return c.json({ schedules: schedList }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [sched] = await db
      .insert(schema.schedules)
      .values({
        medicationId: body.medicationId,
        userId: user.id,
        time: body.time,
        days: JSON.stringify(body.days),
        isActive: true,
      })
      .returning();
    return c.json({ schedule: sched }, 201);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    await db
      .delete(schema.schedules)
      .where(
        and(eq(schema.schedules.id, id), eq(schema.schedules.userId, user.id))
      );
    return c.json({ success: true }, 200);
  })
  .patch("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    const body = await c.req.json();
    const [sched] = await db
      .update(schema.schedules)
      .set({
        time: body.time,
        days: body.days ? JSON.stringify(body.days) : undefined,
        isActive: body.isActive,
      })
      .where(
        and(eq(schema.schedules.id, id), eq(schema.schedules.userId, user.id))
      )
      .returning();
    return c.json({ schedule: sched }, 200);
  });

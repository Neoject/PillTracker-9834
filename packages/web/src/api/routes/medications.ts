import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth } from "../middleware/auth";

export const medications = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const meds = await db
      .select()
      .from(schema.medications)
      .where(eq(schema.medications.userId, user.id));
    return c.json({ medications: meds }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [med] = await db
      .insert(schema.medications)
      .values({
        userId: user.id,
        name: body.name,
        dosage: body.dosage,
        unit: body.unit ?? "mg",
        color: body.color ?? "#14b8a6",
        notes: body.notes ?? null,
        stockCount: body.stockCount ?? null,
      })
      .returning();
    return c.json({ medication: med }, 201);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    await db
      .delete(schema.medications)
      .where(
        and(eq(schema.medications.id, id), eq(schema.medications.userId, user.id))
      );
    return c.json({ success: true }, 200);
  })
  .patch("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    const body = await c.req.json();
    const [med] = await db
      .update(schema.medications)
      .set({
        name: body.name,
        dosage: body.dosage,
        unit: body.unit,
        color: body.color,
        notes: body.notes,
        stockCount: body.stockCount,
      })
      .where(
        and(eq(schema.medications.id, id), eq(schema.medications.userId, user.id))
      )
      .returning();
    return c.json({ medication: med }, 200);
  });

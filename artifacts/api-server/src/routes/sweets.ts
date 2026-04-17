import { Router, type IRouter } from "express";
import { eq, ilike, and } from "drizzle-orm";
import { db, sweetsTable } from "@workspace/db";
import {
  ListSweetsQueryParams,
  GetSweetParams,
  CreateSweetBody,
  UpdateSweetParams,
  UpdateSweetBody,
  DeleteSweetParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../lib/auth";

const router: IRouter = Router();

// Serialize DB row dates to ISO strings for JSON response
function serializeRow<T extends Record<string, unknown>>(row: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = v instanceof Date ? v.toISOString() : v;
  }
  return out as T;
}

function serialize<T extends Record<string, unknown>>(data: T | T[]): T | T[] {
  return Array.isArray(data) ? data.map(serializeRow) : serializeRow(data);
}

// GET /sweets - list all sweets (public)
router.get("/sweets", async (req, res): Promise<void> => {
  const query = ListSweetsQueryParams.safeParse(req.query);
  const { search, category, featured } = query.success ? query.data : {};

  const conditions = [];
  if (search) conditions.push(ilike(sweetsTable.name, `%${search}%`));
  if (category) conditions.push(eq(sweetsTable.category, category));
  if (featured === "true") conditions.push(eq(sweetsTable.featured, true));

  const sweets =
    conditions.length > 0
      ? await db.select().from(sweetsTable).where(and(...conditions)).orderBy(sweetsTable.name)
      : await db.select().from(sweetsTable).orderBy(sweetsTable.name);

  res.json(serialize(sweets));
});

// GET /sweets/featured - featured sweets for homepage
router.get("/sweets/featured", async (_req, res): Promise<void> => {
  const sweets = await db
    .select()
    .from(sweetsTable)
    .where(eq(sweetsTable.featured, true))
    .limit(8);
  res.json(serialize(sweets));
});

// GET /sweets/categories - all unique categories
router.get("/sweets/categories", async (_req, res): Promise<void> => {
  const results = await db
    .selectDistinct({ category: sweetsTable.category })
    .from(sweetsTable)
    .orderBy(sweetsTable.category);
  const categories = results.map((r) => r.category);
  res.json(categories);
});

// GET /sweets/:id - single sweet
router.get("/sweets/:id", async (req, res): Promise<void> => {
  const params = GetSweetParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [sweet] = await db.select().from(sweetsTable).where(eq(sweetsTable.id, params.data.id));
  if (!sweet) {
    res.status(404).json({ error: "Sweet not found" });
    return;
  }
  res.json(serializeRow(sweet));
});

// POST /admin/sweets - create sweet (admin)
router.post("/admin/sweets", requireAdmin, async (req, res): Promise<void> => {
  const body = CreateSweetBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [sweet] = await db
    .insert(sweetsTable)
    .values({
      name: body.data.name,
      description: body.data.description,
      price: body.data.price,
      imageUrl: body.data.imageUrl ?? null,
      category: body.data.category,
      inStock: body.data.inStock ?? true,
      featured: body.data.featured ?? false,
    })
    .returning();
  res.status(201).json(serializeRow(sweet));
});

// PATCH /admin/sweets/:id - update sweet (admin)
router.patch("/admin/sweets/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateSweetParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateSweetBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [sweet] = await db
    .update(sweetsTable)
    .set({
      ...(body.data.name !== undefined && { name: body.data.name }),
      ...(body.data.description !== undefined && { description: body.data.description }),
      ...(body.data.price !== undefined && { price: body.data.price }),
      ...(body.data.imageUrl !== undefined && { imageUrl: body.data.imageUrl }),
      ...(body.data.category !== undefined && { category: body.data.category }),
      ...(body.data.inStock !== undefined && { inStock: body.data.inStock }),
      ...(body.data.featured !== undefined && { featured: body.data.featured }),
    })
    .where(eq(sweetsTable.id, params.data.id))
    .returning();
  if (!sweet) {
    res.status(404).json({ error: "Sweet not found" });
    return;
  }
  res.json(serializeRow(sweet));
});

// DELETE /admin/sweets/:id - delete sweet (admin)
router.delete("/admin/sweets/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteSweetParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db
    .delete(sweetsTable)
    .where(eq(sweetsTable.id, params.data.id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Sweet not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;

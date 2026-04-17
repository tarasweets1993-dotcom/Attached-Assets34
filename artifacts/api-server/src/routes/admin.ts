import { Router, type IRouter } from "express";
import { eq, count, sum } from "drizzle-orm";
import { db, adminsTable, ordersTable, sweetsTable } from "@workspace/db";
import bcrypt from "bcryptjs";
import { AdminLoginBody } from "@workspace/api-zod";
import { signAdminToken, requireAdmin } from "../lib/auth";
import type { AdminPayload } from "../lib/auth";
import type { Request } from "express";

const router: IRouter = Router();

function serializeRow<T extends Record<string, unknown>>(row: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = v instanceof Date ? v.toISOString() : v;
  }
  return out as T;
}

// POST /admin/login
router.post("/admin/login", async (req, res): Promise<void> => {
  try {
    const body = AdminLoginBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const [admin] = await db
      .select()
      .from(adminsTable)
      .where(eq(adminsTable.email, body.data.email));

    if (!admin) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const valid = await bcrypt.compare(body.data.password, admin.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = signAdminToken({ email: admin.email, role: admin.role });
    res.json({
      token,
      admin: { email: admin.email, role: admin.role },
    });
  } catch (err) {
    console.error("POST /admin/login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/me - verify JWT and return admin info
router.get("/admin/me", requireAdmin, async (req, res): Promise<void> => {
  try {
    const admin = (req as Request & { admin: AdminPayload }).admin;
    res.json({ email: admin.email, role: admin.role });
  } catch (err) {
    console.error("GET /admin/me error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/stats - dashboard stats
router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  try {
    const [totalOrdersResult] = await db.select({ count: count() }).from(ordersTable);
    const [totalRevenueResult] = await db.select({ total: sum(ordersTable.totalPrice) }).from(ordersTable);
    const [pendingResult] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(eq(ordersTable.status, "Pending"));
    const [preparingResult] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(eq(ordersTable.status, "Preparing"));
    const [deliveredResult] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(eq(ordersTable.status, "Delivered"));
    const [sweetsCountResult] = await db.select({ count: count() }).from(sweetsTable);

    const recentOrders = await db
      .select()
      .from(ordersTable)
      .orderBy(ordersTable.createdAt)
      .limit(10);

    res.json({
      totalOrders: totalOrdersResult?.count ?? 0,
      totalRevenue: parseFloat(String(totalRevenueResult?.total ?? 0)),
      pendingOrders: pendingResult?.count ?? 0,
      preparingOrders: preparingResult?.count ?? 0,
      deliveredOrders: deliveredResult?.count ?? 0,
      totalSweets: sweetsCountResult?.count ?? 0,
      recentOrders: recentOrders.map(serializeRow),
    });
  } catch (err) {
    console.error("GET /admin/stats error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

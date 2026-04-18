import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable } from "@workspace/db";
import {
  PlaceOrderBody,
  ListAdminOrdersQueryParams,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
} from "@workspace/api-zod";
import { requireAdmin } from "../lib/auth";
import { sendOrderConfirmationEmail } from "../lib/email";
import { sendOrderSms, sendStatusUpdateSms } from "../lib/sms";

const router: IRouter = Router();

function serializeRow<T extends Record<string, unknown>>(row: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = v instanceof Date ? v.toISOString() : v;
  }
  return out as T;
}

function generateOrderId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "TS-";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// POST /orders - place a new order
router.post("/orders", async (req, res): Promise<void> => {
  try {
    const body = PlaceOrderBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const { customerName, customerPhone, customerEmail, customerAddress, items } = body.data;

    if (!items || items.length === 0) {
      res.status(400).json({ error: "Order must contain at least one item" });
      return;
    }

    const FREE_DELIVERY_THRESHOLD = 599;
    const DELIVERY_CHARGE = 10;
    const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryCharge = itemsTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const totalPrice = itemsTotal + deliveryCharge;
    const orderId = generateOrderId();

    const [order] = await db
      .insert(ordersTable)
      .values({
        orderId,
        customerName,
        customerPhone,
        customerEmail: customerEmail ?? null,
        customerAddress,
        items: JSON.stringify(items),
        totalPrice,
        status: "Pending",
      })
      .returning();

    if (!order) {
      res.status(500).json({ error: "Failed to create order" });
      return;
    }

    // Fire and forget notifications
    sendOrderConfirmationEmail({
      orderId,
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      items,
      totalPrice,
      deliveryCharge,
    }).catch(() => {});

    sendOrderSms(customerPhone, customerName, orderId, totalPrice).catch(() => {});

    res.status(201).json(serializeRow(order));
  } catch (err) {
    console.error("POST /orders error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /orders/:orderId - get order status (public)
router.get("/orders/:orderId", async (req, res): Promise<void> => {
  try {
    const raw = Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;
    if (!raw) {
      res.status(400).json({ error: "Order ID is required" });
      return;
    }
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.orderId, raw));
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    res.json(serializeRow(order));
  } catch (err) {
    console.error("GET /orders/:orderId error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/orders - list all orders (admin)
router.get("/admin/orders", requireAdmin, async (req, res): Promise<void> => {
  try {
    const query = ListAdminOrdersQueryParams.safeParse(req.query);
    const status = query.success ? query.data.status : undefined;

    const orders = status
      ? await db.select().from(ordersTable).where(eq(ordersTable.status, status)).orderBy(ordersTable.createdAt)
      : await db.select().from(ordersTable).orderBy(ordersTable.createdAt);

    res.json(orders.map(serializeRow));
  } catch (err) {
    console.error("GET /admin/orders error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /admin/orders/:id/status - update order status (admin)
router.patch("/admin/orders/:id/status", requireAdmin, async (req, res): Promise<void> => {
  try {
    const params = UpdateOrderStatusParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const body = UpdateOrderStatusBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }
    const [order] = await db
      .update(ordersTable)
      .set({ status: body.data.status })
      .where(eq(ordersTable.id, params.data.id))
      .returning();
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    // Fire-and-forget SMS to customer on Preparing or Delivered
    sendStatusUpdateSms(
      order.customerPhone,
      order.customerName,
      order.orderId,
      body.data.status
    ).catch(() => {});

    res.json(serializeRow(order));
  } catch (err) {
    console.error("PATCH /admin/orders/:id/status error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

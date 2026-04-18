import twilio from "twilio";
import { logger } from "./logger";

let client: ReturnType<typeof twilio> | null = null;

function getClient() {
  if (!client && process.env.TWILIO_SID && process.env.TWILIO_AUTH_TOKEN) {
    client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return client;
}

function normalizePhone(phone: string): string {
  let p = phone.replace(/\s/g, "").replace(/-/g, "");
  if (!p.startsWith("+")) {
    p = "+91" + p;
  }
  return p;
}

// Sent when a new order is placed
export async function sendOrderSms(
  toPhone: string,
  customerName: string,
  orderId: string,
  totalPrice: number
): Promise<void> {
  const twilioClient = getClient();
  if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
    logger.warn("Twilio not configured, skipping order confirmation SMS");
    return;
  }

  try {
    await twilioClient.messages.create({
      body: `Hi ${customerName}, your order #${orderId} is confirmed at Tara Sweets! Total: Rs.${totalPrice.toFixed(2)}. We will SMS you when it is being prepared. - Tara Sweets`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: normalizePhone(toPhone),
    });
    logger.info({ orderId, phone: toPhone }, "Order confirmation SMS sent");
  } catch (err) {
    logger.warn({ err, orderId }, "Failed to send order confirmation SMS");
  }
}

// Sent when admin changes order status to Preparing or Delivered
export async function sendStatusUpdateSms(
  toPhone: string,
  customerName: string,
  orderId: string,
  newStatus: string
): Promise<void> {
  const twilioClient = getClient();
  if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
    logger.warn("Twilio not configured, skipping status update SMS");
    return;
  }

  let message: string;

  if (newStatus === "Preparing") {
    message = `Hi ${customerName}, great news! Your Tara Sweets order #${orderId} is now being prepared with fresh ingredients. We will let you know when it is out for delivery. - Tara Sweets`;
  } else if (newStatus === "Delivered") {
    message = `Hi ${customerName}, your Tara Sweets order #${orderId} has been delivered! Thank you for choosing us. Enjoy your sweets! - Tara Sweets`;
  } else {
    // No SMS for other statuses (e.g. reverting to Pending)
    return;
  }

  try {
    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: normalizePhone(toPhone),
    });
    logger.info({ orderId, phone: toPhone, status: newStatus }, "Status update SMS sent");
  } catch (err) {
    logger.warn({ err, orderId, newStatus }, "Failed to send status update SMS");
  }
}

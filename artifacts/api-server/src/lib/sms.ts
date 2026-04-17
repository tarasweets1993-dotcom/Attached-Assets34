import twilio from "twilio";
import { logger } from "./logger";

let client: ReturnType<typeof twilio> | null = null;

function getClient() {
  if (!client && process.env.TWILIO_SID && process.env.TWILIO_AUTH_TOKEN) {
    client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return client;
}

export async function sendOrderSms(
  toPhone: string,
  customerName: string,
  orderId: string,
  totalPrice: number
): Promise<void> {
  const twilioClient = getClient();
  if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
    logger.warn("Twilio not configured, skipping SMS");
    return;
  }

  // Normalize phone — add country code if needed
  let phone = toPhone.replace(/\s/g, "").replace(/-/g, "");
  if (!phone.startsWith("+")) {
    phone = "+91" + phone; // Default India country code
  }

  try {
    await twilioClient.messages.create({
      body: `Hi ${customerName}, your order #${orderId} is confirmed from Tara Sweets. Total: ₹${totalPrice.toFixed(2)}. We will notify you when it is ready!`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
    logger.info({ orderId, phone }, "SMS sent successfully");
  } catch (err) {
    logger.warn({ err, orderId }, "Failed to send SMS");
  }
}

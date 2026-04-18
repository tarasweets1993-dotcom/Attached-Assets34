import nodemailer from "nodemailer";
import { logger } from "./logger";

const BUSINESS_EMAIL = "tarasweets1993@gmail.com";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress: string;
  items: Array<{ sweetName: string; quantity: number; price: number }>;
  totalPrice: number;
  deliveryCharge?: number;
}

function buildAdminOrderHtml(data: OrderEmailData): string {
  const itemRows = data.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5d5b5;">${item.sweetName}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5d5b5;text-align:center;">${item.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5d5b5;text-align:right;">&#8377;${(item.price * item.quantity).toFixed(2)}</td>
        </tr>`
    )
    .join("");

  return `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#fdf8f0;border:1px solid #d4a84b;border-radius:8px;overflow:hidden;">
      <div style="background:#8b4513;padding:24px;text-align:center;">
        <h1 style="color:#fdf8f0;margin:0;font-size:28px;letter-spacing:2px;">Tara Sweets</h1>
        <p style="color:#d4a84b;margin:4px 0 0;font-size:13px;letter-spacing:1px;">NEW ORDER RECEIVED</p>
      </div>
      <div style="padding:32px;">
        <h2 style="color:#8b4513;font-size:20px;margin-top:0;">New Order: ${data.orderId}</h2>
        <div style="background:#fff8ec;border:1px solid #e5d5b5;border-radius:6px;padding:16px;margin:20px 0;">
          <p style="margin:0;color:#8b4513;font-weight:bold;font-size:15px;">Customer Details</p>
          <p style="margin:8px 0 0;color:#5a3a1a;"><strong>Name:</strong> ${data.customerName}</p>
          <p style="margin:4px 0 0;color:#5a3a1a;"><strong>Phone:</strong> ${data.customerPhone}</p>
          ${data.customerEmail ? `<p style="margin:4px 0 0;color:#5a3a1a;"><strong>Email:</strong> ${data.customerEmail}</p>` : ""}
          <p style="margin:4px 0 0;color:#5a3a1a;"><strong>Address:</strong> ${data.customerAddress}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr style="background:#8b4513;color:#fdf8f0;">
              <th style="padding:10px 12px;text-align:left;">Item</th>
              <th style="padding:10px 12px;text-align:center;">Qty</th>
              <th style="padding:10px 12px;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
          <tfoot>
            ${(data.deliveryCharge !== undefined) ? `
            <tr>
              <td colspan="2" style="padding:8px 12px;color:#5a3a1a;font-size:13px;">Subtotal</td>
              <td style="padding:8px 12px;color:#5a3a1a;text-align:right;font-size:13px;">&#8377;${(data.totalPrice - (data.deliveryCharge ?? 0)).toFixed(2)}</td>
            </tr>
            <tr>
              <td colspan="2" style="padding:8px 12px;color:#5a3a1a;font-size:13px;">Delivery</td>
              <td style="padding:8px 12px;text-align:right;font-size:13px;color:${data.deliveryCharge === 0 ? '#16a34a' : '#5a3a1a'};">${data.deliveryCharge === 0 ? 'FREE' : '&#8377;' + data.deliveryCharge.toFixed(2)}</td>
            </tr>` : ''}
            <tr>
              <td colspan="2" style="padding:12px;font-weight:bold;color:#8b4513;">Total</td>
              <td style="padding:12px;font-weight:bold;color:#8b4513;text-align:right;">&#8377;${data.totalPrice.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
        <p style="color:#5a3a1a;margin-top:20px;font-size:13px;">Log in to the admin panel to update the order status.</p>
      </div>
      <div style="background:#8b4513;padding:12px;text-align:center;">
        <p style="color:#d4a84b;margin:0;font-size:12px;">tarasweets1993@gmail.com</p>
      </div>
    </div>
  `;
}

function buildCustomerOrderHtml(data: OrderEmailData): string {
  const itemRows = data.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5d5b5;">${item.sweetName}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5d5b5;text-align:center;">${item.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5d5b5;text-align:right;">&#8377;${(item.price * item.quantity).toFixed(2)}</td>
        </tr>`
    )
    .join("");

  return `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#fdf8f0;border:1px solid #d4a84b;border-radius:8px;overflow:hidden;">
      <div style="background:#8b4513;padding:24px;text-align:center;">
        <h1 style="color:#fdf8f0;margin:0;font-size:28px;letter-spacing:2px;">Tara Sweets</h1>
        <p style="color:#d4a84b;margin:4px 0 0;font-size:13px;letter-spacing:1px;">Est. 1993 — Authentic Indian Sweets</p>
      </div>
      <div style="padding:32px;">
        <h2 style="color:#8b4513;font-size:20px;margin-top:0;">Your Order is Confirmed!</h2>
        <p style="color:#5a3a1a;">Dear ${data.customerName},</p>
        <p style="color:#5a3a1a;">Thank you for your order. We are preparing your sweets with love and care. Your order will be delivered to Thiriya or Mohanpur area.</p>
        <div style="background:#fff8ec;border:1px solid #e5d5b5;border-radius:6px;padding:16px;margin:20px 0;">
          <p style="margin:0;color:#8b4513;font-weight:bold;">Order ID: ${data.orderId}</p>
          <p style="margin:4px 0 0;color:#6b4226;font-size:13px;">Delivery to: ${data.customerAddress}</p>
          <p style="margin:4px 0 0;color:#6b4226;font-size:13px;">Phone: ${data.customerPhone}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr style="background:#8b4513;color:#fdf8f0;">
              <th style="padding:10px 12px;text-align:left;">Item</th>
              <th style="padding:10px 12px;text-align:center;">Qty</th>
              <th style="padding:10px 12px;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
          <tfoot>
            ${(data.deliveryCharge !== undefined) ? `
            <tr>
              <td colspan="2" style="padding:8px 12px;color:#5a3a1a;font-size:13px;">Subtotal</td>
              <td style="padding:8px 12px;color:#5a3a1a;text-align:right;font-size:13px;">&#8377;${(data.totalPrice - (data.deliveryCharge ?? 0)).toFixed(2)}</td>
            </tr>
            <tr>
              <td colspan="2" style="padding:8px 12px;color:#5a3a1a;font-size:13px;">Delivery</td>
              <td style="padding:8px 12px;text-align:right;font-size:13px;color:${data.deliveryCharge === 0 ? '#16a34a' : '#5a3a1a'};">${data.deliveryCharge === 0 ? 'FREE' : '&#8377;' + data.deliveryCharge.toFixed(2)}</td>
            </tr>` : ''}
            <tr>
              <td colspan="2" style="padding:12px;font-weight:bold;color:#8b4513;">Total</td>
              <td style="padding:12px;font-weight:bold;color:#8b4513;text-align:right;">&#8377;${data.totalPrice.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
        <p style="color:#5a3a1a;margin-top:20px;">Payment is collected upon delivery. We accept cash and UPI.</p>
        <p style="color:#5a3a1a;">To track your order, use Order ID <strong>${data.orderId}</strong> on our website.</p>
        <p style="color:#5a3a1a;">With sweetness,<br/><strong>The Tara Sweets Team</strong></p>
      </div>
      <div style="background:#8b4513;padding:12px;text-align:center;">
        <p style="color:#d4a84b;margin:0;font-size:12px;">tarasweets1993@gmail.com | Nariwal Adda, Thriya Road, Bareilly</p>
      </div>
    </div>
  `;
}

export async function sendOrderConfirmationEmail(data: OrderEmailData): Promise<void> {
  // 1. Send notification to admin (business)
  try {
    await transporter.sendMail({
      from: `"Tara Sweets Orders" <${process.env.EMAIL_USER}>`,
      to: BUSINESS_EMAIL,
      subject: `New Order ${data.orderId} — ₹${data.totalPrice.toFixed(2)} from ${data.customerName}`,
      html: buildAdminOrderHtml(data),
    });
    logger.info({ orderId: data.orderId }, "Admin order email sent");
  } catch (err) {
    logger.warn({ err }, "Failed to send admin order email");
  }

  // 2. Send confirmation to customer (only if email provided)
  if (data.customerEmail) {
    try {
      await transporter.sendMail({
        from: `"Tara Sweets" <${process.env.EMAIL_USER}>`,
        to: data.customerEmail,
        subject: `Order Confirmed - ${data.orderId} | Tara Sweets`,
        html: buildCustomerOrderHtml(data),
      });
      logger.info({ orderId: data.orderId, to: data.customerEmail }, "Customer confirmation email sent");
    } catch (err) {
      logger.warn({ err }, "Failed to send customer confirmation email");
    }
  }
}

export async function sendContactEmail(name: string, email: string, message: string): Promise<void> {
  // Forward to business
  try {
    await transporter.sendMail({
      from: `"Tara Sweets Contact" <${process.env.EMAIL_USER}>`,
      to: BUSINESS_EMAIL,
      subject: `Contact Form Message from ${name}`,
      html: `
        <div style="font-family:Georgia,serif;max-width:500px;background:#fdf8f0;padding:24px;border:1px solid #d4a84b;border-radius:8px;">
          <h2 style="color:#8b4513;">New Contact Message</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong><br/>${message.replace(/\n/g, "<br/>")}</p>
        </div>
      `,
    });
  } catch (err) {
    logger.warn({ err }, "Failed to send contact email to business");
  }

  // Auto-reply to customer
  try {
    await transporter.sendMail({
      from: `"Tara Sweets" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Thank you for contacting Tara Sweets",
      html: `
        <div style="font-family:Georgia,serif;max-width:500px;background:#fdf8f0;padding:24px;border:1px solid #d4a84b;border-radius:8px;">
          <h2 style="color:#8b4513;">Thank You, ${name}!</h2>
          <p style="color:#5a3a1a;">Thank you for contacting Tara Sweets. We have received your message and will get back to you soon.</p>
          <p style="color:#5a3a1a;">With warmth,<br/><strong>The Tara Sweets Team</strong></p>
        </div>
      `,
    });
  } catch (err) {
    logger.warn({ err }, "Failed to send auto-reply email");
  }
}

import { Router, type IRouter } from "express";
import { SendContactMessageBody } from "@workspace/api-zod";
import { sendContactEmail } from "../lib/email";

const router: IRouter = Router();

router.post("/contact", async (req, res): Promise<void> => {
  try {
    const body = SendContactMessageBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const { name, email, message } = body.data;

    sendContactEmail(name, email, message).catch(() => {});

    res.json({ message: "Thank you for contacting Tara Sweets. We will get back to you soon." });
  } catch (err) {
    console.error("POST /contact error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

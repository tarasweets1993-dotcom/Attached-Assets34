import { Router, type IRouter } from "express";
import multer from "multer";
import { uploadImageToCloudinary } from "../lib/cloudinary";
import { requireAdmin } from "../lib/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// POST /upload/image - upload to cloudinary (admin only)
router.post(
  "/upload/image",
  requireAdmin,
  upload.single("image"),
  async (req, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No image file provided" });
      return;
    }
    try {
      const result = await uploadImageToCloudinary(req.file.buffer);
      res.json(result);
    } catch (err) {
      logger.error({ err }, "Image upload failed");
      res.status(500).json({ error: "Image upload failed" });
    }
  }
);

export default router;

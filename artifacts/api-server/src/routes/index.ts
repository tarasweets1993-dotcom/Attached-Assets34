import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sweetsRouter from "./sweets";
import ordersRouter from "./orders";
import adminRouter from "./admin";
import contactRouter from "./contact";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use(sweetsRouter);
router.use(ordersRouter);
router.use(adminRouter);
router.use(contactRouter);
router.use(uploadRouter);

export default router;

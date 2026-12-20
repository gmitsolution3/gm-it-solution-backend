import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { analyticsController } from "./analytics.controller";
import { analyticsValidation } from "./analytics.validation";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("admin"),
  validateRequest(analyticsValidation.analyticsQuerySchema),
  analyticsController.getAnalytics,
);

export default router;

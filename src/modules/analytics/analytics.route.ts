import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { analyticsController } from "./analytics.controller";
import { analyticsValidation } from "./analytics.validation";

const router = Router();

router.get(
  "/",
  validateRequest(analyticsValidation.analyticsQuerySchema),
  analyticsController.getAnalytics,
);

export default router;

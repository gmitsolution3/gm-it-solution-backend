import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { leadershipMessageController } from "./leadership-message.controller";
import { leadershipMessageValidation } from "./leadership-message.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateRequest(leadershipMessageValidation.createLeadershipMessageSchema),
  leadershipMessageController.create,
);

router.get("/", leadershipMessageController.findAll);

router.get(
  "/:role",
  validateRequest(leadershipMessageValidation.leadershipRoleParamsSchema),
  leadershipMessageController.findByRole,
);

router.patch(
  "/:role",
  authenticate,
  authorize("admin"),
  validateRequest(leadershipMessageValidation.updateLeadershipMessageSchema),
  leadershipMessageController.update,
);

router.delete(
  "/:role",
  authenticate,
  authorize("admin"),
  validateRequest(leadershipMessageValidation.leadershipRoleParamsSchema),
  leadershipMessageController.remove,
);

export default router;

import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { leadershipMessageController } from "./leadership-message.controller";
import { leadershipMessageValidation } from "./leadership-message.validation";

const router = Router();

router.post(
  "/",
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
  validateRequest(leadershipMessageValidation.updateLeadershipMessageSchema),
  leadershipMessageController.update,
);

router.delete(
  "/:role",
  validateRequest(leadershipMessageValidation.leadershipRoleParamsSchema),
  leadershipMessageController.remove,
);

export default router;

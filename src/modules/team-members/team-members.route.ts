import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { teamMembersController } from "./team-members.controller";
import { teamMembersValidation } from "./team-members.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateRequest(teamMembersValidation.createTeamMemberSchema),
  teamMembersController.create,
);

router.get("/", teamMembersController.findAll);

router.get(
  "/:id",
  validateRequest(teamMembersValidation.teamMemberIdParamsSchema),
  teamMembersController.findOne,
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(teamMembersValidation.updateTeamMemberSchema),
  teamMembersController.update,
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(teamMembersValidation.teamMemberIdParamsSchema),
  teamMembersController.remove,
);

export default router;

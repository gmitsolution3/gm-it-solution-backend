import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { teamMembersController } from "./team-members.controller";
import { teamMembersValidation } from "./team-members.validation";

const router = Router();

router.post(
  "/",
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
  validateRequest(teamMembersValidation.updateTeamMemberSchema),
  teamMembersController.update,
);

router.delete(
  "/:id",
  validateRequest(teamMembersValidation.teamMemberIdParamsSchema),
  teamMembersController.remove,
);

export default router;

import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { jobPostingController } from "./job-posting.controller";
import { jobPostingValidation } from "./job-posting.validation";

const router = Router();

router.post(
  "/",
  validateRequest(jobPostingValidation.createJobPostingSchema),
  jobPostingController.create,
);

router.get("/", jobPostingController.findAll);

router.get("/active", jobPostingController.findActive);

router.get(
  "/:id",
  validateRequest(jobPostingValidation.jobPostingIdParamsSchema),
  jobPostingController.findOne,
);

router.patch(
  "/:id/toggle-status",
  validateRequest(jobPostingValidation.jobPostingIdParamsSchema),
  jobPostingController.toggleStatus,
);

router.patch(
  "/:id",
  validateRequest(jobPostingValidation.updateJobPostingSchema),
  jobPostingController.update,
);

router.delete(
  "/:id",
  validateRequest(jobPostingValidation.jobPostingIdParamsSchema),
  jobPostingController.remove,
);

export default router;

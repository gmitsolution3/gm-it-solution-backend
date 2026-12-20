import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { jobPostingController } from "./job-posting.controller";
import { jobPostingValidation } from "./job-posting.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("admin"),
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
  authenticate,
  authorize("admin"),
  validateRequest(jobPostingValidation.jobPostingIdParamsSchema),
  jobPostingController.toggleStatus,
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(jobPostingValidation.updateJobPostingSchema),
  jobPostingController.update,
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(jobPostingValidation.jobPostingIdParamsSchema),
  jobPostingController.remove,
);

export default router;

import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { jobApplicationsController } from "./job-applications.controller";
import { jobApplicationsValidation } from "./job-applications.validation";

const router = Router();

router.post(
  "/",
  validateRequest(jobApplicationsValidation.createJobApplicationSchema),
  jobApplicationsController.create,
);

router.get(
  "/",
  authenticate,
  authorize("admin"),
  jobApplicationsController.findAll,
);

router.get(
  "/job/:jobId",
  authenticate,
  authorize("admin"),
  validateRequest(jobApplicationsValidation.jobApplicationByJobParamsSchema),
  jobApplicationsController.findByJob,
);

router.get(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(jobApplicationsValidation.jobApplicationIdParamsSchema),
  jobApplicationsController.findOne,
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(jobApplicationsValidation.jobApplicationIdParamsSchema),
  jobApplicationsController.remove,
);

export default router;

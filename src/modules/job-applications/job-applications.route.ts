import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { jobApplicationsController } from "./job-applications.controller";
import { jobApplicationsValidation } from "./job-applications.validation";

const router = Router();

router.post(
  "/",
  validateRequest(jobApplicationsValidation.createJobApplicationSchema),
  jobApplicationsController.create,
);

router.get("/", jobApplicationsController.findAll);

router.get(
  "/job/:jobId",
  validateRequest(jobApplicationsValidation.jobApplicationByJobParamsSchema),
  jobApplicationsController.findByJob,
);

router.get(
  "/:id",
  validateRequest(jobApplicationsValidation.jobApplicationIdParamsSchema),
  jobApplicationsController.findOne,
);

router.delete(
  "/:id",
  validateRequest(jobApplicationsValidation.jobApplicationIdParamsSchema),
  jobApplicationsController.remove,
);

export default router;

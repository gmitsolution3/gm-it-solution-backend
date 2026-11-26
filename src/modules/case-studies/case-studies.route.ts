import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { caseStudiesController } from "./case-studies.controller";
import { caseStudiesValidation } from "./case-studies.validation";

const router = Router();

router.post(
  "/",
  validateRequest(caseStudiesValidation.createCaseStudySchema),
  caseStudiesController.create,
);

router.get("/", caseStudiesController.findAll);

router.get(
  "/:id",
  validateRequest(caseStudiesValidation.caseStudyIdParamsSchema),
  caseStudiesController.findOne,
);

router.patch(
  "/:id",
  validateRequest(caseStudiesValidation.updateCaseStudySchema),
  caseStudiesController.update,
);

router.delete(
  "/:id",
  validateRequest(caseStudiesValidation.caseStudyIdParamsSchema),
  caseStudiesController.remove,
);

export default router;

import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { portfoliosController } from "./portfolios.controller";
import { portfoliosValidation } from "./portfolios.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateRequest(portfoliosValidation.createPortfolioSchema),
  portfoliosController.create,
);

router.get("/", portfoliosController.findAll);

router.get(
  "/:id",
  validateRequest(portfoliosValidation.portfolioIdParamsSchema),
  portfoliosController.findOne,
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(portfoliosValidation.updatePortfolioSchema),
  portfoliosController.update,
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(portfoliosValidation.portfolioIdParamsSchema),
  portfoliosController.remove,
);

export default router;

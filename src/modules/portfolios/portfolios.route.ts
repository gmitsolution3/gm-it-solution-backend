import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { portfoliosController } from "./portfolios.controller";
import { portfoliosValidation } from "./portfolios.validation";

const router = Router();

router.post(
  "/",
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
  validateRequest(portfoliosValidation.updatePortfolioSchema),
  portfoliosController.update,
);

router.delete(
  "/:id",
  validateRequest(portfoliosValidation.portfolioIdParamsSchema),
  portfoliosController.remove,
);

export default router;

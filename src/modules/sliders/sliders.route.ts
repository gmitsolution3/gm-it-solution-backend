import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { slidersController } from "./sliders.controller";
import { slidersValidation } from "./sliders.validation";

const router = Router();

router.post(
  "/",
  validateRequest(slidersValidation.createSliderSchema),
  slidersController.create,
);

router.get("/", slidersController.findAll);

router.get(
  "/:id",
  validateRequest(slidersValidation.sliderIdParamsSchema),
  slidersController.findOne,
);

router.patch(
  "/:id",
  validateRequest(slidersValidation.updateSliderSchema),
  slidersController.updateOne,
);

router.delete(
  "/:id",
  validateRequest(slidersValidation.sliderIdParamsSchema),
  slidersController.deleteOne,
);

export default router;

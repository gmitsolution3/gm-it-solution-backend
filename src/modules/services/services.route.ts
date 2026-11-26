import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { servicesController } from "./services.controller";
import { servicesValidation } from "./services.validation";

const router = Router();

router.post(
  "/",
  validateRequest(servicesValidation.createServiceSchema),
  servicesController.create,
);

router.get("/", servicesController.findAll);

router.get(
  "/:id",
  validateRequest(servicesValidation.serviceIdParamsSchema),
  servicesController.findOne,
);

router.patch(
  "/:id",
  validateRequest(servicesValidation.updateServiceSchema),
  servicesController.update,
);

router.delete(
  "/:id",
  validateRequest(servicesValidation.serviceIdParamsSchema),
  servicesController.remove,
);

export default router;

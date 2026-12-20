import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { usersController } from "./users.controller";
import { usersValidation } from "./users.validation";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/", usersController.findAll);

router.patch(
  "/",
  validateRequest(usersValidation.upsertUserValidationSchema),
  usersController.upsert,
);

router.get(
  "/:email",
  validateRequest(usersValidation.userEmailParamsSchema),
  usersController.findByEmail,
);

router.patch(
  "/:email/make-admin",
  validateRequest(usersValidation.userEmailParamsSchema),
  usersController.makeAdmin,
);

router.delete(
  "/:email",
  validateRequest(usersValidation.userEmailParamsSchema),
  usersController.remove,
);

export default router;

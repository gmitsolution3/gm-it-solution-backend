import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { blogController } from "./blog.controller";
import { blogValidation } from "./blog.validation";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateRequest(blogValidation.createBlogSchema),
  blogController.create,
);

router.get("/", blogController.findAll);

router.get("/featured", blogController.findFeatured);

router.get(
  "/:id",
  validateRequest(blogValidation.blogIdParamsSchema),
  blogController.findOne,
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(blogValidation.updateBlogSchema),
  blogController.update,
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateRequest(blogValidation.blogIdParamsSchema),
  blogController.remove,
);

export default router;

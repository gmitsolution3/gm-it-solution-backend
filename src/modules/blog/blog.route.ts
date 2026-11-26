import { Router } from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { blogController } from "./blog.controller";
import { blogValidation } from "./blog.validation";

const router = Router();

router.post(
  "/",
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
  validateRequest(blogValidation.updateBlogSchema),
  blogController.update,
);

router.delete(
  "/:id",
  validateRequest(blogValidation.blogIdParamsSchema),
  blogController.remove,
);

export default router;

import { Router } from "express";
import multer from "multer";
import { uploadController } from "./upload.controller";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024, // 4MB
  },
});

const router = Router();

router.post("/", upload.single("file"), uploadController.uploadFile);

export default router;

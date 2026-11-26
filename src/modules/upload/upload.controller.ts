import { Request, Response } from "express";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { uploadService } from "./upload.service";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];
const ALLOWED_PDF_TYPE = "application/pdf";

const validateFileType = (file: Express.Multer.File): boolean => {
  return (
    ALLOWED_IMAGE_TYPES.includes(file.mimetype) ||
    file.mimetype === ALLOWED_PDF_TYPE
  );
};

const uploadFile = catchAsync(async (req: Request, res: Response) => {
  const file = req.file;

  if (!file) {
    throw new AppError(httpStatus.BAD_REQUEST, "File is required");
  }

  if (!validateFileType(file)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid file type. Supported types: images (jpg, jpeg, png, gif, webp) and PDF files",
    );
  }

  const result = await uploadService.uploadToCloudinary(file);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    data: {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      size: result.bytes,
      originalName: file.originalname,
      fileType: file.mimetype,
    },
  });
});

export const uploadController = {
  uploadFile,
};

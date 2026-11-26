import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import httpStatus from "http-status";
import streamifier from "streamifier";
import config from "../../config";
import { AppError } from "../../utils/AppError";

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

const uploadToCloudinary = async (
  file: Express.Multer.File,
): Promise<UploadApiResponse> => {
  const isImage = file.mimetype.startsWith("image/");
  const isPdf = file.mimetype === "application/pdf";
  const baseFolder = config.cloudinary.folderName;

  let uploadOptions: Record<string, unknown> = {
    folder: baseFolder,
    resource_type: "auto",
  };

  if (isImage) {
    uploadOptions = {
      ...uploadOptions,
      transformation: [{ quality: "auto" }, { fetch_format: "auto" }],
      folder: `${baseFolder}/images`,
    };
  } else if (isPdf) {
    uploadOptions = {
      ...uploadOptions,
      resource_type: "raw",
      type: "upload",
      folder: `${baseFolder}/pdfs`,
      format: "pdf",
      access_mode: "public",
      invalidate: true,
    };
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload error:", error);
          return reject(
            new AppError(httpStatus.BAD_REQUEST, "File upload failed"),
          );
        }
        resolve(result);
      },
    );

    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });
};

const deleteFromCloudinary = async (
  publicId: string,
  resourceType: "image" | "raw" = "image",
): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    throw new AppError(httpStatus.BAD_REQUEST, "Failed to delete file");
  }
};

export const uploadService = {
  uploadToCloudinary,
  deleteFromCloudinary,
};

import "dotenv/config";

export default {
  port: process.env.PORT || 9000,
  mongoURI: (process.env.DB_URI || process.env.MONGO_URI) as string,
  databaseConfig: {
    user: process.env.DB_USER || process.env.DB_USERNAME,
    pass: process.env.DB_PASSWORD,
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    folderName: process.env.CLOUDINARY_FOLDER_NAME || "uploads",
  },
};

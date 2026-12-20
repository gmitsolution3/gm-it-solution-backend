import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { uploadService } from "../upload/upload.service";
import Blog from "./blog.model";
import { TBlog, TBlogQuery } from "./blog.types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const create = async (payload: TBlog) => {
  return Blog.create(payload);
};

const findAll = async (query: TBlogQuery = {}) => {
  const filter: Record<string, any> = {};

  const search = (query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { title: regex },
      { excerpt: regex },
      { category: regex },
      { author: regex },
    ];
  }

  const category = (query.category || "").trim();
  if (category && category !== "all") {
    filter.category = category;
  }

  const hasPagination =
    query.page !== undefined || query.limit !== undefined;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = hasPagination
    ? Math.min(100, Math.max(1, Number(query.limit) || 10))
    : 0;

  const [total, categories] = await Promise.all([
    Blog.countDocuments(filter),
    Blog.distinct("category"),
  ]);

  const sortParam = (query.sort || "newest").trim().toLowerCase();
  const sortOrder: Record<string, 1 | -1> =
    sortParam === "oldest"
      ? { createdAt: 1 }
      : sortParam === "title-asc"
        ? { title: 1 }
        : sortParam === "title-desc"
          ? { title: -1 }
          : { createdAt: -1 };

  const dataQuery = Blog.find(filter).sort(sortOrder);
  if (hasPagination) {
    dataQuery.skip((page - 1) * limit).limit(limit);
  }

  const data = await dataQuery;
  const effectiveLimit = hasPagination ? limit : total || 1;
  const totalPages = hasPagination
    ? Math.max(1, Math.ceil(total / limit))
    : 1;

  return {
    data,
    meta: {
      page: hasPagination ? page : 1,
      limit: effectiveLimit,
      total,
      totalPages,
      categories: (categories as string[]).filter(Boolean).sort(),
    },
  };
};

const findFeatured = async () => {
  return Blog.find({ featured: true }).sort({ createdAt: -1 });
};

const findOne = async (id: string) => {
  const blog = await Blog.findById(id);

  if (!blog) {
    throw new AppError(httpStatus.NOT_FOUND, "Blog not found");
  }

  return blog;
};

const update = async (id: string, payload: Partial<TBlog>) => {
  const existingBlog = await Blog.findById(id);

  if (!existingBlog) {
    throw new AppError(httpStatus.NOT_FOUND, "Blog not found");
  }

  const updated = await Blog.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (
    existingBlog.imagePublicId &&
    payload.imagePublicId !== undefined &&
    payload.imagePublicId !== existingBlog.imagePublicId
  ) {
    await uploadService
      .deleteFromCloudinary(existingBlog.imagePublicId, "image")
      .catch((err) => {
        console.error("Failed to delete old blog image:", err);
      });
  }

  return updated;
};

const remove = async (id: string) => {
  const deleted = await Blog.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Blog not found");
  }

  if (deleted.imagePublicId) {
    await uploadService
      .deleteFromCloudinary(deleted.imagePublicId, "image")
      .catch((err) => {
        console.error("Failed to delete blog image from Cloudinary:", err);
      });
  }

  return deleted;
};

export const blogService = {
  create,
  findAll,
  findFeatured,
  findOne,
  update,
  remove,
};

import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import Blog from "./blog.model";
import { TBlog } from "./blog.types";

const create = async (payload: TBlog) => {
  return Blog.create(payload);
};

const findAll = async () => {
  return Blog.find().sort({ createdAt: 1 });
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
  const updated = await Blog.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError(httpStatus.NOT_FOUND, "Blog not found");
  }

  return updated;
};

const remove = async (id: string) => {
  const deleted = await Blog.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Blog not found");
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

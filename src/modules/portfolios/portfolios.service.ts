import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { uploadService } from "../upload/upload.service";
import Portfolio from "./portfolios.model";
import { TPortfolio, TPortfolioQuery } from "./portfolios.types";

const MAX_FEATURED_PORTFOLIOS = 6;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const create = async (payload: TPortfolio) => {
  if (payload.featured) {
    const featuredCount = await Portfolio.countDocuments({ featured: true });
    if (featuredCount >= MAX_FEATURED_PORTFOLIOS) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Maximum ${MAX_FEATURED_PORTFOLIOS} portfolios can be featured at a time.`,
      );
    }
  }

  return Portfolio.create(payload);
};

const findAll = async (query: TPortfolioQuery = {}) => {
  const filter: Record<string, any> = {};

  const search = (query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { url: regex },
    ];
  }

  const category = (query.category || "").trim();
  if (category && category !== "all") {
    filter.category = category;
  }

  const featured = (query.featured || "").trim().toLowerCase();
  if (featured === "true" || featured === "featured") {
    filter.featured = true;
  } else if (
    featured === "false" ||
    featured === "non-featured" ||
    featured === "not-featured"
  ) {
    filter.featured = { $ne: true };
  }

  const hasPagination =
    query.page !== undefined || query.limit !== undefined;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = hasPagination
    ? Math.min(100, Math.max(1, Number(query.limit) || 10))
    : 0;

  const [total, categories, featuredCount] = await Promise.all([
    Portfolio.countDocuments(filter),
    Portfolio.distinct("category"),
    Portfolio.countDocuments({ featured: true }),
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

  const dataQuery = Portfolio.find(filter).sort(sortOrder);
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
      featuredCount,
    },
  };
};

const findOne = async (id: string) => {
  const portfolio = await Portfolio.findOne({ _id: id });

  if (!portfolio) {
    throw new AppError(httpStatus.NOT_FOUND, "Portfolio not found!");
  }

  return portfolio;
};

const update = async (id: string, payload: Partial<TPortfolio>) => {
  const existingPortfolio = await Portfolio.findById(id);

  if (!existingPortfolio) {
    throw new AppError(httpStatus.NOT_FOUND, "Portfolio not found!");
  }

  if (payload.featured === true && !existingPortfolio.featured) {
    const featuredCount = await Portfolio.countDocuments({ featured: true });
    if (featuredCount >= MAX_FEATURED_PORTFOLIOS) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Maximum ${MAX_FEATURED_PORTFOLIOS} portfolios can be featured at a time. Remove one from featured first.`,
      );
    }
  }

  const updatedPortfolio = await Portfolio.findByIdAndUpdate(
    id,
    payload,
    {
      new: true,
      runValidators: true,
    },
  );

  if (
    existingPortfolio.imagePublicId &&
    payload.imagePublicId !== undefined &&
    payload.imagePublicId !== existingPortfolio.imagePublicId
  ) {
    await uploadService
      .deleteFromCloudinary(existingPortfolio.imagePublicId, "image")
      .catch((err) => {
        console.error("Failed to delete old portfolio image:", err);
      });
  }

  return updatedPortfolio;
};

const remove = async (id: string) => {
  const deleted = await Portfolio.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Portfolio not found");
  }

  if (deleted.imagePublicId) {
    await uploadService
      .deleteFromCloudinary(deleted.imagePublicId, "image")
      .catch((err) => {
        console.error(
          "Failed to delete portfolio image from Cloudinary:",
          err,
        );
      });
  }

  return deleted;
};

export const portfoliosService = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

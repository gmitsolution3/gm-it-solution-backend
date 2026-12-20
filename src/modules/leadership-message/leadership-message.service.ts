import httpStatus from "http-status";
import { Types } from "mongoose";
import { AppError } from "../../utils/AppError";
import { uploadService } from "../upload/upload.service";
import LeadershipMessage from "./leadership-message.model";
import {
  TLeadershipMessage,
  TLeadershipMessageQuery,
} from "./leadership-message.types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const create = async (payload: TLeadershipMessage) => {
  const exists = await LeadershipMessage.findOne({ role: payload.role });

  if (exists) {
    throw new AppError(
      httpStatus.CONFLICT,
      `${payload.role} message already exists`,
    );
  }

  return LeadershipMessage.create(payload);
};

const findAll = async (query: TLeadershipMessageQuery = {}) => {
  const filter: Record<string, any> = {};

  const search = (query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ role: regex }, { quote: regex }, { message: regex }];
  }

  const role = (query.role || "").trim().toLowerCase();
  if (role && role !== "all") {
    filter.role = role;
  }

  const hasPagination =
    query.page !== undefined || query.limit !== undefined;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = hasPagination
    ? Math.min(100, Math.max(1, Number(query.limit) || 10))
    : 0;

  const [total, roles, withVideoCount] = await Promise.all([
    LeadershipMessage.countDocuments(filter),
    LeadershipMessage.distinct("role"),
    LeadershipMessage.countDocuments({
      videoUrl: { $exists: true, $nin: ["", null] },
    }),
  ]);

  const sortParam = (query.sort || "newest").trim().toLowerCase();
  const sortOrder: Record<string, 1 | -1> =
    sortParam === "oldest"
      ? { createdAt: 1 }
      : sortParam === "role-asc"
        ? { role: 1 }
        : sortParam === "role-desc"
          ? { role: -1 }
          : { createdAt: -1 };

  const dataQuery = LeadershipMessage.find(filter).sort(sortOrder);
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
      roles: (roles as string[]).filter(Boolean).sort(),
      withVideoCount,
    },
  };
};

const findByRole = async (role: string) => {
  const filter: Record<string, unknown> = { role };
  const doc = await LeadershipMessage.findOne(filter);

  if (!doc) {
    throw new AppError(httpStatus.NOT_FOUND, "Message not found");
  }

  return doc;
};

const updateByRole = async (
  roleOrId: string,
  payload: Partial<TLeadershipMessage>,
) => {
  const filter: Record<string, unknown> = Types.ObjectId.isValid(roleOrId)
    ? { _id: roleOrId }
    : { role: roleOrId };

  const existing = await LeadershipMessage.findOne(filter);

  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, "Message not found");
  }

  const updated = await LeadershipMessage.findOneAndUpdate(filter, payload, {
    new: true,
    runValidators: true,
  });

  if (
    existing.imagePublicId &&
    payload.imagePublicId !== undefined &&
    payload.imagePublicId !== existing.imagePublicId
  ) {
    await uploadService
      .deleteFromCloudinary(existing.imagePublicId, "image")
      .catch((err) => {
        console.error("Failed to delete old leadership image:", err);
      });
  }

  return updated;
};

const removeByRole = async (roleOrId: string) => {
  const filter: Record<string, unknown> = Types.ObjectId.isValid(roleOrId)
    ? { _id: roleOrId }
    : { role: roleOrId };

  const deleted = await LeadershipMessage.findOneAndDelete(filter);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Message not found");
  }

  if (deleted.imagePublicId) {
    await uploadService
      .deleteFromCloudinary(deleted.imagePublicId, "image")
      .catch((err) => {
        console.error(
          "Failed to delete leadership image from Cloudinary:",
          err,
        );
      });
  }

  return deleted;
};

export const leadershipMessageService = {
  create,
  findAll,
  findByRole,
  updateByRole,
  removeByRole,
};

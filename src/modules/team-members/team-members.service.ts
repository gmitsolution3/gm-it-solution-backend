import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { uploadService } from "../upload/upload.service";
import TeamMember from "./team-members.model";
import { TTeamMember, TTeamMemberQuery } from "./team-members.types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const create = async (payload: TTeamMember) => {
  return TeamMember.create(payload);
};

const findAll = async (query: TTeamMemberQuery = {}) => {
  const filter: Record<string, any> = {};

  const search = (query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: regex }, { role: regex }];
  }

  const role = (query.role || "").trim();
  if (role && role !== "all") {
    filter.role = role;
  }

  const hasPagination =
    query.page !== undefined || query.limit !== undefined;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = hasPagination
    ? Math.min(100, Math.max(1, Number(query.limit) || 10))
    : 0;

  const [total, roles, withLinkedinCount] = await Promise.all([
    TeamMember.countDocuments(filter),
    TeamMember.distinct("role"),
    TeamMember.countDocuments({ linkedin: { $exists: true, $nin: ["", null] } }),
  ]);

  const sortParam = (query.sort || "newest").trim().toLowerCase();
  const sortOrder: Record<string, 1 | -1> =
    sortParam === "oldest"
      ? { createdAt: 1 }
      : sortParam === "name-asc"
        ? { name: 1 }
        : sortParam === "name-desc"
          ? { name: -1 }
          : { createdAt: -1 };

  const dataQuery = TeamMember.find(filter).sort(sortOrder);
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
      withLinkedinCount,
    },
  };
};

const findOne = async (id: string) => {
  const member = await TeamMember.findById(id);

  if (!member) {
    throw new AppError(httpStatus.NOT_FOUND, "Team member not found");
  }

  return member;
};

const update = async (id: string, payload: Partial<TTeamMember>) => {
  const existingMember = await TeamMember.findById(id);

  if (!existingMember) {
    throw new AppError(httpStatus.NOT_FOUND, "Team member not found");
  }

  const updated = await TeamMember.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (
    existingMember.imagePublicId &&
    payload.imagePublicId !== undefined &&
    payload.imagePublicId !== existingMember.imagePublicId
  ) {
    await uploadService
      .deleteFromCloudinary(existingMember.imagePublicId, "image")
      .catch((err) => {
        console.error("Failed to delete old team member image:", err);
      });
  }

  return updated;
};

const remove = async (id: string) => {
  const deleted = await TeamMember.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Team member not found");
  }

  if (deleted.imagePublicId) {
    await uploadService
      .deleteFromCloudinary(deleted.imagePublicId, "image")
      .catch((err) => {
        console.error(
          "Failed to delete team member image from Cloudinary:",
          err,
        );
      });
  }

  return deleted;
};

export const teamMembersService = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

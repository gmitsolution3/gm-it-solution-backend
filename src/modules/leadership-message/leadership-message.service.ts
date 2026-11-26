import httpStatus from "http-status";
import { Types } from "mongoose";
import { AppError } from "../../utils/AppError";
import LeadershipMessage from "./leadership-message.model";
import { TLeadershipMessage } from "./leadership-message.types";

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

const findAll = async () => {
  return LeadershipMessage.find().sort({ createdAt: -1 });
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

  const updated = await LeadershipMessage.findOneAndUpdate(filter, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError(httpStatus.NOT_FOUND, "Message not found");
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

  return deleted;
};

export const leadershipMessageService = {
  create,
  findAll,
  findByRole,
  updateByRole,
  removeByRole,
};

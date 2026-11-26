import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import TeamMember from "./team-members.model";
import { TTeamMember } from "./team-members.types";

const create = async (payload: TTeamMember) => {
  return TeamMember.create(payload);
};

const findAll = async () => {
  return TeamMember.find().sort({ createdAt: 1 });
};

const findOne = async (id: string) => {
  const member = await TeamMember.findById(id);

  if (!member) {
    throw new AppError(httpStatus.NOT_FOUND, "Team member not found");
  }

  return member;
};

const update = async (id: string, payload: Partial<TTeamMember>) => {
  const updated = await TeamMember.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError(httpStatus.NOT_FOUND, "Team member not found");
  }

  return updated;
};

const remove = async (id: string) => {
  const deleted = await TeamMember.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Team member not found");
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

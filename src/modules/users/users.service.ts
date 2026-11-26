import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import User from "./users.model";
import { TUpsertUserPayload } from "./users.types";

const findAll = async () => {
  return User.find().sort({ createdAt: -1 });
};

const upsert = async (payload: TUpsertUserPayload) => {
  const user = await User.findOneAndUpdate(
    { email: payload.email },
    {
      $set: {
        name: payload.name,
      },
      $setOnInsert: {
        role: payload.role || "user",
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    },
  );

  return user;
};

const findByEmail = async (email: string) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  return user;
};

const makeAdmin = async (email: string) => {
  const user = await User.findOneAndUpdate(
    { email },
    { role: "admin" },
    { new: true },
  );

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  return user;
};

const remove = async (email: string) => {
  const deleted = await User.findOneAndDelete({ email });

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  return deleted;
};

export const usersService = {
  findAll,
  upsert,
  findByEmail,
  makeAdmin,
  remove,
};

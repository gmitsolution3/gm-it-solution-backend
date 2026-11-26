import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import Service from "./services.model";
import { TService } from "./services.types";

const create = async (payload: TService) => {
  return Service.create(payload);
};

const findAll = async () => {
  return Service.find().sort({ createdAt: 1 });
};

const findOne = async (id: string) => {
  const service = await Service.findById(id);

  if (!service) {
    throw new AppError(httpStatus.NOT_FOUND, "Service not found");
  }

  return service;
};

const update = async (id: string, payload: Partial<TService>) => {
  const updated = await Service.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError(httpStatus.NOT_FOUND, "Service not found");
  }

  return updated;
};

const remove = async (id: string) => {
  const deleted = await Service.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Service not found");
  }

  return deleted;
};

export const servicesService = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

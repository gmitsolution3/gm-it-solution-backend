import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import Portfolio from "./portfolios.model";
import { TPortfolio } from "./portfolios.types";

const create = async (payload: TPortfolio) => {
  return Portfolio.create(payload);
};

const findAll = async () => {
  return Portfolio.find({}).sort({ createdAt: 1 });
};

const findOne = async (id: string) => {
  const portfolio = await Portfolio.findOne({ _id: id });

  if (!portfolio) {
    throw new AppError(httpStatus.NOT_FOUND, "Portfolio not found!");
  }

  return portfolio;
};

const update = async (id: string, payload: Partial<TPortfolio>) => {
  const updatedPortfolio = await Portfolio.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updatedPortfolio) {
    throw new AppError(httpStatus.NOT_FOUND, "Portfolio not found!");
  }

  return updatedPortfolio;
};

const remove = async (id: string) => {
  const deleted = await Portfolio.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Portfolio not found");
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

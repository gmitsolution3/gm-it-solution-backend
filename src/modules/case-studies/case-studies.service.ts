import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import CaseStudy from "./case-studies.model";
import { TCaseStudy } from "./case-studies.types";

const create = async (payload: TCaseStudy) => {
  return CaseStudy.create(payload);
};

const findAll = async () => {
  return CaseStudy.find().populate("portfolioId").sort({ createdAt: -1 });
};

const findOne = async (id: string) => {
  const caseStudy = await CaseStudy.findById(id).populate("portfolioId");

  if (!caseStudy) {
    throw new AppError(httpStatus.NOT_FOUND, "Case study not found");
  }

  return caseStudy;
};

const update = async (id: string, payload: Partial<TCaseStudy>) => {
  const updated = await CaseStudy.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError(httpStatus.NOT_FOUND, "Case study not found");
  }

  return updated;
};

const remove = async (id: string) => {
  const deleted = await CaseStudy.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Case study not found");
  }

  return deleted;
};

export const caseStudiesService = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

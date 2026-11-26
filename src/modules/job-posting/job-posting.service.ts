import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import JobPosting from "./job-posting.model";
import { TJobPosting } from "./job-posting.types";

const create = async (payload: TJobPosting) => {
  return JobPosting.create(payload);
};

const findAll = async () => {
  return JobPosting.find().sort({ createdAt: -1 });
};

const findActive = async () => {
  return JobPosting.find({ isActive: true }).sort({ createdAt: -1 });
};

const findOne = async (id: string) => {
  const job = await JobPosting.findById(id);

  if (!job) {
    throw new AppError(httpStatus.NOT_FOUND, "Job not found");
  }

  return job;
};

const toggleStatus = async (id: string) => {
  const job = await JobPosting.findById(id);

  if (!job) {
    throw new AppError(httpStatus.NOT_FOUND, "Job not found");
  }

  job.isActive = !job.isActive;
  return job.save();
};

const update = async (id: string, payload: Partial<TJobPosting>) => {
  const updated = await JobPosting.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError(httpStatus.NOT_FOUND, "Job not found");
  }

  return updated;
};

const remove = async (id: string) => {
  const deleted = await JobPosting.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Job not found");
  }

  return deleted;
};

export const jobPostingService = {
  create,
  findAll,
  findActive,
  findOne,
  toggleStatus,
  update,
  remove,
};

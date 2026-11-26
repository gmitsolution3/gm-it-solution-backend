import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import JobApplication from "./job-applications.model";
import { TJobApplication } from "./job-applications.types";

const create = async (payload: TJobApplication) => {
  return JobApplication.create(payload);
};

const findAll = async () => {
  return JobApplication.find()
    .populate("jobId", "title department location")
    .sort({ createdAt: -1 });
};

const findOne = async (id: string) => {
  const application = await JobApplication.findById(id).populate("jobId");

  if (!application) {
    throw new AppError(httpStatus.NOT_FOUND, "Application not found");
  }

  return application;
};

const findByJob = async (jobId: string) => {
  return JobApplication.find({ jobId })
    .sort({ createdAt: -1 })
    .populate("jobId");
};

const remove = async (id: string) => {
  const deleted = await JobApplication.findByIdAndDelete(id);

  if (!deleted) {
    throw new AppError(httpStatus.NOT_FOUND, "Application not found");
  }

  return deleted;
};

export const jobApplicationsService = {
  create,
  findAll,
  findOne,
  findByJob,
  remove,
};

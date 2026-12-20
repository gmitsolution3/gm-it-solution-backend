import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import JobApplication from "./job-applications.model";
import {
  TJobApplication,
  TJobApplicationQuery,
} from "./job-applications.types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

const findByJob = async (
  jobId: string,
  query: TJobApplicationQuery = {},
) => {
  const filter: Record<string, any> = { jobId };

  const search = (query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { fullName: regex },
      { email: regex },
      { phone: regex },
      { coverLetter: regex },
    ];
  }

  const portfolio = (query.portfolio || "").trim().toLowerCase();
  if (portfolio === "with-portfolio") {
    filter.portfolioUrl = { $exists: true, $nin: ["", null] };
  } else if (portfolio === "without-portfolio") {
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { portfolioUrl: { $exists: false } },
          { portfolioUrl: "" },
          { portfolioUrl: null },
        ],
      },
    ];
  }

  const hasPagination =
    query.page !== undefined || query.limit !== undefined;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = hasPagination
    ? Math.min(100, Math.max(1, Number(query.limit) || 10))
    : 0;

  const [total, totalForJob, withPortfolioCount] = await Promise.all([
    JobApplication.countDocuments(filter),
    JobApplication.countDocuments({ jobId }),
    JobApplication.countDocuments({
      jobId,
      portfolioUrl: { $exists: true, $nin: ["", null] },
    }),
  ]);

  const sortParam = (query.sort || "newest").trim().toLowerCase();
  const sortOrder: Record<string, 1 | -1> =
    sortParam === "oldest"
      ? { createdAt: 1 }
      : sortParam === "name-asc"
        ? { fullName: 1 }
        : sortParam === "name-desc"
          ? { fullName: -1 }
          : { createdAt: -1 };

  const dataQuery = JobApplication.find(filter)
    .sort(sortOrder)
    .populate("jobId");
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
      totalForJob,
      withPortfolioCount,
    },
  };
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

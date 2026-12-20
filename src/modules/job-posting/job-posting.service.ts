import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import JobPosting from "./job-posting.model";
import { TJobPosting, TJobPostingQuery } from "./job-posting.types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const create = async (payload: TJobPosting) => {
  return JobPosting.create(payload);
};

const findAll = async (query: TJobPostingQuery = {}) => {
  const filter: Record<string, any> = {};

  const search = (query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { title: regex },
      { department: regex },
      { location: regex },
      { employmentType: regex },
      { workplaceType: regex },
    ];
  }

  const department = (query.department || "").trim();
  if (department && department !== "all") {
    filter.department = department;
  }

  const status = (query.status || "").trim().toLowerCase();
  if (status === "active") {
    filter.isActive = true;
  } else if (status === "inactive" || status === "closed") {
    filter.isActive = false;
  }

  const hasPagination =
    query.page !== undefined || query.limit !== undefined;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = hasPagination
    ? Math.min(100, Math.max(1, Number(query.limit) || 10))
    : 0;

  const [total, departments, activeCount] = await Promise.all([
    JobPosting.countDocuments(filter),
    JobPosting.distinct("department"),
    JobPosting.countDocuments({ isActive: true }),
  ]);

  const sortParam = (query.sort || "newest").trim().toLowerCase();
  const sortOrder: Record<string, 1 | -1> =
    sortParam === "oldest"
      ? { createdAt: 1 }
      : sortParam === "title-asc"
        ? { title: 1 }
        : sortParam === "title-desc"
          ? { title: -1 }
          : sortParam === "deadline"
            ? { applicationDeadline: 1 }
            : { createdAt: -1 };

  const dataQuery = JobPosting.find(filter).sort(sortOrder);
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
      departments: (departments as string[]).filter(Boolean).sort(),
      activeCount,
    },
  };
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

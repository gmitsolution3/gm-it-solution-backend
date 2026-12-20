import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { jobPostingService } from "./job-posting.service";
import { TJobPostingQuery } from "./job-posting.types";

const create = catchAsync(async (req: Request, res: Response) => {
  const data = await jobPostingService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Job created successfully",
    data,
  });
});

const findAll = catchAsync(async (req: Request, res: Response) => {
  const result = await jobPostingService.findAll(
    req.query as TJobPostingQuery,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    meta: result.meta,
    data: result.data,
  });
});

const findActive = catchAsync(async (_req: Request, res: Response) => {
  const data = await jobPostingService.findActive();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const data = await jobPostingService.findOne(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const toggleStatus = catchAsync(async (req: Request, res: Response) => {
  const data = await jobPostingService.toggleStatus(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Job ${data.isActive ? "activated" : "deactivated"} successfully`,
    data,
  });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const data = await jobPostingService.update(
    req.params.id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Job updated successfully",
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await jobPostingService.remove(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Job deleted successfully",
    data,
  });
});

export const jobPostingController = {
  create,
  findAll,
  findActive,
  findOne,
  toggleStatus,
  update,
  remove,
};

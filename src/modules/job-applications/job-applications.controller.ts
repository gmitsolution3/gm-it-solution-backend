import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { jobApplicationsService } from "./job-applications.service";

const create = catchAsync(async (req: Request, res: Response) => {
  const data = await jobApplicationsService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Application submitted successfully",
    data,
  });
});

const findAll = catchAsync(async (_req: Request, res: Response) => {
  const data = await jobApplicationsService.findAll();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const findByJob = catchAsync(async (req: Request, res: Response) => {
  const data = await jobApplicationsService.findByJob(
    req.params.jobId as string,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const data = await jobApplicationsService.findOne(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await jobApplicationsService.remove(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Application deleted successfully",
    data,
  });
});

export const jobApplicationsController = {
  create,
  findAll,
  findByJob,
  findOne,
  remove,
};

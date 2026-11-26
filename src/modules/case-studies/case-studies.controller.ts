import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { caseStudiesService } from "./case-studies.service";

const create = catchAsync(async (req: Request, res: Response) => {
  const data = await caseStudiesService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Case study created successfully",
    data,
  });
});

const findAll = catchAsync(async (_req: Request, res: Response) => {
  const data = await caseStudiesService.findAll();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Case studies fetched successfully",
    data,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const data = await caseStudiesService.findOne(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Case studies fetched successfully",
    data,
  });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const data = await caseStudiesService.update(
    req.params.id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Case study updated successfully",
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await caseStudiesService.remove(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Case study deleted successfully",
    data,
  });
});

export const caseStudiesController = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

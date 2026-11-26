import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { servicesService } from "./services.service";

const create = catchAsync(async (req: Request, res: Response) => {
  const data = await servicesService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Service created successfully",
    data,
  });
});

const findAll = catchAsync(async (_req: Request, res: Response) => {
  const data = await servicesService.findAll();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Services fetched successfully",
    data,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const data = await servicesService.findOne(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Service fetched successfully",
    data,
  });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const data = await servicesService.update(
    req.params.id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Service updated successfully",
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await servicesService.remove(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Service deleted successfully",
    data,
  });
});

export const servicesController = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

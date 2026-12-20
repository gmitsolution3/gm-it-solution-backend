import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { blogService } from "./blog.service";
import { TBlogQuery } from "./blog.types";

const create = catchAsync(async (req: Request, res: Response) => {
  const data = await blogService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Blog created successfully",
    data,
  });
});

const findAll = catchAsync(async (req: Request, res: Response) => {
  const result = await blogService.findAll(req.query as TBlogQuery);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    meta: result.meta,
    data: result.data,
  });
});

const findFeatured = catchAsync(async (_req: Request, res: Response) => {
  const data = await blogService.findFeatured();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const data = await blogService.findOne(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const data = await blogService.update(req.params.id as string, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Blog updated successfully",
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await blogService.remove(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Blog deleted successfully",
    data,
  });
});

export const blogController = {
  create,
  findAll,
  findFeatured,
  findOne,
  update,
  remove,
};

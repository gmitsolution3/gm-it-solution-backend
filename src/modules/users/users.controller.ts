import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { usersService } from "./users.service";

const findAll = catchAsync(async (_req: Request, res: Response) => {
  const data = await usersService.findAll();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users fetched successfully",
    data,
  });
});

const upsert = catchAsync(async (req: Request, res: Response) => {
  const data = await usersService.upsert(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User upserted successfully",
    data,
  });
});

const findByEmail = catchAsync(async (req: Request, res: Response) => {
  const data = await usersService.findByEmail(req.params.email as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const makeAdmin = catchAsync(async (req: Request, res: Response) => {
  const data = await usersService.makeAdmin(req.params.email as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User promoted to admin",
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await usersService.remove(req.params.email as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User deleted successfully",
    data,
  });
});

export const usersController = {
  findAll,
  upsert,
  findByEmail,
  makeAdmin,
  remove,
};

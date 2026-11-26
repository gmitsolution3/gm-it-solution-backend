import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { leadershipMessageService } from "./leadership-message.service";

const create = catchAsync(async (req: Request, res: Response) => {
  const data = await leadershipMessageService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Message created successfully",
    data,
  });
});

const findAll = catchAsync(async (_req: Request, res: Response) => {
  const data = await leadershipMessageService.findAll();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const findByRole = catchAsync(async (req: Request, res: Response) => {
  const data = await leadershipMessageService.findByRole(
    req.params.role as string,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data,
  });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const data = await leadershipMessageService.updateByRole(
    req.params.role as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Message updated successfully",
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await leadershipMessageService.removeByRole(
    req.params.role as string,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Message deleted successfully",
    data,
  });
});

export const leadershipMessageController = {
  create,
  findAll,
  findByRole,
  update,
  remove,
};

import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { teamMembersService } from "./team-members.service";
import { TTeamMemberQuery } from "./team-members.types";

const create = catchAsync(async (req: Request, res: Response) => {
  const data = await teamMembersService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Team member created successfully",
    data,
  });
});

const findAll = catchAsync(async (req: Request, res: Response) => {
  const result = await teamMembersService.findAll(
    req.query as TTeamMemberQuery,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Team members fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const data = await teamMembersService.findOne(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Team member fetched successfully",
    data,
  });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const data = await teamMembersService.update(
    req.params.id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Team member updated successfully",
    data,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const data = await teamMembersService.remove(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Team member deleted successfully",
    data,
  });
});

export const teamMembersController = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

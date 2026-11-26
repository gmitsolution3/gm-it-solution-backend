import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { slidersService } from "./sliders.service";

const create = catchAsync(async (req: Request, res: Response) => {
  const slider = await slidersService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Slider created successfully.",
    data: slider,
  });
});

const findAll = catchAsync(async (_req: Request, res: Response) => {
  const sliders = await slidersService.findAll();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "All sliders list.",
    data: sliders,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const singleSlider = await slidersService.findOne(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Slider for id-${id}`,
    data: singleSlider,
  });
});

const updateOne = catchAsync(async (req: Request, res: Response) => {
  const updatedSlider = await slidersService.updateOne(
    req.params.id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Slider updated successfully.",
    data: updatedSlider,
  });
});

const deleteOne = catchAsync(async (req: Request, res: Response) => {
  const deletedSlider = await slidersService.deleteOne(req.params.id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Slider deleted successfully.",
    data: deletedSlider,
  });
});

export const slidersController = {
  create,
  findAll,
  findOne,
  updateOne,
  deleteOne,
};

import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { portfoliosService } from "./portfolios.service";
import { TPortfolioQuery } from "./portfolios.types";

const create = catchAsync(async (req: Request, res: Response) => {
  const newPortfolio = await portfoliosService.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Portfolio created successfully.",
    data: newPortfolio,
  });
});

const findAll = catchAsync(async (req: Request, res: Response) => {
  const result = await portfoliosService.findAll(req.query as TPortfolioQuery);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "All portfolio list.",
    meta: result.meta,
    data: result.data,
  });
});

const findOne = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const singlePortfolio = await portfoliosService.findOne(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Single portfolio for id-" + id,
    data: singlePortfolio,
  });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const updatedPortfolio = await portfoliosService.update(
    req.params.id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Portfolio updated successfully.",
    data: updatedPortfolio,
  });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  const deletedPortfolio = await portfoliosService.remove(
    req.params.id as string,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Portfolio deleted successfully.",
    data: deletedPortfolio,
  });
});

export const portfoliosController = {
  create,
  findAll,
  findOne,
  update,
  remove,
};

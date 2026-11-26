import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { analyticsService } from "./analytics.service";
import { TAnalyticsQuery } from "./analytics.types";

const getAnalytics = catchAsync(async (req: Request, res: Response) => {
  const result = await analyticsService.getAnalytics(
    req.query as TAnalyticsQuery,
  );

  res.status(httpStatus.OK).json(result);
});

export const analyticsController = {
  getAnalytics,
};

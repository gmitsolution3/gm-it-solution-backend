import { z } from "zod";
import { ANALYTICS_PERIOD, ANALYTICS_TAB } from "./analytics.types";

const analyticsQuerySchema = z.object({
  query: z.object({
    tab: z
      .enum([
        ANALYTICS_TAB.OVERVIEW,
        ANALYTICS_TAB.USERS,
        ANALYTICS_TAB.SERVICES,
        ANALYTICS_TAB.PORTFOLIOS,
        ANALYTICS_TAB.CASE_STUDIES,
        ANALYTICS_TAB.TEAM,
        ANALYTICS_TAB.BLOG,
        ANALYTICS_TAB.RECRUITMENT,
        ANALYTICS_TAB.CONTENT,
        ANALYTICS_TAB.GROWTH,
      ])
      .optional(),
    from: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
    to: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
    period: z
      .enum([
        ANALYTICS_PERIOD.DAILY,
        ANALYTICS_PERIOD.WEEKLY,
        ANALYTICS_PERIOD.MONTHLY,
        ANALYTICS_PERIOD.YEARLY,
      ])
      .optional(),
  }),
});

export const analyticsValidation = {
  analyticsQuerySchema,
};

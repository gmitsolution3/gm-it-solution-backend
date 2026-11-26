export const ANALYTICS_TAB = {
  OVERVIEW: "overview",
  USERS: "users",
  SERVICES: "services",
  PORTFOLIOS: "portfolios",
  CASE_STUDIES: "case-studies",
  TEAM: "team",
  BLOG: "blog",
  RECRUITMENT: "recruitment",
  CONTENT: "content",
  GROWTH: "growth",
} as const;

export type TAnalyticsTab = (typeof ANALYTICS_TAB)[keyof typeof ANALYTICS_TAB];

export const ANALYTICS_PERIOD = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
  YEARLY: "yearly",
} as const;

export type TAnalyticsPeriod =
  (typeof ANALYTICS_PERIOD)[keyof typeof ANALYTICS_PERIOD];

export type TAnalyticsQuery = {
  tab?: TAnalyticsTab;
  from?: string;
  to?: string;
  period?: TAnalyticsPeriod;
};

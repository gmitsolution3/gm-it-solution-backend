import {
  IsDateString,
  IsEnum,
  IsOptional,
} from 'class-validator';

export enum AnalyticsTab {
  OVERVIEW = 'overview',
  USERS = 'users',
  SERVICES = 'services',
  PORTFOLIOS = 'portfolios',
  CASE_STUDIES = 'case-studies',
  TEAM = 'team',
  BLOG = 'blog',
  RECRUITMENT = 'recruitment',
  CONTENT = 'content',
  GROWTH = 'growth',
}

export enum AnalyticsPeriod {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export class AnalyticsQueryDto {
  @IsEnum(AnalyticsTab)
  @IsOptional()
  tab: AnalyticsTab = AnalyticsTab.OVERVIEW;

  @IsDateString()
  @IsOptional()
  from?: string;

  @IsDateString()
  @IsOptional()
  to?: string;

  @IsEnum(AnalyticsPeriod)
  @IsOptional()
  period: AnalyticsPeriod = AnalyticsPeriod.MONTHLY;
}
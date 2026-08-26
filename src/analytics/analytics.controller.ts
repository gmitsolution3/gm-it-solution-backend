import { Controller, Get, Query } from '@nestjs/common';

import { AnalyticsQueryDto } from './dto/analytics-query.dto';

import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get()
  async getAnalytics(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getAnalytics(query);
  }
}

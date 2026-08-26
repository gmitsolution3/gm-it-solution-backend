import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

import {
  User,
  UserSchema,
} from '../users/user.schema';

import {
  Service,
  ServiceSchema,
} from '../services/service.schema';

import {
  Portfolio,
  PortfolioSchema,
} from '../portfolios/portfolios.schema';

import {
  CaseStudy,
  CaseStudySchema,
} from '../case-studies/case-studies.schema';

import {
  TeamMember,
  TeamMemberSchema,
} from '../team-members/team-members.schema';

import {
  Blog,
  BlogSchema,
} from '../blog/blog.schema';

import {
  JobPosting,
  JobPostingSchema,
} from '../job-posting/job-posting.schema';

import {
  JobApplication,
  JobApplicationSchema,
} from '../job-applications/job-applications.schema';

import {
  LeadershipMessage,
  LeadershipMessageSchema,
} from '../leadership-message/leadership-message.schema';

import {
  Slider,
  SliderSchema,
} from '../sliders/slider.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: Service.name,
        schema: ServiceSchema,
      },
      {
        name: Portfolio.name,
        schema: PortfolioSchema,
      },
      {
        name: CaseStudy.name,
        schema: CaseStudySchema,
      },
      {
        name: TeamMember.name,
        schema: TeamMemberSchema,
      },
      {
        name: Blog.name,
        schema: BlogSchema,
      },
      {
        name: JobPosting.name,
        schema: JobPostingSchema,
      },
      {
        name: JobApplication.name,
        schema: JobApplicationSchema,
      },
      {
        name: LeadershipMessage.name,
        schema: LeadershipMessageSchema,
      },
      {
        name: Slider.name,
        schema: SliderSchema,
      },
    ]),
  ],

  controllers: [AnalyticsController],

  providers: [AnalyticsService],
})
export class AnalyticsModule {}
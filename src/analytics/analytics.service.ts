import {
  Injectable,
} from '@nestjs/common';

import {
  InjectModel,
} from '@nestjs/mongoose';

import {
  Model,
} from 'mongoose';

import {
  User,
  UserDocument,
} from '../users/user.schema';

import {
  Service,
  ServiceDocument,
} from '../services/service.schema';

import {
  Portfolio,
  TPortfolio,
} from '../portfolios/portfolios.schema';

import {
  CaseStudy,
  TCaseStudy,
} from '../case-studies/case-studies.schema';

import {
  TeamMember,
  TeamMemberDocument,
} from '../team-members/team-members.schema';

import {
  Blog,
  BlogDocument,
} from '../blog/blog.schema';

import {
  JobPosting,
  JobPostingDocument,
} from '../job-posting/job-posting.schema';

import {
  JobApplication,
  JobApplicationDocument,
} from '../job-applications/job-applications.schema';

import {
  LeadershipMessage,
  LeadershipMessageDocument,
} from '../leadership-message/leadership-message.schema';

import {
  Slider,
  TSlider,
} from '../sliders/slider.schema';

import {
  AnalyticsPeriod,
  AnalyticsQueryDto,
  AnalyticsTab,
} from './dto/analytics-query.dto';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,

    @InjectModel(Portfolio.name)
    private readonly portfolioModel: Model<TPortfolio>,

    @InjectModel(CaseStudy.name)
    private readonly caseStudyModel: Model<TCaseStudy>,

    @InjectModel(TeamMember.name)
    private readonly teamMemberModel: Model<TeamMemberDocument>,

    @InjectModel(Blog.name)
    private readonly blogModel: Model<BlogDocument>,

    @InjectModel(JobPosting.name)
    private readonly jobPostingModel: Model<JobPostingDocument>,

    @InjectModel(JobApplication.name)
    private readonly jobApplicationModel: Model<JobApplicationDocument>,

    @InjectModel(LeadershipMessage.name)
    private readonly leadershipMessageModel: Model<LeadershipMessageDocument>,

    @InjectModel(Slider.name)
    private readonly sliderModel: Model<TSlider>,
  ) {}

  async getAnalytics(query: AnalyticsQueryDto) {
    const tab = query.tab ?? AnalyticsTab.OVERVIEW;

    switch (tab) {
      case AnalyticsTab.OVERVIEW:
        return this.getOverview(query);

      case AnalyticsTab.USERS:
        return this.getUsersAnalytics(query);

      case AnalyticsTab.SERVICES:
        return this.getServicesAnalytics(query);

      case AnalyticsTab.PORTFOLIOS:
        return this.getPortfoliosAnalytics(query);

      case AnalyticsTab.CASE_STUDIES:
        return this.getCaseStudiesAnalytics(query);

      case AnalyticsTab.TEAM:
        return this.getTeamAnalytics(query);

      case AnalyticsTab.BLOG:
        return this.getBlogAnalytics(query);

      case AnalyticsTab.RECRUITMENT:
        return this.getRecruitmentAnalytics(query);

      case AnalyticsTab.CONTENT:
        return this.getContentAnalytics(query);

      case AnalyticsTab.GROWTH:
        return this.getGrowthAnalytics(query);

      default:
        return this.getOverview(query);
    }
  }

  private getDateFilter(query: AnalyticsQueryDto) {
    const filter: Record<string, any> = {};

    if (query.from || query.to) {
      filter.createdAt = {};

      if (query.from) {
        filter.createdAt.$gte = new Date(query.from);
      }

      if (query.to) {
        const to = new Date(query.to);

        // Include the complete "to" day.
        to.setHours(23, 59, 59, 999);

        filter.createdAt.$lte = to;
      }
    }

    return filter;
  }

  private async getOverview(query: AnalyticsQueryDto) {
    const dateFilter = this.getDateFilter(query);

    const [
      users,
      admins,
      services,
      portfolios,
      caseStudies,
      teamMembers,
      blogs,
      featuredBlogs,
      jobPostings,
      activeJobs,
      jobApplications,
      leadershipMessages,
      sliders,
    ] = await Promise.all([
      this.userModel.countDocuments(dateFilter),

      this.userModel.countDocuments({
        ...dateFilter,
        role: 'admin',
      }),

      this.serviceModel.countDocuments(dateFilter),

      this.portfolioModel.countDocuments(dateFilter),

      this.caseStudyModel.countDocuments(dateFilter),

      this.teamMemberModel.countDocuments(dateFilter),

      this.blogModel.countDocuments(dateFilter),

      this.blogModel.countDocuments({
        ...dateFilter,
        featured: true,
      }),

      this.jobPostingModel.countDocuments(dateFilter),

      this.jobPostingModel.countDocuments({
        ...dateFilter,
        isActive: true,
      }),

      this.jobApplicationModel.countDocuments(dateFilter),

      this.leadershipMessageModel.countDocuments(dateFilter),

      this.sliderModel.countDocuments(dateFilter),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.OVERVIEW,
      filters: this.getFilterResponse(query),
      data: {
        users: {
          total: users,
          admins,
          regularUsers: users - admins,
        },

        services: {
          total: services,
        },

        portfolios: {
          total: portfolios,
        },

        caseStudies: {
          total: caseStudies,
        },

        team: {
          total: teamMembers,
        },

        blog: {
          total: blogs,
          featured: featuredBlogs,
        },

        recruitment: {
          jobs: jobPostings,
          activeJobs,
          applications: jobApplications,
        },

        leadership: {
          total: leadershipMessages,
        },

        sliders: {
          total: sliders,
        },
      },
    };
  }

  private async getUsersAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const [
      total,
      admins,
      regularUsers,
      verified,
      unverified,
    ] = await Promise.all([
      this.userModel.countDocuments(dateFilter),

      this.userModel.countDocuments({
        ...dateFilter,
        role: 'admin',
      }),

      this.userModel.countDocuments({
        ...dateFilter,
        role: 'user',
      }),

      this.userModel.countDocuments({
        ...dateFilter,
        emailVerified: true,
      }),

      this.userModel.countDocuments({
        ...dateFilter,
        emailVerified: false,
      }),
    ]);

    const byRole = await this.userModel.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: '$role',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          role: '$_id',
          count: 1,
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    return {
      success: true,
      tab: AnalyticsTab.USERS,
      filters: this.getFilterResponse(query),
      data: {
        total,
        admins,
        regularUsers,
        verified,
        unverified,
        byRole,
      },
    };
  }

  private async getServicesAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const total = await this.serviceModel.countDocuments(
      dateFilter,
    );

    const technologies = await this.serviceModel.aggregate([
      {
        $match: dateFilter,
      },
      {
        $unwind: '$technologies',
      },
      {
        $group: {
          _id: '$technologies',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          technology: '$_id',
          count: 1,
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    return {
      success: true,
      tab: AnalyticsTab.SERVICES,
      filters: this.getFilterResponse(query),
      data: {
        total,
        technologies,
      },
    };
  }

  private async getPortfoliosAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const total = await this.portfolioModel.countDocuments(
      dateFilter,
    );

    const byCategory = await this.portfolioModel.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: '$category',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          count: 1,
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    const recent = await this.portfolioModel
      .find(dateFilter)
      .select('title category url createdAt')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return {
      success: true,
      tab: AnalyticsTab.PORTFOLIOS,
      filters: this.getFilterResponse(query),
      data: {
        total,
        byCategory,
        recent,
      },
    };
  }

  private async getCaseStudiesAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const total = await this.caseStudyModel.countDocuments(
      dateFilter,
    );

    const byPortfolio =
      await this.caseStudyModel.aggregate([
        {
          $match: dateFilter,
        },
        {
          $group: {
            _id: '$portfolioId',
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);

    const technologyUsage =
      await this.caseStudyModel.aggregate([
        {
          $match: dateFilter,
        },
        {
          $unwind: '$technologies',
        },
        {
          $group: {
            _id: '$technologies',
          count: {
              $sum: 1,
            },
          },
        },
        {
          $project: {
            _id: 0,
            technology: '$_id',
            count: 1,
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);

    return {
      success: true,
      tab: AnalyticsTab.CASE_STUDIES,
      filters: this.getFilterResponse(query),
      data: {
        total,
        byPortfolio,
        technologyUsage,
      },
    };
  }

  private async getTeamAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const total = await this.teamMemberModel.countDocuments(
      dateFilter,
    );

    const byRole = await this.teamMemberModel.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: '$role',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          role: '$_id',
          count: 1,
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    const linkedinProfiles =
      await this.teamMemberModel.countDocuments({
        ...dateFilter,
        linkedin: {
          $exists: true,
          $nin: [null, ''],
        },
      });

    return {
      success: true,
      tab: AnalyticsTab.TEAM,
      filters: this.getFilterResponse(query),
      data: {
        total,
        linkedinProfiles,
        byRole,
      },
    };
  }

  private async getBlogAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const [
      total,
      featured,
    ] = await Promise.all([
      this.blogModel.countDocuments(dateFilter),

      this.blogModel.countDocuments({
        ...dateFilter,
        featured: true,
      }),
    ]);

    const byCategory = await this.blogModel.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: '$category',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          count: 1,
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    const byAuthor = await this.blogModel.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: '$author',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          author: '$_id',
          count: 1,
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    return {
      success: true,
      tab: AnalyticsTab.BLOG,
      filters: this.getFilterResponse(query),
      data: {
        total,
        featured,
        regular: total - featured,
        byCategory,
        byAuthor,
      },
    };
  }

  private async getRecruitmentAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const [
      totalJobs,
      activeJobs,
      totalApplications,
    ] = await Promise.all([
      this.jobPostingModel.countDocuments(dateFilter),

      this.jobPostingModel.countDocuments({
        ...dateFilter,
        isActive: true,
      }),

      this.jobApplicationModel.countDocuments(dateFilter),
    ]);

    const totalOpeningsResult =
      await this.jobPostingModel.aggregate([
        {
          $match: dateFilter,
        },
        {
          $group: {
            _id: null,
            totalOpenings: {
              $sum: '$openings',
            },
          },
        },
      ]);

    const applicationsByJob =
      await this.jobApplicationModel.aggregate([
        {
          $match: dateFilter,
        },
        {
          $group: {
            _id: '$jobId',
            applications: {
              $sum: 1,
            },
          },
        },
        {
          $lookup: {
            from: 'jobpostings',
            localField: '_id',
            foreignField: '_id',
            as: 'job',
          },
        },
        {
          $unwind: {
            path: '$job',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            jobId: '$_id',
            title: '$job.title',
            department: '$job.department',
            applications: 1,
          },
        },
        {
          $sort: {
            applications: -1,
          },
        },
      ]);

    const byDepartment =
      await this.jobPostingModel.aggregate([
        {
          $match: dateFilter,
        },
        {
          $group: {
            _id: '$department',
          count: {
              $sum: 1,
            },
          },
        },
        {
          $project: {
            _id: 0,
            department: '$_id',
            jobs: '$count',
          },
        },
        {
          $sort: {
            jobs: -1,
          },
        },
      ]);

    const byEmploymentType =
      await this.jobPostingModel.aggregate([
        {
          $match: dateFilter,
        },
        {
          $group: {
            _id: '$employmentType',
            count: {
              $sum: 1,
            },
          },
        },
        {
          $project: {
            _id: 0,
            employmentType: '$_id',
            jobs: '$count',
          },
        },
        {
          $sort: {
            jobs: -1,
          },
        },
      ]);

    const totalOpenings =
      totalOpeningsResult[0]?.totalOpenings ?? 0;

    return {
      success: true,
      tab: AnalyticsTab.RECRUITMENT,
      filters: this.getFilterResponse(query),
      data: {
        jobs: {
          total: totalJobs,
          active: activeJobs,
          inactive: totalJobs - activeJobs,
          totalOpenings,
        },

        applications: {
          total: totalApplications,
          averagePerJob:
            totalJobs > 0
              ? Number(
                  (
                    totalApplications / totalJobs
                  ).toFixed(2),
                )
              : 0,
        },

        applicationsByJob,
        byDepartment,
        byEmploymentType,

        note: 'Job applications do not currently have a status field, so status-based analytics are not available.',
      },
    };
  }

  private async getContentAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const [
      sliders,
      services,
      portfolios,
      caseStudies,
      blogs,
      teamMembers,
      leadershipMessages,
      jobPostings,
    ] = await Promise.all([
      this.sliderModel.countDocuments(dateFilter),

      this.serviceModel.countDocuments(dateFilter),

      this.portfolioModel.countDocuments(dateFilter),

      this.caseStudyModel.countDocuments(dateFilter),

      this.blogModel.countDocuments(dateFilter),

      this.teamMemberModel.countDocuments(dateFilter),

      this.leadershipMessageModel.countDocuments(dateFilter),

      this.jobPostingModel.countDocuments(dateFilter),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.CONTENT,
      filters: this.getFilterResponse(query),
      data: {
        sliders,
        services,
        portfolios,
        caseStudies,
        blogs,
        teamMembers,
        leadershipMessages,
        jobPostings,
        totalContentItems:
          sliders +
          services +
          portfolios +
          caseStudies +
          blogs +
          teamMembers +
          leadershipMessages +
          jobPostings,
      },
    };
  }

  private async getGrowthAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const dateFilter = this.getDateFilter(query);

    const [
      users,
      blogs,
      portfolios,
      caseStudies,
      jobPostings,
      jobApplications,
      services,
    ] = await Promise.all([
      this.getGrowthByPeriod(
        this.userModel,
        dateFilter,
        query.period,
      ),

      this.getGrowthByPeriod(
        this.blogModel,
        dateFilter,
        query.period,
      ),

      this.getGrowthByPeriod(
        this.portfolioModel,
        dateFilter,
        query.period,
      ),

      this.getGrowthByPeriod(
        this.caseStudyModel,
        dateFilter,
        query.period,
      ),

      this.getGrowthByPeriod(
        this.jobPostingModel,
        dateFilter,
        query.period,
      ),

      this.getGrowthByPeriod(
        this.jobApplicationModel,
        dateFilter,
        query.period,
      ),

      this.getGrowthByPeriod(
        this.serviceModel,
        dateFilter,
        query.period,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.GROWTH,
      filters: this.getFilterResponse(query),
      period: query.period ?? AnalyticsPeriod.MONTHLY,
      data: {
        users,
        blogs,
        portfolios,
        caseStudies,
        jobPostings,
        jobApplications,
        services,
      },
    };
  }

  private async getGrowthByPeriod(
    model: Model<any>,
    dateFilter: Record<string, any>,
    period: AnalyticsPeriod = AnalyticsPeriod.MONTHLY,
  ) {
    const dateFormat =
      this.getMongoDateFormat(period);

    return model.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: dateFormat,
              date: '$createdAt',
            },
          },
          count: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          period: '$_id',
          count: 1,
        },
      },
      {
        $sort: {
          period: 1,
        },
      },
    ]);
  }

  private getMongoDateFormat(
    period: AnalyticsPeriod,
  ) {
    switch (period) {
      case AnalyticsPeriod.DAILY:
        return '%Y-%m-%d';

      case AnalyticsPeriod.WEEKLY:
        return '%G-W%V';

      case AnalyticsPeriod.YEARLY:
        return '%Y';

      case AnalyticsPeriod.MONTHLY:
      default:
        return '%Y-%m';
    }
  }

  private getFilterResponse(
    query: AnalyticsQueryDto,
  ) {
    return {
      from: query.from ?? null,
      to: query.to ?? null,
    };
  }
}
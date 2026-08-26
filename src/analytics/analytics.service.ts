import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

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

  // ============================================================
  // MAIN ROUTER
  // ============================================================

  async getAnalytics(query: AnalyticsQueryDto) {
    const tab =
      query.tab ?? AnalyticsTab.OVERVIEW;

    switch (tab) {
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

      case AnalyticsTab.OVERVIEW:
      default:
        return this.getOverview(query);
    }
  }

  // ============================================================
  // HELPERS
  // ============================================================

  private getDateFilter(query: AnalyticsQueryDto) {
    const filter: Record<string, any> = {};

    if (!query.from && !query.to) {
      return filter;
    }

    filter.createdAt = {};

    if (query.from) {
      filter.createdAt.$gte =
        new Date(query.from);
    }

    if (query.to) {
      const end = new Date(query.to);

      end.setHours(
        23,
        59,
        59,
        999,
      );

      filter.createdAt.$lte = end;
    }

    return filter;
  }

  private getFilters(query: AnalyticsQueryDto) {
    return {
      from: query.from ?? null,
      to: query.to ?? null,
      period:
        query.period ??
        AnalyticsPeriod.MONTHLY,
    };
  }

  private getDateFormat(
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

  private async growth(
    model: Model<any>,
    filter: Record<string, any>,
    period: AnalyticsPeriod,
  ) {
    return model.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: this.getDateFormat(period),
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

  private async recent(
    model: Model<any>,
    filter: Record<string, any>,
    projection: string,
    limit = 10,
  ) {
    return model
      .find(filter)
      .select(projection)
      .sort({
        createdAt: -1,
      })
      .limit(limit)
      .lean();
  }

  // ============================================================
  // OVERVIEW
  // ============================================================

  private async getOverview(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const [
      totalUsers,
      totalAdmins,
      totalServices,
      totalPortfolios,
      totalCaseStudies,
      totalTeam,
      totalBlogs,
      featuredBlogs,
      totalJobs,
      activeJobs,
      totalApplications,
      totalLeadership,
      totalSliders,
    ] = await Promise.all([
      this.userModel.countDocuments(filter),

      this.userModel.countDocuments({
        ...filter,
        role: 'admin',
      }),

      this.serviceModel.countDocuments(filter),

      this.portfolioModel.countDocuments(filter),

      this.caseStudyModel.countDocuments(filter),

      this.teamMemberModel.countDocuments(filter),

      this.blogModel.countDocuments(filter),

      this.blogModel.countDocuments({
        ...filter,
        featured: true,
      }),

      this.jobPostingModel.countDocuments(filter),

      this.jobPostingModel.countDocuments({
        ...filter,
        isActive: true,
      }),

      this.jobApplicationModel.countDocuments(filter),

      this.leadershipMessageModel.countDocuments(filter),

      this.sliderModel.countDocuments(filter),
    ]);

    // ------------------------------------------------------------
    // Recent data
    // ------------------------------------------------------------

    const [
      recentUsers,
      recentPortfolios,
      recentBlogs,
      recentJobs,
      recentApplications,
      recentServices,
    ] = await Promise.all([
      this.recent(
        this.userModel,
        filter,
        'name email role image createdAt',
        8,
      ),

      this.recent(
        this.portfolioModel,
        filter,
        'title category image url createdAt',
        8,
      ),

      this.recent(
        this.blogModel,
        filter,
        'title category author image featured date createdAt',
        8,
      ),

      this.recent(
        this.jobPostingModel,
        filter,
        'title department employmentType workplaceType openings isActive applicationDeadline createdAt',
        8,
      ),

      this.recent(
        this.jobApplicationModel,
        filter,
        'fullName email phone jobId portfolioUrl resume createdAt',
        8,
      ),

      this.recent(
        this.serviceModel,
        filter,
        'title image technologies createdAt',
        8,
      ),
    ]);

    // ------------------------------------------------------------
    // Growth
    // ------------------------------------------------------------

    const period =
      query.period ??
      AnalyticsPeriod.MONTHLY;

    const [
      userGrowth,
      blogGrowth,
      portfolioGrowth,
      applicationGrowth,
    ] = await Promise.all([
      this.growth(
        this.userModel,
        filter,
        period,
      ),

      this.growth(
        this.blogModel,
        filter,
        period,
      ),

      this.growth(
        this.portfolioModel,
        filter,
        period,
      ),

      this.growth(
        this.jobApplicationModel,
        filter,
        period,
      ),
    ]);

    // ------------------------------------------------------------
    // Technology overview
    // ------------------------------------------------------------

    const technologies =
      await this.serviceModel.aggregate([
        {
          $match: filter,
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
        {
          $limit: 10,
        },
      ]);

    // ------------------------------------------------------------
    // Portfolio categories
    // ------------------------------------------------------------

    const portfolioCategories =
      await this.portfolioModel.aggregate([
        {
          $match: filter,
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

    // ------------------------------------------------------------
    // Blog categories
    // ------------------------------------------------------------

    const blogCategories =
      await this.blogModel.aggregate([
        {
          $match: filter,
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

    // ------------------------------------------------------------
    // Activity feed
    // ------------------------------------------------------------

    const activity = [
      ...recentUsers.map((item: any) => ({
        type: 'user',
        title: `New user: ${item.name}`,
        description: item.email,
        date: item.createdAt,
        id: item._id,
      })),

      ...recentPortfolios.map((item: any) => ({
        type: 'portfolio',
        title: `New portfolio: ${item.title}`,
        description: item.category,
        date: item.createdAt,
        id: item._id,
      })),

      ...recentBlogs.map((item: any) => ({
        type: 'blog',
        title: `New blog: ${item.title}`,
        description: item.category,
        date: item.createdAt,
        id: item._id,
      })),

      ...recentJobs.map((item: any) => ({
        type: 'job',
        title: `New job: ${item.title}`,
        description: item.department,
        date: item.createdAt,
        id: item._id,
      })),

      ...recentApplications.map((item: any) => ({
        type: 'application',
        title: `New application: ${item.fullName}`,
        description: item.email,
        date: item.createdAt,
        id: item._id,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime(),
      )
      .slice(0, 15);

    return {
      success: true,

      tab: AnalyticsTab.OVERVIEW,

      filters: this.getFilters(query),

      data: {
        summary: {
          users: {
            total: totalUsers,
            admins: totalAdmins,
            regularUsers:
              totalUsers - totalAdmins,
          },

          services: {
            total: totalServices,
          },

          portfolios: {
            total: totalPortfolios,
          },

          caseStudies: {
            total: totalCaseStudies,
          },

          team: {
            total: totalTeam,
          },

          blog: {
            total: totalBlogs,
            featured: featuredBlogs,
            regular:
              totalBlogs - featuredBlogs,
          },

          recruitment: {
            totalJobs,
            activeJobs,
            inactiveJobs:
              totalJobs - activeJobs,
            totalApplications,
          },

          leadership: {
            total: totalLeadership,
          },

          sliders: {
            total: totalSliders,
          },
        },

        trends: {
          users: userGrowth,
          blogs: blogGrowth,
          portfolios: portfolioGrowth,
          applications: applicationGrowth,
        },

        breakdowns: {
          technologies,
          portfolioCategories,
          blogCategories,
        },

        recent: {
          users: recentUsers,
          portfolios: recentPortfolios,
          blogs: recentBlogs,
          jobs: recentJobs,
          applications: recentApplications,
          services: recentServices,
        },

        activity,
      },
    };
  }

  // ============================================================
  // USERS
  // ============================================================

  private async getUsersAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const [
      total,
      admins,
      users,
      verified,
      unverified,
    ] = await Promise.all([
      this.userModel.countDocuments(filter),

      this.userModel.countDocuments({
        ...filter,
        role: 'admin',
      }),

      this.userModel.countDocuments({
        ...filter,
        role: 'user',
      }),

      this.userModel.countDocuments({
        ...filter,
        emailVerified: true,
      }),

      this.userModel.countDocuments({
        ...filter,
        emailVerified: false,
      }),
    ]);

    const [
      byRole,
      recentUsers,
      growth,
    ] = await Promise.all([
      this.userModel.aggregate([
        {
          $match: filter,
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
      ]),

      this.recent(
        this.userModel,
        filter,
        'name email role image emailVerified createdAt',
        15,
      ),

      this.growth(
        this.userModel,
        filter,
        query.period ??
          AnalyticsPeriod.MONTHLY,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.USERS,
      filters: this.getFilters(query),

      data: {
        summary: {
          total,
          admins,
          users,
          verified,
          unverified,
          verificationRate:
            total > 0
              ? Number(
                  (
                    (verified / total) *
                    100
                  ).toFixed(2),
                )
              : 0,
        },

        breakdowns: {
          byRole,
        },

        trends: {
          growth,
        },

        recent: {
          users: recentUsers,
        },
      },
    };
  }

  // ============================================================
  // SERVICES
  // ============================================================

  private async getServicesAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const total =
      await this.serviceModel.countDocuments(
        filter,
      );

    const [
      technologies,
      recentServices,
      growth,
    ] = await Promise.all([
      this.serviceModel.aggregate([
        {
          $match: filter,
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
      ]),

      this.recent(
        this.serviceModel,
        filter,
        'title description features technologies image createdAt',
        15,
      ),

      this.growth(
        this.serviceModel,
        filter,
        query.period ??
          AnalyticsPeriod.MONTHLY,
      ),
    ]);

    const featureStats =
      await this.serviceModel.aggregate([
        {
          $match: filter,
        },
        {
          $project: {
            featureCount: {
              $size: {
                $ifNull: [
                  '$features',
                  [],
                ],
              },
            },
            technologyCount: {
              $size: {
                $ifNull: [
                  '$technologies',
                  [],
                ],
              },
            },
          },
        },
        {
          $group: {
            _id: null,
            averageFeatures: {
              $avg: '$featureCount',
            },
            averageTechnologies: {
              $avg: '$technologyCount',
            },
          },
        },
      ]);

    return {
      success: true,
      tab: AnalyticsTab.SERVICES,
      filters: this.getFilters(query),

      data: {
        summary: {
          total,
          averageFeatures: Number(
            (
              featureStats[0]
                ?.averageFeatures ?? 0
            ).toFixed(2),
          ),
          averageTechnologies: Number(
            (
              featureStats[0]
                ?.averageTechnologies ?? 0
            ).toFixed(2),
          ),
        },

        breakdowns: {
          technologies,
        },

        trends: {
          growth,
        },

        recent: {
          services: recentServices,
        },
      },
    };
  }

  // ============================================================
  // PORTFOLIOS
  // ============================================================

  private async getPortfoliosAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const total =
      await this.portfolioModel.countDocuments(
        filter,
      );

    const [
      categories,
      recentPortfolios,
      growth,
    ] = await Promise.all([
      this.portfolioModel.aggregate([
        {
          $match: filter,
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
      ]),

      this.recent(
        this.portfolioModel,
        filter,
        'title category description image url createdAt',
        15,
      ),

      this.growth(
        this.portfolioModel,
        filter,
        query.period ??
          AnalyticsPeriod.MONTHLY,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.PORTFOLIOS,
      filters: this.getFilters(query),

      data: {
        summary: {
          total,
          categories: categories.length,
        },

        breakdowns: {
          categories,
        },

        trends: {
          growth,
        },

        recent: {
          portfolios: recentPortfolios,
        },
      },
    };
  }

  // ============================================================
  // CASE STUDIES
  // ============================================================

  private async getCaseStudiesAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const total =
      await this.caseStudyModel.countDocuments(
        filter,
      );

    const [
      technologies,
      portfolioBreakdown,
      recentCaseStudies,
      growth,
    ] = await Promise.all([
      this.caseStudyModel.aggregate([
        {
          $match: filter,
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
      ]),

      this.caseStudyModel.aggregate([
        {
          $match: filter,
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
          $project: {
            _id: 0,
            portfolioId: '$_id',
            count: 1,
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      this.recent(
        this.caseStudyModel,
        filter,
        'portfolioId overview challenge solution features technologies results createdAt',
        10,
      ),

      this.growth(
        this.caseStudyModel,
        filter,
        query.period ??
          AnalyticsPeriod.MONTHLY,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.CASE_STUDIES,
      filters: this.getFilters(query),

      data: {
        summary: {
          total,
          technologiesUsed:
            technologies.length,
          portfoliosWithCaseStudies:
            portfolioBreakdown.length,
        },

        breakdowns: {
          technologies,
          portfolios:
            portfolioBreakdown,
        },

        trends: {
          growth,
        },

        recent: {
          caseStudies:
            recentCaseStudies,
        },
      },
    };
  }

  // ============================================================
  // TEAM
  // ============================================================

  private async getTeamAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const total =
      await this.teamMemberModel.countDocuments(
        filter,
      );

    const linkedinProfiles =
      await this.teamMemberModel.countDocuments({
        ...filter,
        linkedin: {
          $exists: true,
          $nin: ['', null],
        },
      });

    const [
      byRole,
      recentMembers,
      growth,
    ] = await Promise.all([
      this.teamMemberModel.aggregate([
        {
          $match: filter,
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
      ]),

      this.recent(
        this.teamMemberModel,
        filter,
        'name role image linkedin createdAt',
        15,
      ),

      this.growth(
        this.teamMemberModel,
        filter,
        query.period ??
          AnalyticsPeriod.MONTHLY,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.TEAM,
      filters: this.getFilters(query),

      data: {
        summary: {
          total,
          linkedinProfiles,
          linkedinCoverage:
            total > 0
              ? Number(
                  (
                    (linkedinProfiles /
                      total) *
                    100
                  ).toFixed(2),
                )
              : 0,
        },

        breakdowns: {
          byRole,
        },

        trends: {
          growth,
        },

        recent: {
          members: recentMembers,
        },
      },
    };
  }

  // ============================================================
  // BLOG
  // ============================================================

  private async getBlogAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const [
      total,
      featured,
    ] = await Promise.all([
      this.blogModel.countDocuments(filter),

      this.blogModel.countDocuments({
        ...filter,
        featured: true,
      }),
    ]);

    const [
      categories,
      authors,
      recentBlogs,
      growth,
    ] = await Promise.all([
      this.blogModel.aggregate([
        {
          $match: filter,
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
      ]),

      this.blogModel.aggregate([
        {
          $match: filter,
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
      ]),

      this.recent(
        this.blogModel,
        filter,
        'title excerpt category author date readTime image featured createdAt',
        15,
      ),

      this.growth(
        this.blogModel,
        filter,
        query.period ??
          AnalyticsPeriod.MONTHLY,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.BLOG,
      filters: this.getFilters(query),

      data: {
        summary: {
          total,
          featured,
          regular:
            total - featured,

          featuredRate:
            total > 0
              ? Number(
                  (
                    (featured / total) *
                    100
                  ).toFixed(2),
                )
              : 0,
        },

        breakdowns: {
          categories,
          authors,
        },

        trends: {
          growth,
        },

        recent: {
          blogs: recentBlogs,
        },
      },
    };
  }

  // ============================================================
  // RECRUITMENT
  // ============================================================

  private async getRecruitmentAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const [
      totalJobs,
      activeJobs,
      totalApplications,
    ] = await Promise.all([
      this.jobPostingModel.countDocuments(filter),

      this.jobPostingModel.countDocuments({
        ...filter,
        isActive: true,
      }),

      this.jobApplicationModel.countDocuments(
        filter,
      ),
    ]);

    const [
      departments,
      employmentTypes,
      workplaceTypes,
      experienceLevels,
      recentJobs,
      recentApplications,
      applicationGrowth,
    ] = await Promise.all([
      this.jobPostingModel.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: '$department',
            jobs: {
              $sum: 1,
            },
            openings: {
              $sum: '$openings',
            },
          },
        },
        {
          $project: {
            _id: 0,
            department: '$_id',
            jobs: 1,
            openings: 1,
          },
        },
        {
          $sort: {
            jobs: -1,
          },
        },
      ]),

      this.jobPostingModel.aggregate([
        {
          $match: filter,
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
            count: 1,
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      this.jobPostingModel.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: '$workplaceType',
            count: {
              $sum: 1,
            },
          },
        },
        {
          $project: {
            _id: 0,
            workplaceType: '$_id',
            count: 1,
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      this.jobPostingModel.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: '$experienceLevel',
            count: {
              $sum: 1,
            },
          },
        },
        {
          $project: {
            _id: 0,
            experienceLevel: '$_id',
            count: 1,
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      this.recent(
        this.jobPostingModel,
        filter,
        'title department location employmentType workplaceType experienceLevel salaryRange openings isActive applicationDeadline createdAt',
        15,
      ),

      this.recent(
        this.jobApplicationModel,
        filter,
        'fullName email phone jobId portfolioUrl resume createdAt',
        15,
      ),

      this.growth(
        this.jobApplicationModel,
        filter,
        query.period ??
          AnalyticsPeriod.MONTHLY,
      ),
    ]);

    const openingsResult =
      await this.jobPostingModel.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: null,
            totalOpenings: {
              $sum: '$openings',
            },
            averageOpenings: {
              $avg: '$openings',
            },
          },
        },
      ]);

    const openings =
      openingsResult[0] ?? {
        totalOpenings: 0,
        averageOpenings: 0,
      };

    // ----------------------------------------------------------
    // Applications by job
    // ----------------------------------------------------------

    const applicationsByJob =
      await this.jobApplicationModel.aggregate([
        {
          $match: filter,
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
          $sort: {
            applications: -1,
          },
        },
      ]);

    // ----------------------------------------------------------
    // Application/job ratio
    // ----------------------------------------------------------

    const applicationRate =
      totalJobs > 0
        ? Number(
            (
              totalApplications /
              totalJobs
            ).toFixed(2),
          )
        : 0;

    return {
      success: true,
      tab: AnalyticsTab.RECRUITMENT,
      filters: this.getFilters(query),

      data: {
        summary: {
          jobs: {
            total: totalJobs,
            active: activeJobs,
            inactive:
              totalJobs - activeJobs,
          },

          applications: {
            total: totalApplications,
            averagePerJob:
              applicationRate,
          },

          openings: {
            total: openings.totalOpenings,
            average: Number(
              (
                openings.averageOpenings ??
                0
              ).toFixed(2),
            ),
          },
        },

        breakdowns: {
          departments,
          employmentTypes,
          workplaceTypes,
          experienceLevels,
          applicationsByJob,
        },

        trends: {
          applications:
            applicationGrowth,
        },

        recent: {
          jobs: recentJobs,
          applications:
            recentApplications,
        },

        limitations: [
          'Job applications currently do not contain an application status field.',
          'Hiring funnel analytics such as shortlisted, interviewed, hired, and rejected cannot currently be calculated.',
        ],
      },
    };
  }

  // ============================================================
  // CONTENT
  // ============================================================

  private async getContentAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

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
      this.sliderModel.countDocuments(filter),

      this.serviceModel.countDocuments(filter),

      this.portfolioModel.countDocuments(filter),

      this.caseStudyModel.countDocuments(filter),

      this.blogModel.countDocuments(filter),

      this.teamMemberModel.countDocuments(filter),

      this.leadershipMessageModel.countDocuments(filter),

      this.jobPostingModel.countDocuments(filter),
    ]);

    const contentBreakdown = [
      {
        type: 'sliders',
        count: sliders,
      },
      {
        type: 'services',
        count: services,
      },
      {
        type: 'portfolios',
        count: portfolios,
      },
      {
        type: 'case-studies',
        count: caseStudies,
      },
      {
        type: 'blogs',
        count: blogs,
      },
      {
        type: 'team-members',
        count: teamMembers,
      },
      {
        type: 'leadership-messages',
        count: leadershipMessages,
      },
      {
        type: 'job-postings',
        count: jobPostings,
      },
    ];

    const total =
      contentBreakdown.reduce(
        (sum, item) =>
          sum + item.count,
        0,
      );

    const [
      recentBlogs,
      recentPortfolios,
      recentServices,
      recentJobs,
    ] = await Promise.all([
      this.recent(
        this.blogModel,
        filter,
        'title category author image featured createdAt',
        5,
      ),

      this.recent(
        this.portfolioModel,
        filter,
        'title category image url createdAt',
        5,
      ),

      this.recent(
        this.serviceModel,
        filter,
        'title image technologies createdAt',
        5,
      ),

      this.recent(
        this.jobPostingModel,
        filter,
        'title department isActive openings createdAt',
        5,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.CONTENT,
      filters: this.getFilters(query),

      data: {
        summary: {
          total,
          contentTypes:
            contentBreakdown.length,
        },

        breakdowns: {
          content: contentBreakdown,
        },

        recent: {
          blogs: recentBlogs,
          portfolios: recentPortfolios,
          services: recentServices,
          jobs: recentJobs,
        },
      },
    };
  }

  // ============================================================
  // GROWTH
  // ============================================================

  private async getGrowthAnalytics(
    query: AnalyticsQueryDto,
  ) {
    const filter =
      this.getDateFilter(query);

    const period =
      query.period ??
      AnalyticsPeriod.MONTHLY;

    const [
      users,
      blogs,
      portfolios,
      caseStudies,
      services,
      jobPostings,
      jobApplications,
      teamMembers,
    ] = await Promise.all([
      this.growth(
        this.userModel,
        filter,
        period,
      ),

      this.growth(
        this.blogModel,
        filter,
        period,
      ),

      this.growth(
        this.portfolioModel,
        filter,
        period,
      ),

      this.growth(
        this.caseStudyModel,
        filter,
        period,
      ),

      this.growth(
        this.serviceModel,
        filter,
        period,
      ),

      this.growth(
        this.jobPostingModel,
        filter,
        period,
      ),

      this.growth(
        this.jobApplicationModel,
        filter,
        period,
      ),

      this.growth(
        this.teamMemberModel,
        filter,
        period,
      ),
    ]);

    return {
      success: true,
      tab: AnalyticsTab.GROWTH,
      filters: this.getFilters(query),

      data: {
        period,

        series: {
          users,
          blogs,
          portfolios,
          caseStudies,
          services,
          jobPostings,
          jobApplications,
          teamMembers,
        },

        availableMetrics: [
          'users',
          'blogs',
          'portfolios',
          'caseStudies',
          'services',
          'jobPostings',
          'jobApplications',
          'teamMembers',
        ],
      },
    };
  }
}
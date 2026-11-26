import { Model } from "mongoose";
import Blog from "../blog/blog.model";
import CaseStudy from "../case-studies/case-studies.model";
import JobApplication from "../job-applications/job-applications.model";
import JobPosting from "../job-posting/job-posting.model";
import LeadershipMessage from "../leadership-message/leadership-message.model";
import Portfolio from "../portfolios/portfolios.model";
import Service from "../services/services.model";
import Slider from "../sliders/sliders.model";
import TeamMember from "../team-members/team-members.model";
import User from "../users/users.model";
import {
  ANALYTICS_PERIOD,
  ANALYTICS_TAB,
  TAnalyticsPeriod,
  TAnalyticsQuery,
} from "./analytics.types";

const getDateFilter = (query: TAnalyticsQuery) => {
  const filter: Record<string, any> = {};

  if (!query.from && !query.to) {
    return filter;
  }

  filter.createdAt = {};

  if (query.from) {
    filter.createdAt.$gte = new Date(query.from);
  }

  if (query.to) {
    const end = new Date(query.to);
    end.setHours(23, 59, 59, 999);
    filter.createdAt.$lte = end;
  }

  return filter;
};

const getFilters = (query: TAnalyticsQuery) => ({
  from: query.from ?? null,
  to: query.to ?? null,
  period: query.period ?? ANALYTICS_PERIOD.MONTHLY,
});

const getDateFormat = (period: TAnalyticsPeriod) => {
  switch (period) {
    case ANALYTICS_PERIOD.DAILY:
      return "%Y-%m-%d";
    case ANALYTICS_PERIOD.WEEKLY:
      return "%G-W%V";
    case ANALYTICS_PERIOD.YEARLY:
      return "%Y";
    case ANALYTICS_PERIOD.MONTHLY:
    default:
      return "%Y-%m";
  }
};

const growth = async (
  model: Model<any>,
  filter: Record<string, any>,
  period: TAnalyticsPeriod,
) => {
  return model.aggregate([
    { $match: filter },
    {
      $group: {
        _id: {
          $dateToString: {
            format: getDateFormat(period),
            date: "$createdAt",
          },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        period: "$_id",
        count: 1,
      },
    },
    { $sort: { period: 1 } },
  ]);
};

const recent = async (
  model: Model<any>,
  filter: Record<string, any>,
  projection: string,
  limit = 10,
) => {
  return model
    .find(filter)
    .select(projection)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

const getOverview = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);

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
    User.countDocuments(filter),
    User.countDocuments({ ...filter, role: "admin" }),
    Service.countDocuments(filter),
    Portfolio.countDocuments(filter),
    CaseStudy.countDocuments(filter),
    TeamMember.countDocuments(filter),
    Blog.countDocuments(filter),
    Blog.countDocuments({ ...filter, featured: true }),
    JobPosting.countDocuments(filter),
    JobPosting.countDocuments({ ...filter, isActive: true }),
    JobApplication.countDocuments(filter),
    LeadershipMessage.countDocuments(filter),
    Slider.countDocuments(filter),
  ]);

  const [
    recentUsers,
    recentPortfolios,
    recentBlogs,
    recentJobs,
    recentApplications,
    recentServices,
  ] = await Promise.all([
    recent(User, filter, "name email role image createdAt", 8),
    recent(Portfolio, filter, "title category image url createdAt", 8),
    recent(
      Blog,
      filter,
      "title category author image featured date createdAt",
      8,
    ),
    recent(
      JobPosting,
      filter,
      "title department employmentType workplaceType openings isActive applicationDeadline createdAt",
      8,
    ),
    recent(
      JobApplication,
      filter,
      "fullName email phone jobId portfolioUrl resume createdAt",
      8,
    ),
    recent(Service, filter, "title image technologies createdAt", 8),
  ]);

  const period = query.period ?? ANALYTICS_PERIOD.MONTHLY;

  const [userGrowth, blogGrowth, portfolioGrowth, applicationGrowth] =
    await Promise.all([
      growth(User, filter, period),
      growth(Blog, filter, period),
      growth(Portfolio, filter, period),
      growth(JobApplication, filter, period),
    ]);

  const technologies = await Service.aggregate([
    { $match: filter },
    { $unwind: "$technologies" },
    { $group: { _id: "$technologies", count: { $sum: 1 } } },
    { $project: { _id: 0, technology: "$_id", count: 1 } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);

  const portfolioCategories = await Portfolio.aggregate([
    { $match: filter },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $project: { _id: 0, category: "$_id", count: 1 } },
    { $sort: { count: -1 } },
  ]);

  const blogCategories = await Blog.aggregate([
    { $match: filter },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $project: { _id: 0, category: "$_id", count: 1 } },
    { $sort: { count: -1 } },
  ]);

  const activity = [
    ...recentUsers.map((item: any) => ({
      type: "user",
      title: `New user: ${item.name}`,
      description: item.email,
      date: item.createdAt,
      id: item._id,
    })),
    ...recentPortfolios.map((item: any) => ({
      type: "portfolio",
      title: `New portfolio: ${item.title}`,
      description: item.category,
      date: item.createdAt,
      id: item._id,
    })),
    ...recentBlogs.map((item: any) => ({
      type: "blog",
      title: `New blog: ${item.title}`,
      description: item.category,
      date: item.createdAt,
      id: item._id,
    })),
    ...recentJobs.map((item: any) => ({
      type: "job",
      title: `New job: ${item.title}`,
      description: item.department,
      date: item.createdAt,
      id: item._id,
    })),
    ...recentApplications.map((item: any) => ({
      type: "application",
      title: `New application: ${item.fullName}`,
      description: item.email,
      date: item.createdAt,
      id: item._id,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 15);

  return {
    success: true,
    tab: ANALYTICS_TAB.OVERVIEW,
    filters: getFilters(query),
    data: {
      summary: {
        users: {
          total: totalUsers,
          admins: totalAdmins,
          regularUsers: totalUsers - totalAdmins,
        },
        services: { total: totalServices },
        portfolios: { total: totalPortfolios },
        caseStudies: { total: totalCaseStudies },
        team: { total: totalTeam },
        blog: {
          total: totalBlogs,
          featured: featuredBlogs,
          regular: totalBlogs - featuredBlogs,
        },
        recruitment: {
          totalJobs,
          activeJobs,
          inactiveJobs: totalJobs - activeJobs,
          totalApplications,
        },
        leadership: { total: totalLeadership },
        sliders: { total: totalSliders },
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
};

const getUsersAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);

  const [total, admins, users, verified, unverified] = await Promise.all([
    User.countDocuments(filter),
    User.countDocuments({ ...filter, role: "admin" }),
    User.countDocuments({ ...filter, role: "user" }),
    User.countDocuments({ ...filter, emailVerified: true }),
    User.countDocuments({ ...filter, emailVerified: false }),
  ]);

  const [byRole, recentUsers, userGrowth] = await Promise.all([
    User.aggregate([
      { $match: filter },
      { $group: { _id: "$role", count: { $sum: 1 } } },
      { $project: { _id: 0, role: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    recent(User, filter, "name email role image emailVerified createdAt", 15),
    growth(User, filter, query.period ?? ANALYTICS_PERIOD.MONTHLY),
  ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.USERS,
    filters: getFilters(query),
    data: {
      summary: {
        total,
        admins,
        users,
        verified,
        unverified,
        verificationRate:
          total > 0 ? Number(((verified / total) * 100).toFixed(2)) : 0,
      },
      breakdowns: { byRole },
      trends: { growth: userGrowth },
      recent: { users: recentUsers },
    },
  };
};

const getServicesAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);
  const total = await Service.countDocuments(filter);

  const [technologies, recentServices, serviceGrowth] = await Promise.all([
    Service.aggregate([
      { $match: filter },
      { $unwind: "$technologies" },
      { $group: { _id: "$technologies", count: { $sum: 1 } } },
      { $project: { _id: 0, technology: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    recent(
      Service,
      filter,
      "title description features technologies image createdAt",
      15,
    ),
    growth(Service, filter, query.period ?? ANALYTICS_PERIOD.MONTHLY),
  ]);

  const featureStats = await Service.aggregate([
    { $match: filter },
    {
      $project: {
        featureCount: { $size: { $ifNull: ["$features", []] } },
        technologyCount: { $size: { $ifNull: ["$technologies", []] } },
      },
    },
    {
      $group: {
        _id: null,
        averageFeatures: { $avg: "$featureCount" },
        averageTechnologies: { $avg: "$technologyCount" },
      },
    },
  ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.SERVICES,
    filters: getFilters(query),
    data: {
      summary: {
        total,
        averageFeatures: Number(
          (featureStats[0]?.averageFeatures ?? 0).toFixed(2),
        ),
        averageTechnologies: Number(
          (featureStats[0]?.averageTechnologies ?? 0).toFixed(2),
        ),
      },
      breakdowns: { technologies },
      trends: { growth: serviceGrowth },
      recent: { services: recentServices },
    },
  };
};

const getPortfoliosAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);
  const total = await Portfolio.countDocuments(filter);

  const [categories, recentPortfolios, portfolioGrowth] = await Promise.all([
    Portfolio.aggregate([
      { $match: filter },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $project: { _id: 0, category: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    recent(
      Portfolio,
      filter,
      "title category description image url createdAt",
      15,
    ),
    growth(Portfolio, filter, query.period ?? ANALYTICS_PERIOD.MONTHLY),
  ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.PORTFOLIOS,
    filters: getFilters(query),
    data: {
      summary: {
        total,
        categories: categories.length,
      },
      breakdowns: { categories },
      trends: { growth: portfolioGrowth },
      recent: { portfolios: recentPortfolios },
    },
  };
};

const getCaseStudiesAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);
  const total = await CaseStudy.countDocuments(filter);

  const [technologies, portfolioBreakdown, recentCaseStudies, caseStudyGrowth] =
    await Promise.all([
      CaseStudy.aggregate([
        { $match: filter },
        { $unwind: "$technologies" },
        { $group: { _id: "$technologies", count: { $sum: 1 } } },
        { $project: { _id: 0, technology: "$_id", count: 1 } },
        { $sort: { count: -1 } },
      ]),
      CaseStudy.aggregate([
        { $match: filter },
        { $group: { _id: "$portfolioId", count: { $sum: 1 } } },
        { $project: { _id: 0, portfolioId: "$_id", count: 1 } },
        { $sort: { count: -1 } },
      ]),
      recent(
        CaseStudy,
        filter,
        "portfolioId overview challenge solution features technologies results createdAt",
        10,
      ),
      growth(CaseStudy, filter, query.period ?? ANALYTICS_PERIOD.MONTHLY),
    ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.CASE_STUDIES,
    filters: getFilters(query),
    data: {
      summary: {
        total,
        technologiesUsed: technologies.length,
        portfoliosWithCaseStudies: portfolioBreakdown.length,
      },
      breakdowns: {
        technologies,
        portfolios: portfolioBreakdown,
      },
      trends: { growth: caseStudyGrowth },
      recent: { caseStudies: recentCaseStudies },
    },
  };
};

const getTeamAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);
  const total = await TeamMember.countDocuments(filter);

  const linkedinProfiles = await TeamMember.countDocuments({
    ...filter,
    linkedin: { $exists: true, $nin: ["", null] },
  });

  const [byRole, recentMembers, teamGrowth] = await Promise.all([
    TeamMember.aggregate([
      { $match: filter },
      { $group: { _id: "$role", count: { $sum: 1 } } },
      { $project: { _id: 0, role: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    recent(TeamMember, filter, "name role image linkedin createdAt", 15),
    growth(TeamMember, filter, query.period ?? ANALYTICS_PERIOD.MONTHLY),
  ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.TEAM,
    filters: getFilters(query),
    data: {
      summary: {
        total,
        linkedinProfiles,
        linkedinCoverage:
          total > 0
            ? Number(((linkedinProfiles / total) * 100).toFixed(2))
            : 0,
      },
      breakdowns: { byRole },
      trends: { growth: teamGrowth },
      recent: { members: recentMembers },
    },
  };
};

const getBlogAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);

  const [total, featured] = await Promise.all([
    Blog.countDocuments(filter),
    Blog.countDocuments({ ...filter, featured: true }),
  ]);

  const [categories, authors, recentBlogs, blogGrowth] = await Promise.all([
    Blog.aggregate([
      { $match: filter },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $project: { _id: 0, category: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Blog.aggregate([
      { $match: filter },
      { $group: { _id: "$author", count: { $sum: 1 } } },
      { $project: { _id: 0, author: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    recent(
      Blog,
      filter,
      "title excerpt category author date readTime image featured createdAt",
      15,
    ),
    growth(Blog, filter, query.period ?? ANALYTICS_PERIOD.MONTHLY),
  ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.BLOG,
    filters: getFilters(query),
    data: {
      summary: {
        total,
        featured,
        regular: total - featured,
        featuredRate:
          total > 0 ? Number(((featured / total) * 100).toFixed(2)) : 0,
      },
      breakdowns: { categories, authors },
      trends: { growth: blogGrowth },
      recent: { blogs: recentBlogs },
    },
  };
};

const getRecruitmentAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);

  const [totalJobs, activeJobs, totalApplications] = await Promise.all([
    JobPosting.countDocuments(filter),
    JobPosting.countDocuments({ ...filter, isActive: true }),
    JobApplication.countDocuments(filter),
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
    JobPosting.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$department",
          jobs: { $sum: 1 },
          openings: { $sum: "$openings" },
        },
      },
      { $project: { _id: 0, department: "$_id", jobs: 1, openings: 1 } },
      { $sort: { jobs: -1 } },
    ]),
    JobPosting.aggregate([
      { $match: filter },
      { $group: { _id: "$employmentType", count: { $sum: 1 } } },
      { $project: { _id: 0, employmentType: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    JobPosting.aggregate([
      { $match: filter },
      { $group: { _id: "$workplaceType", count: { $sum: 1 } } },
      { $project: { _id: 0, workplaceType: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    JobPosting.aggregate([
      { $match: filter },
      { $group: { _id: "$experienceLevel", count: { $sum: 1 } } },
      { $project: { _id: 0, experienceLevel: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]),
    recent(
      JobPosting,
      filter,
      "title department location employmentType workplaceType experienceLevel salaryRange openings isActive applicationDeadline createdAt",
      15,
    ),
    recent(
      JobApplication,
      filter,
      "fullName email phone jobId portfolioUrl resume createdAt",
      15,
    ),
    growth(JobApplication, filter, query.period ?? ANALYTICS_PERIOD.MONTHLY),
  ]);

  const openingsResult = await JobPosting.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        totalOpenings: { $sum: "$openings" },
        averageOpenings: { $avg: "$openings" },
      },
    },
  ]);

  const openings = openingsResult[0] ?? {
    totalOpenings: 0,
    averageOpenings: 0,
  };

  const applicationsByJob = await JobApplication.aggregate([
    { $match: filter },
    { $group: { _id: "$jobId", applications: { $sum: 1 } } },
    { $sort: { applications: -1 } },
  ]);

  const applicationRate =
    totalJobs > 0 ? Number((totalApplications / totalJobs).toFixed(2)) : 0;

  return {
    success: true,
    tab: ANALYTICS_TAB.RECRUITMENT,
    filters: getFilters(query),
    data: {
      summary: {
        jobs: {
          total: totalJobs,
          active: activeJobs,
          inactive: totalJobs - activeJobs,
        },
        applications: {
          total: totalApplications,
          averagePerJob: applicationRate,
        },
        openings: {
          total: openings.totalOpenings,
          average: Number((openings.averageOpenings ?? 0).toFixed(2)),
        },
      },
      breakdowns: {
        departments,
        employmentTypes,
        workplaceTypes,
        experienceLevels,
        applicationsByJob,
      },
      trends: { applications: applicationGrowth },
      recent: {
        jobs: recentJobs,
        applications: recentApplications,
      },
      limitations: [
        "Job applications currently do not contain an application status field.",
        "Hiring funnel analytics such as shortlisted, interviewed, hired, and rejected cannot currently be calculated.",
      ],
    },
  };
};

const getContentAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);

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
    Slider.countDocuments(filter),
    Service.countDocuments(filter),
    Portfolio.countDocuments(filter),
    CaseStudy.countDocuments(filter),
    Blog.countDocuments(filter),
    TeamMember.countDocuments(filter),
    LeadershipMessage.countDocuments(filter),
    JobPosting.countDocuments(filter),
  ]);

  const contentBreakdown = [
    { type: "sliders", count: sliders },
    { type: "services", count: services },
    { type: "portfolios", count: portfolios },
    { type: "case-studies", count: caseStudies },
    { type: "blogs", count: blogs },
    { type: "team-members", count: teamMembers },
    { type: "leadership-messages", count: leadershipMessages },
    { type: "job-postings", count: jobPostings },
  ];

  const total = contentBreakdown.reduce((sum, item) => sum + item.count, 0);

  const [recentBlogs, recentPortfolios, recentServices, recentJobs] =
    await Promise.all([
      recent(
        Blog,
        filter,
        "title category author image featured createdAt",
        5,
      ),
      recent(Portfolio, filter, "title category image url createdAt", 5),
      recent(Service, filter, "title image technologies createdAt", 5),
      recent(JobPosting, filter, "title department isActive openings createdAt", 5),
    ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.CONTENT,
    filters: getFilters(query),
    data: {
      summary: {
        total,
        contentTypes: contentBreakdown.length,
      },
      breakdowns: { content: contentBreakdown },
      recent: {
        blogs: recentBlogs,
        portfolios: recentPortfolios,
        services: recentServices,
        jobs: recentJobs,
      },
    },
  };
};

const getGrowthAnalytics = async (query: TAnalyticsQuery) => {
  const filter = getDateFilter(query);
  const period = query.period ?? ANALYTICS_PERIOD.MONTHLY;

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
    growth(User, filter, period),
    growth(Blog, filter, period),
    growth(Portfolio, filter, period),
    growth(CaseStudy, filter, period),
    growth(Service, filter, period),
    growth(JobPosting, filter, period),
    growth(JobApplication, filter, period),
    growth(TeamMember, filter, period),
  ]);

  return {
    success: true,
    tab: ANALYTICS_TAB.GROWTH,
    filters: getFilters(query),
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
        "users",
        "blogs",
        "portfolios",
        "caseStudies",
        "services",
        "jobPostings",
        "jobApplications",
        "teamMembers",
      ],
    },
  };
};

const getAnalytics = async (query: TAnalyticsQuery) => {
  const tab = query.tab ?? ANALYTICS_TAB.OVERVIEW;

  switch (tab) {
    case ANALYTICS_TAB.USERS:
      return getUsersAnalytics(query);
    case ANALYTICS_TAB.SERVICES:
      return getServicesAnalytics(query);
    case ANALYTICS_TAB.PORTFOLIOS:
      return getPortfoliosAnalytics(query);
    case ANALYTICS_TAB.CASE_STUDIES:
      return getCaseStudiesAnalytics(query);
    case ANALYTICS_TAB.TEAM:
      return getTeamAnalytics(query);
    case ANALYTICS_TAB.BLOG:
      return getBlogAnalytics(query);
    case ANALYTICS_TAB.RECRUITMENT:
      return getRecruitmentAnalytics(query);
    case ANALYTICS_TAB.CONTENT:
      return getContentAnalytics(query);
    case ANALYTICS_TAB.GROWTH:
      return getGrowthAnalytics(query);
    case ANALYTICS_TAB.OVERVIEW:
    default:
      return getOverview(query);
  }
};

export const analyticsService = {
  getAnalytics,
};

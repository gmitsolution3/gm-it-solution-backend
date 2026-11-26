import { Router } from "express";
import analyticsRoutes from "../modules/analytics/analytics.route";
import blogRoutes from "../modules/blog/blog.route";
import caseStudiesRoutes from "../modules/case-studies/case-studies.route";
import healthRoutes from "../modules/health/health.route";
import jobApplicationsRoutes from "../modules/job-applications/job-applications.route";
import jobPostingRoutes from "../modules/job-posting/job-posting.route";
import leadershipMessageRoutes from "../modules/leadership-message/leadership-message.route";
import portfoliosRoutes from "../modules/portfolios/portfolios.route";
import servicesRoutes from "../modules/services/services.route";
import slidersRoutes from "../modules/sliders/sliders.route";
import teamMembersRoutes from "../modules/team-members/team-members.route";
import uploadRoutes from "../modules/upload/upload.route";
import usersRoutes from "../modules/users/users.route";

const router = Router();

const moduleRoutes: {
  path: string;
  route: Router;
}[] = [
  {
    path: "/",
    route: healthRoutes,
  },
  {
    path: "/health",
    route: healthRoutes,
  },
  {
    path: "/analytics",
    route: analyticsRoutes,
  },
  {
    path: "/blogs",
    route: blogRoutes,
  },
  {
    path: "/case-studies",
    route: caseStudiesRoutes,
  },
  {
    path: "/job-applications",
    route: jobApplicationsRoutes,
  },
  {
    path: "/job-postings",
    route: jobPostingRoutes,
  },
  {
    path: "/leadership-message",
    route: leadershipMessageRoutes,
  },
  {
    path: "/portfolios",
    route: portfoliosRoutes,
  },
  {
    path: "/services",
    route: servicesRoutes,
  },
  {
    path: "/sliders",
    route: slidersRoutes,
  },
  {
    path: "/team-members",
    route: teamMembersRoutes,
  },
  {
    path: "/upload",
    route: uploadRoutes,
  },
  {
    path: "/users",
    route: usersRoutes,
  },
];

moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;

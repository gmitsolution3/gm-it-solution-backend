import { Types } from "mongoose";

export type TJobApplication = {
  fullName: string;
  email: string;
  phone: string;
  jobId: Types.ObjectId | string;
  coverLetter: string;
  portfolioUrl?: string;
  resume: string;
};

export type TJobApplicationQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  portfolio?: string;
  sort?: string;
};

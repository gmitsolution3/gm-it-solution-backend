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

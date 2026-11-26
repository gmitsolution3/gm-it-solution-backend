import { Schema, model } from "mongoose";
import { TJobApplication } from "./job-applications.types";

const jobApplicationSchema = new Schema<TJobApplication>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "JobPosting",
      required: true,
    },
    coverLetter: { type: String, required: true },
    portfolioUrl: { type: String, required: false },
    resume: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

const JobApplication = model<TJobApplication>(
  "JobApplication",
  jobApplicationSchema,
);

export default JobApplication;

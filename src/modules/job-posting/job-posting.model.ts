import { Schema, model } from "mongoose";
import { TJobPosting, TSalaryRange } from "./job-posting.types";

const salaryRangeSchema = new Schema<TSalaryRange>(
  {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    currency: { type: String, required: true },
    period: { type: String, required: true },
  },
  { _id: false },
);

const jobPostingSchema = new Schema<TJobPosting>(
  {
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true },
    location: { type: String, required: true },
    employmentType: { type: String, required: true },
    workplaceType: { type: String, required: true },
    experienceLevel: { type: String, required: true },
    experienceRequired: { type: String, required: true },
    salaryRange: { type: salaryRangeSchema, required: true },
    description: { type: String, required: true },
    responsibilities: { type: [String], required: true },
    requirements: { type: [String], required: true },
    skills: { type: [String], required: true },
    benefits: { type: [String], required: true },
    applicationDeadline: { type: Date, required: true },
    openings: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
    contactEmail: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

const JobPosting = model<TJobPosting>("JobPosting", jobPostingSchema);

export default JobPosting;

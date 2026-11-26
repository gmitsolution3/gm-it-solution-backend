import { z } from "zod";

const createJobApplicationSchema = z.object({
  body: z
    .object({
      fullName: z.string().min(1, "Full name is required"),
      email: z.string().email("Valid email is required"),
      phone: z.string().min(1, "Phone is required"),
      jobId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid jobId format"),
      coverLetter: z.string().min(1, "Cover letter is required"),
      portfolioUrl: z.string().url("Invalid portfolio URL").optional(),
      resume: z.string().url("Valid resume URL is required"),
    })
    .strict(),
});

const jobApplicationIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Application ID is required"),
  }),
});

const jobApplicationByJobParamsSchema = z.object({
  params: z.object({
    jobId: z.string().min(1, "Job ID is required"),
  }),
});

export const jobApplicationsValidation = {
  createJobApplicationSchema,
  jobApplicationIdParamsSchema,
  jobApplicationByJobParamsSchema,
};

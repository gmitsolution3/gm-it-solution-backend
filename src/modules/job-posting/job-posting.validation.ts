import { z } from "zod";

const salaryRangeSchema = z
  .object({
    min: z.number(),
    max: z.number(),
    currency: z.string().min(1),
    period: z.string().min(1),
  })
  .strict();

const createJobPostingSchema = z.object({
  body: z
    .object({
      title: z.string().min(1, "Title is required"),
      department: z.string(),
      location: z.string(),
      employmentType: z.string(),
      workplaceType: z.string(),
      experienceLevel: z.string(),
      experienceRequired: z.string(),
      salaryRange: salaryRangeSchema,
      description: z.string(),
      responsibilities: z.array(z.string()).min(1),
      requirements: z.array(z.string()).min(1),
      skills: z.array(z.string()).min(1),
      benefits: z.array(z.string()).min(1),
      applicationDeadline: z
        .string()
        .datetime({ offset: true })
        .or(z.coerce.date()),
      openings: z.number(),
      isActive: z.boolean(),
      contactEmail: z.string().email(),
    })
    .strict(),
});

const updateJobPostingSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Job posting ID is required"),
  }),
  body: createJobPostingSchema.shape.body.partial().strict(),
});

const jobPostingIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Job posting ID is required"),
  }),
});

export const jobPostingValidation = {
  createJobPostingSchema,
  updateJobPostingSchema,
  jobPostingIdParamsSchema,
};

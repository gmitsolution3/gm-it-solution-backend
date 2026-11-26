import { z } from "zod";

const createCaseStudySchema = z.object({
  body: z
    .object({
      portfolioId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid portfolioId format"),
      overview: z.string().min(1, "Overview is required"),
      challenge: z.string().min(1, "Challenge is required"),
      solution: z.string().min(1, "Solution is required"),
      features: z
        .array(z.string().min(1))
        .min(1, "At least one feature is required"),
      technologies: z
        .array(z.string().min(1))
        .min(1, "At least one technology is required"),
      results: z.string().min(1, "Results are required"),
    })
    .strict(),
});

const updateCaseStudySchema = z.object({
  params: z.object({
    id: z.string().min(1, "Case study ID is required"),
  }),
  body: createCaseStudySchema.shape.body.partial().strict(),
});

const caseStudyIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Case study ID is required"),
  }),
});

export const caseStudiesValidation = {
  createCaseStudySchema,
  updateCaseStudySchema,
  caseStudyIdParamsSchema,
};

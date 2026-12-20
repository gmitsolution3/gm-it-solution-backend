import { z } from "zod";

const createPortfolioSchema = z.object({
  body: z
    .object({
      title: z.string().min(1, "Title is required"),
      category: z.string().min(1, "Category is required"),
      description: z.string().min(1, "Description is required"),
      image: z.string().min(1, "Image is required"),
      imagePublicId: z.string().optional(),
      url: z.string().url("Valid URL is required"),
      featured: z.boolean().optional(),
    })
    .strict(),
});

const updatePortfolioSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Portfolio ID is required"),
  }),
  body: createPortfolioSchema.shape.body.partial().strict(),
});

const portfolioIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Portfolio ID is required"),
  }),
});

export const portfoliosValidation = {
  createPortfolioSchema,
  updatePortfolioSchema,
  portfolioIdParamsSchema,
};

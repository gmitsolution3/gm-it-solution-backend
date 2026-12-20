import { z } from "zod";

const createBlogSchema = z.object({
  body: z
    .object({
      title: z.string().min(1, "Title is required"),
      excerpt: z.string().min(1, "Excerpt is required"),
      content: z.string().min(1, "Content is required"),
      category: z.string().min(1, "Category is required"),
      author: z.string().min(1, "Author is required"),
      date: z.string().datetime({ offset: true }).or(z.coerce.date()),
      readTime: z.string().min(1, "Read time is required"),
      image: z.string().min(1, "Image is required"),
      imagePublicId: z.string().optional(),
      featured: z.boolean().optional(),
    })
    .strict(),
});

const updateBlogSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Blog ID is required"),
  }),
  body: createBlogSchema.shape.body.partial().strict(),
});

const blogIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Blog ID is required"),
  }),
});

export const blogValidation = {
  createBlogSchema,
  updateBlogSchema,
  blogIdParamsSchema,
};

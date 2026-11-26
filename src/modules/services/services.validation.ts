import { z } from "zod";

const createServiceSchema = z.object({
  body: z
    .object({
      icon: z.string().min(1, "Icon is required"),
      title: z.string().min(1, "Title is required"),
      description: z.string().min(1, "Description is required"),
      features: z
        .array(z.string().min(1))
        .min(1, "At least one feature is required"),
      technologies: z
        .array(z.string().min(1))
        .min(1, "At least one technology is required"),
      image: z.string().min(1, "Image is required"),
    })
    .strict(),
});

const updateServiceSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Service ID is required"),
  }),
  body: createServiceSchema.shape.body.partial().strict(),
});

const serviceIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Service ID is required"),
  }),
});

export const servicesValidation = {
  createServiceSchema,
  updateServiceSchema,
  serviceIdParamsSchema,
};

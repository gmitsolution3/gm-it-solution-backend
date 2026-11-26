import { z } from "zod";

const createSliderSchema = z.object({
  body: z
    .object({
      title: z.string().min(1, "Title is required"),
      highlight: z.string().min(1, "Highlight is required"),
      description: z.string().min(1, "Description is required"),
      ctaPrimary: z.string().min(1, "Primary CTA is required"),
      ctaSecondary: z.string().min(1, "Secondary CTA is required"),
      image: z.string().min(1, "Image is required"),
    })
    .strict(),
});

const updateSliderSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Slider ID is required"),
  }),
  body: createSliderSchema.shape.body.partial().strict(),
});

const sliderIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Slider ID is required"),
  }),
});

export const slidersValidation = {
  createSliderSchema,
  updateSliderSchema,
  sliderIdParamsSchema,
};

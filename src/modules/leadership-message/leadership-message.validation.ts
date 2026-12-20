import { z } from "zod";

const createLeadershipMessageSchema = z.object({
  body: z
    .object({
      role: z.enum(["chairman", "ceo"]),
      quote: z.string().optional(),
      image: z.string().min(1, "Image is required"),
      imagePublicId: z.string().optional(),
      message: z.string().min(1, "Message is required"),
      videoUrl: z.string().url("Valid video URL is required"),
    })
    .strict(),
});

const updateLeadershipMessageSchema = z.object({
  params: z.object({
    role: z.string().min(1, "Role or ID is required"),
  }),
  body: createLeadershipMessageSchema.shape.body.partial().strict(),
});

const leadershipRoleParamsSchema = z.object({
  params: z.object({
    role: z.string().min(1, "Role or ID is required"),
  }),
});

export const leadershipMessageValidation = {
  createLeadershipMessageSchema,
  updateLeadershipMessageSchema,
  leadershipRoleParamsSchema,
};

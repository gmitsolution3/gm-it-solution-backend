import { z } from "zod";

const createTeamMemberSchema = z.object({
  body: z
    .object({
      name: z.string().min(1, "Name is required"),
      role: z.string().min(1, "Role is required"),
      image: z.string().min(1, "Image is required"),
      imagePublicId: z.string().optional(),
      linkedin: z.string().url("Invalid LinkedIn URL").or(z.literal("")).optional(),
      facebook: z.string().url("Invalid Facebook URL").or(z.literal("")).optional(),
      whatsapp: z.string().trim().max(30, "WhatsApp number is too long").optional(),
    })
    .strict(),
});

const updateTeamMemberSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Team member ID is required"),
  }),
  body: createTeamMemberSchema.shape.body.partial().strict(),
});

const teamMemberIdParamsSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Team member ID is required"),
  }),
});

export const teamMembersValidation = {
  createTeamMemberSchema,
  updateTeamMemberSchema,
  teamMemberIdParamsSchema,
};

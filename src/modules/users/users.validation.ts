import { z } from "zod";

const upsertUserValidationSchema = z.object({
  body: z
    .object({
      name: z
        .string({ message: "Name must be a string" })
        .min(2, "Name must be at least 2 characters long"),
      email: z.string().email("Please provide a valid email address"),
      role: z
        .enum(["user", "admin"], {
          message: "Role must be either user or admin",
        })
        .optional(),
    })
    .strict(),
});

const userEmailParamsSchema = z.object({
  params: z.object({
    email: z.string().min(1, "Email is required"),
  }),
});

export const usersValidation = {
  upsertUserValidationSchema,
  userEmailParamsSchema,
};

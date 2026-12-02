import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(254),
  password: z.string().min(8, "Password must contain at least 8 characters").max(128)
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(254)
});

export const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, "Use at least 8 characters")
    .max(128, "Password is too long")
    .regex(/[A-Z]/, "Include an uppercase letter")
    .regex(/[0-9]/, "Include a number"),
  confirmPassword: z.string()
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match"
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

import * as z from "zod"

export const registerSchema = z.object({
    name: z
        .string({ message: "Name must be a string" })
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name cannot exceed 100 characters"),

    username: z
        .string({ message: "Username must be a string" })
        .min(3, "Username must be at least 3 characters")
        .max(50, "Username cannot exceed 50 characters")
        .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers and underscores"),

    email: z.email("jj"),

    password: z
        .string({ message: "Password must be a string" })
        .min(8, "Password must be at least 8 characters")
        .max(128, "Password cannot exceed 128 characters"),
});
export const otpSchema = z.object({
  userId: z.coerce.number().int().positive(),
  otp: z.string().regex(/^\d{6}$/)
});

export const loginSchema = z.object({
    usernameOrEmail : z
        .string({ message: "must be string" })
        .min(3, "must be at least 3 characters")
        .max(50, "cannot exceed 50 characters"),

        password: z
        .string({ message: "Password must be a string" })
        .min(8, "Password must be at least 8 characters")
        .max(128, "Password cannot exceed 128 characters"),
})

export const changePasswordSchema = z.object({
        oldPassword: z
        .string({ message: "Password must be a string" })
        .min(8, "Password must be at least 8 characters")
        .max(128, "Password cannot exceed 128 characters"),

        newPassword: z
        .string({ message: "Password must be a string" })
        .min(8, "Password must be at least 8 characters")
        .max(128, "Password cannot exceed 128 characters"),
})



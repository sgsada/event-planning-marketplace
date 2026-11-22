
import { z } from 'zod';

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must contain at least 2 characters.')
      .max(100, 'Full name cannot exceed 100 characters.'),

    email: z
      .string()
      .trim()
      .email('Please provide a valid email address.')
      .toLowerCase(),

    mobile: z
      .string()
      .regex(/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian mobile number.'),

    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters.')
      .max(128, 'Password cannot exceed 128 characters.'),

    confirmPassword: z.string(),

    role: z.enum(['customer', 'organizer']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;


export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email('Please provide a valid email address.')
    .toLowerCase(),

  password: z.string()
    .min(1, 'Password is required.'),
});

export type LoginInput = z.infer<typeof loginSchema>;



import { z } from 'zod';

export const createOrganizerSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, 'Business name must be at least 2 characters')
    .max(150),

  description: z
    .string()
    .trim()
    .max(2000)
    .optional(),

  businessCategory: z.enum([
    'decoration',
    'catering',
    'photography',
    'entertainment',
    'complete-planning',
  ]),

  contactPerson: z
    .string()
    .trim()
    .min(2, 'Contact person is required')
    .max(100),

  businessEmail: z
    .string()
    .trim()
    .email('Enter a valid business email'),

  businessMobile: z
    .string()
    .trim()
    .min(7, 'Enter a valid mobile number')
    .max(20),

  businessAddress: z
    .string()
    .trim()
    .min(5, 'Enter a complete business address')
    .max(500),

  serviceAreas: z
    .array(z.string().trim().min(2))
    .default([]),
});

export type CreateOrganizerInput = z.infer<
  typeof createOrganizerSchema
>;

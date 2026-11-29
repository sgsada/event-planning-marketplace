
import { z } from 'zod';

const organizerServiceBaseSchema = z.object({
  serviceName: z
    .string()
    .trim()
    .min(2, 'Service name must contain at least 2 characters')
    .max(150),

  category: z.enum([
    'decoration',
    'catering',
    'photography',
    'entertainment',
    'complete-planning',
  ]),

  description: z
    .string()
    .trim()
    .min(10, 'Description must contain at least 10 characters')
    .max(2000),

  pricingType: z.enum([
    'fixed',
    'starting-from',
    'custom-quote',
  ]),

  price: z.number().min(0).optional(),

  images: z.array(z.string().url()).default([]),

  isActive: z.boolean().default(true),
});

export const createOrganizerServiceSchema =
  organizerServiceBaseSchema.superRefine((data, ctx) => {
    if (
      data.pricingType !== 'custom-quote' &&
      data.price === undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Price is required for fixed or starting-from pricing',
        path: ['price'],
      });
    }

    if (
      data.pricingType === 'custom-quote' &&
      data.price !== undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Price should not be provided for custom quotes',
        path: ['price'],
      });
    }
  });

export const updateOrganizerServiceSchema =
  organizerServiceBaseSchema.partial().superRefine((data, ctx) => {
    if (
      data.pricingType !== undefined &&
      data.pricingType !== 'custom-quote' &&
      data.price === undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Price is required when setting fixed or starting-from pricing',
        path: ['price'],
      });
    }

    if (
      data.pricingType === 'custom-quote' &&
      data.price !== undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Price should not be provided for custom quotes',
        path: ['price'],
      });
    }
  });

export type CreateOrganizerServiceInput = z.infer<
  typeof createOrganizerServiceSchema
>;

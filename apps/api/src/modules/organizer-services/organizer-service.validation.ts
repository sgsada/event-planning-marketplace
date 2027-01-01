
import { z } from 'zod';

const organizerServiceItemSchema = z.object({
  _id: z.string().optional(),

  itemName: z
    .string()
    .trim()
    .min(1, 'Item name is required')
    .max(150),

  quantity: z
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1'),

  price: z
    .number()
    .positive('Item price must be greater than 0'),

  total: z
    .number()
    .positive('Item total must be greater than 0'),
});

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

  pricingType: z.literal('fixed'),

  items: z
    .array(organizerServiceItemSchema)
    .min(1, 'At least one service item is required'),

  totalPrice: z
    .number()
    .positive('Total price must be greater than 0'),

  price: z
    .number()
    .positive('Price must be greater than 0'),

  images: z.array(z.string().url()).default([]),

  isActive: z.boolean().default(true),
});

type ServicePricingData = {
  items?: Array<{
    quantity: number;
    price: number;
    total: number;
  }>;
  totalPrice?: number;
  price?: number;
};

const validateServiceTotals = (
  data: ServicePricingData,
  ctx: z.RefinementCtx,
) => {
  const pricingFields = [
    'items',
    'totalPrice',
    'price',
  ] as const;

  const suppliedFields = pricingFields.filter(
    (field) => data[field] !== undefined,
  );

  if (suppliedFields.length === 0) {
    return;
  }

  if (suppliedFields.length !== pricingFields.length) {
    ctx.addIssue({
      code: 'custom',
      message:
        'When updating pricing, items, totalPrice and price must all be provided',
      path: ['items'],
    });

    return;
  }

  const calculatedTotal = data.items!.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );

  const submittedItemsTotal = data.items!.reduce(
    (sum, item) => sum + item.total,
    0,
  );

  if (Math.abs(calculatedTotal - submittedItemsTotal) > 0.01) {
    ctx.addIssue({
      code: 'custom',
      message:
        'Each item total must equal quantity multiplied by price',
      path: ['items'],
    });
  }

  if (Math.abs(submittedItemsTotal - data.totalPrice!) > 0.01) {
    ctx.addIssue({
      code: 'custom',
      message:
        'Total price must equal the sum of all item totals',
      path: ['totalPrice'],
    });
  }

  if (Math.abs(data.price! - data.totalPrice!) > 0.01) {
    ctx.addIssue({
      code: 'custom',
      message: 'Price must match the total price',
      path: ['price'],
    });
  }
};

export const createOrganizerServiceSchema =
  organizerServiceBaseSchema.superRefine(validateServiceTotals);

export const updateOrganizerServiceSchema =
  organizerServiceBaseSchema
    .partial()
    .superRefine(validateServiceTotals);

export type CreateOrganizerServiceInput = z.infer<
  typeof createOrganizerServiceSchema
>;


import { z } from 'zod';

const galleryCategories = [
  'decoration',
  'birthday-theme',
  'balloon-decoration',
  'stage-decoration',
  'other',
] as const;

export const galleryOccasions = [
  'birthday',
  'wedding',
  'engagement',
  'anniversary',
  'baby-shower',
  'graduation',
  'corporate',
  'other',
] as const;

const decorationPackageItemSchema = z
  .object({
    _id: z.string().optional(),
    itemName: z.string().trim().min(1).max(150),
    quantity: z.number().int().min(1),
    unit: z.string().trim().min(1).max(30),
    unitPrice: z.number().min(0),
    isIncluded: z.boolean(),
    isRemovable: z.boolean(),
    isQuantityEditable: z.boolean(),
    minQuantity: z.number().int().min(1),
    maxQuantity: z.number().int().min(1).optional(),
  })
  .superRefine((item, ctx) => {
    if (item.quantity < item.minQuantity) {
      ctx.addIssue({
        code: 'custom',
        message: 'Quantity cannot be less than minimum quantity',
        path: ['quantity'],
      });
    }

    if (
      item.maxQuantity !== undefined &&
      item.maxQuantity < item.minQuantity
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Maximum quantity cannot be less than minimum quantity',
        path: ['maxQuantity'],
      });
    }

    if (
      item.maxQuantity !== undefined &&
      item.quantity > item.maxQuantity
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Quantity cannot exceed maximum quantity',
        path: ['quantity'],
      });
    }

    if (
      !item.isQuantityEditable &&
      item.maxQuantity !== undefined &&
      item.maxQuantity !== item.minQuantity
    ) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Non-editable quantity items must have matching minimum and maximum quantities',
        path: ['maxQuantity'],
      });
    }
  });

const organizerGalleryBaseSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(1000).optional(),
  category: z.enum(galleryCategories),
  occasion: z.enum(galleryOccasions),
  theme: z.string().trim().min(1).max(100),
  decorationType: z.string().trim().max(100).optional(),
  characterName: z.string().trim().max(100).optional(),
  birthdayNumber: z.number().int().min(0).max(120).optional(),
  packagePrice: z.number().min(0),
  packageItems: z
    .array(decorationPackageItemSchema)
    .min(1, 'At least one package item is required')
    .max(50),
});

const validatePackagePrice = (
  data: {
    packagePrice?: number;
    packageItems?: Array<{
      quantity: number;
      unitPrice: number;
      isIncluded: boolean;
    }>;
  },
  ctx: z.RefinementCtx,
) => {
  if (
    data.packagePrice === undefined ||
    data.packageItems === undefined
  ) {
    return;
  }

  const calculatedPrice = data.packageItems.reduce(
    (total, item) =>
      total +
      (item.isIncluded ? item.quantity * item.unitPrice : 0),
    0,
  );

  if (Math.abs(calculatedPrice - data.packagePrice) > 0.01) {
    ctx.addIssue({
      code: 'custom',
      message:
        'Package price must equal the total of all included default items',
      path: ['packagePrice'],
    });
  }
};

export const createOrganizerGallerySchema =
  organizerGalleryBaseSchema.superRefine(validatePackagePrice);

export const updateOrganizerGallerySchema = organizerGalleryBaseSchema
  .partial()
  .extend({
    isActive: z.boolean().optional(),
    isCover: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const pricingFields = ['packagePrice', 'packageItems'] as const;

    const suppliedFields = pricingFields.filter(
      (field) => data[field] !== undefined,
    );

    if (
      suppliedFields.length > 0 &&
      suppliedFields.length !== pricingFields.length
    ) {
      ctx.addIssue({
        code: 'custom',
        message:
          'When updating package pricing, packagePrice and packageItems must both be provided',
        path: ['packageItems'],
      });

      return;
    }

    validatePackagePrice(data, ctx);
  });

export type CreateOrganizerGalleryInput = z.infer<
  typeof createOrganizerGallerySchema
>;

export type UpdateOrganizerGalleryInput = z.infer<
  typeof updateOrganizerGallerySchema
>;

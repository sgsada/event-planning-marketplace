
import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const customerPackageCustomizationSchema = z
  .object({
    galleryPackageId: z
      .string()
      .min(1, 'Gallery package ID is required')
      .regex(objectIdRegex, 'Invalid gallery package ID'),

    packageItems: z
      .array(
        z
          .object({
            sourceItemId: z.string().optional(),
            serviceId: z.string().optional(),

            quantity: z
              .number()
              .int('Quantity must be a whole number')
              .min(1, 'Quantity must be at least 1'),

            isIncluded: z.boolean(),
          })
          .strict(),
      )
      .min(1, 'At least one package item is required')
      .max(60, 'Too many package items'),
  })
  .strict()
  .superRefine((data, ctx) => {
    const submittedIds = new Set<string>();

    data.packageItems.forEach((item, index) => {
      if (item.sourceItemId && item.serviceId) {
        ctx.addIssue({
          code: 'custom',
          message:
            'A package item cannot be both an original item and an additional service',
          path: ['packageItems', index],
        });
      }

      if (!item.sourceItemId && !item.serviceId) {
        ctx.addIssue({
          code: 'custom',
          message:
            'Each item must reference an original package item or an additional service',
          path: ['packageItems', index],
        });
      }

      for (const field of ['sourceItemId', 'serviceId'] as const) {
        const id = item[field];

        if (!id) continue;

        if (!objectIdRegex.test(id)) {
          ctx.addIssue({
            code: 'custom',
            message: `Invalid ${field}`,
            path: ['packageItems', index, field],
          });

          continue;
        }

        const normalizedId = id.toLowerCase();

        if (submittedIds.has(normalizedId)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Duplicate package items are not allowed',
            path: ['packageItems', index, field],
          });
        }

        submittedIds.add(normalizedId);
      }
    });
  });

export type CustomerPackageCustomizationInput = z.infer<
  typeof customerPackageCustomizationSchema
>;

import { z } from 'zod';

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const quotationItemSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(500).optional(),
  quantity: z.number().int().min(1).max(10000),
  unitPrice: z.number().finite().min(0).max(100000000),
});

const quotationFieldsSchema = {
  items: z.array(quotationItemSchema).min(1).max(50),
  discount: z.number().finite().min(0).max(100000000).default(0),
  termsAndConditions: z.string().trim().max(2000).optional(),
  validUntil: z.coerce.date().refine(
    (date) => date.getTime() > Date.now(),
    'Quotation validity date must be in the future',
  ),
};

// Existing enquiry quotations still require an organiser service.
export const createQuotationSchema = z.object({
  ...quotationFieldsSchema,
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2000),
  enquiryId: objectIdSchema,
  organizerServiceId: objectIdSchema,
});

// Custom event quotations do not require an organiser service,
// title, or overall description.
export const createEventQuotationSchema = z.object({
  ...quotationFieldsSchema,
  eventId: objectIdSchema,
});

export type CreateQuotationInput = z.infer<
  typeof createQuotationSchema
>;

export type CreateEventQuotationInput = z.infer<
  typeof createEventQuotationSchema
>;

import { z } from 'zod';

const quotationItemSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(500).optional(),
  quantity: z.number().int().min(1).max(10000),
  unitPrice: z.number().min(0).max(100000000),
});

const quotationFieldsSchema = {
  organizerServiceId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid organiser service ID'),

  title: z.string().trim().min(3).max(150),

  description: z.string().trim().min(10).max(2000),

  items: z.array(quotationItemSchema).min(1).max(50),

  discount: z.number().min(0).max(100000000).default(0),

  termsAndConditions: z.string().trim().max(2000).optional(),

  validUntil: z.coerce.date().refine(
    (date) => date.getTime() > Date.now(),
    'Quotation validity date must be in the future',
  ),
};

export const createQuotationSchema = z.object({
  ...quotationFieldsSchema,

  enquiryId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid enquiry ID'),
});

export const createEventQuotationSchema = z.object({
  ...quotationFieldsSchema,

  eventId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid event ID'),
});

export type CreateQuotationInput = z.infer<
  typeof createQuotationSchema
>;

export type CreateEventQuotationInput = z.infer<
  typeof createEventQuotationSchema
>;

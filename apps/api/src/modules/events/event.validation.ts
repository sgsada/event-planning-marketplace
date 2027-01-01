
import { z } from 'zod';

export const eventOccasions = [
  'birthday',
  'wedding',
  'engagement',
  'anniversary',
  'baby-shower',
  'graduation',
  'corporate-event',
  'other',
] as const;

export const createEventSchema = z.object({
  occasion: z.enum(eventOccasions).optional(),

  birthdayPersonName: z.string().trim().max(100).optional(),

  age: z.number().int().min(0).max(120).optional(),

  eventDate: z.coerce.date().optional(),

  eventTime: z.string().trim().optional(),

  venueAddress: z.string().trim().max(500).optional(),

  guestCount: z.number().int().min(1).optional(),

  theme: z.string().trim().max(100).optional(),

  themeImageId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid gallery image ID')
    .optional(),

  budget: z.number().min(0).optional(),

  venueType: z
    .enum(['indoor', 'outdoor', 'not-decided'])
    .optional(),

  additionalRequirements: z.string().trim().max(2000).optional(),

  status: z
    .enum(['draft', 'planning'])
    .optional(),

  quotationDeadline: z.coerce.date().optional(),
});

export const updateEventSchema = createEventSchema.partial();

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

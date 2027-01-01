
import { z } from 'zod';

export const directBookingSchema = z.object({
  customizationId: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      'Invalid customised package ID',
    ),

  eventId: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      'Invalid event ID',
    ),
});

export type DirectBookingInput = z.infer<
  typeof directBookingSchema
>;

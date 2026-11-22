
import { z } from 'zod';

export const createEnquirySchema = z.object({
  eventId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid event ID'),

  serviceType: z.enum([
    'decoration',
    'catering',
    'photography',
    'entertainment',
    'complete-planning',
  ]),

  message: z
    .string()
    .trim()
    .min(10, 'Message must contain at least 10 characters')
    .max(2000, 'Message cannot exceed 2000 characters'),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(['accepted', 'rejected', 'closed']),
});

export const respondToEnquirySchema = z.object({
  organizerResponse: z
    .string()
    .trim()
    .min(10, 'Response must contain at least 10 characters')
    .max(2000, 'Response cannot exceed 2000 characters'),
});

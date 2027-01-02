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

const optionalNumber = (schema: z.ZodNumber) =>
  z.preprocess(
    (value) =>
      typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : value === ''
          ? undefined
          : value,
    schema.optional(),
  );

const selectedServiceIdsSchema = z
  .preprocess(
    (value) => {
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }

      return value;
    },
    z.array(
      z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        'Invalid service ID',
      ),
    ).default([]),
  )
  .refine(
    (ids) => new Set(ids).size === ids.length,
    'Duplicate services are not allowed',
  );

const removeInspirationImageIdsSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }

    return value;
  },
  z.array(
    z.string().trim().min(1, 'Invalid inspiration image ID'),
  ).default([]),
).refine(
  (ids) => new Set(ids).size === ids.length,
  'Duplicate inspiration image IDs are not allowed',
);

const requestedQuotationServiceSchema = z.object({
  serviceType: z.enum([
    'party-host',
    'tattoo-artist',
    'dj',
    'mehendi-artist',
    'magician',
    'mascot',
    'balloon-decoration',
    'theme-character',
  ]),

  quantity: optionalNumber(
    z.number().int().min(1),
  ),

  crowdCount: optionalNumber(
    z.number().int().min(1),
  ),

  speakerCount: optionalNumber(
    z.number().int().min(1),
  ),

  notes: z.string().trim().max(1000).optional(),
});

const requestedServicesSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }

    return value;
  },
  z.array(requestedQuotationServiceSchema).default([]),
).refine(
  (services) => {
    const serviceTypes = services.map(
      (service) => service.serviceType,
    );

    return new Set(serviceTypes).size === serviceTypes.length;
  },
  'Duplicate requested services are not allowed',
);

export const createEventSchema = z.object({
  occasion: z.enum(eventOccasions).optional(),

  birthdayPersonName: z.string().trim().max(100).optional(),

  age: optionalNumber(
    z.number().int().min(0).max(120),
  ),

  eventDate: z.preprocess(
    (value) =>
      value === '' || value === undefined
        ? undefined
        : value,
    z.coerce.date().optional(),
  ),

  eventTime: z.string().trim().optional(),

  venueAddress: z.string().trim().max(500).optional(),

  guestCount: optionalNumber(
    z.number().int().min(1),
  ),

  theme: z.string().trim().max(100).optional(),

  themeImageId: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string()
      .regex(/^[0-9a-fA-F]{24}$/, 'Invalid gallery image ID')
      .optional(),
  ),

  budget: optionalNumber(
    z.number().min(0),
  ),

  venueType: z.enum([
    'indoor',
    'outdoor',
    'not-decided',
  ]).optional(),

  additionalRequirements: z.string().trim().max(2000).optional(),

  selectedServiceIds: selectedServiceIdsSchema,

  requestedServices: requestedServicesSchema,

  status: z.enum(['draft', 'planning']).optional(),

  quotationDeadline: z.preprocess(
    (value) =>
      value === '' || value === undefined
        ? undefined
        : value,
    z.coerce.date().optional(),
  ),
});

export const updateEventSchema = createEventSchema
  .partial()
  .extend({
    removeInspirationImageIds:
      removeInspirationImageIdsSchema.optional(),
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
import mongoose, { Schema } from 'mongoose';

const selectedEventServiceSchema = new Schema(
  {
    serviceId: {
      type: Schema.Types.ObjectId,
      ref: 'OrganizerService',
      required: true,
    },

    serviceName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        'decoration',
        'catering',
        'photography',
        'entertainment',
        'complete-planning',
      ],
      required: true,
    },

    pricingType: {
      type: String,
      enum: ['fixed', 'starting-from'],
      required: true,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

// Services customers request quotations for.
const requestedQuotationServiceSchema = new Schema(
  {
    serviceType: {
      type: String,
      enum: [
        'party-host',
        'tattoo-artist',
        'dj',
        'mehendi-artist',
        'magician',
        'mascot',
        'balloon-decoration',
        'theme-character',
      ],
      required: true,
    },

    quantity: {
      type: Number,
      min: 1,
    },

    crowdCount: {
      type: Number,
      min: 1,
    },

    speakerCount: {
      type: Number,
      min: 1,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  { _id: false },
);

const inspirationImageSchema = new Schema(
  {
    mediaUrl: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const eventSchema = new Schema(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    occasion: {
      type: String,
      enum: [
        'birthday',
        'wedding',
        'engagement',
        'anniversary',
        'baby-shower',
        'graduation',
        'corporate-event',
        'other',
      ],
      default: 'birthday',
      index: true,
    },

    birthdayPersonName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    age: {
      type: Number,
      min: 0,
      max: 120,
    },

    eventDate: {
      type: Date,
    },

    eventTime: {
      type: String,
      trim: true,
    },

    venueAddress: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    guestCount: {
      type: Number,
      min: 1,
    },

    theme: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    themeImageId: {
      type: Schema.Types.ObjectId,
      ref: 'OrganizerGallery',
      default: null,
    },

    themeImageUrl: {
      type: String,
      trim: true,
      default: null,
    },

    // Images uploaded by customers as event inspiration.
    inspirationImages: {
      type: [inspirationImageSchema],
      default: [],
    },

    budget: {
      type: Number,
      min: 0,
    },

    venueType: {
      type: String,
      enum: ['indoor', 'outdoor', 'not-decided'],
      default: 'not-decided',
    },

    additionalRequirements: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    // Services already selected and booked.
    selectedServices: {
      type: [selectedEventServiceSchema],
      default: [],
    },

    // Additional services requested by the customer for quotation.
    requestedServices: {
      type: [requestedQuotationServiceSchema],
      default: [],
    },

    selectedServicesTotal: {
      type: Number,
      min: 0,
      default: 0,
    },

    visibility: {
      type: String,
      enum: ['private', 'public'],
      default: 'private',
      index: true,
    },

    quotationDeadline: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: [
        'draft',
        'planning',
        'confirmed',
        'completed',
        'cancelled',
      ],
      default: 'draft',
    },
  },
  {
    timestamps: true,
  },
);

eventSchema.index({
  visibility: 1,
  status: 1,
  eventDate: 1,
  createdAt: -1,
});

const Event = mongoose.model('Event', eventSchema);

export default Event;
import mongoose, { Schema, type Document } from 'mongoose';

export type QuotationStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'cancelled'
  | 'completed';

export type QuotationType = 'enquiry' | 'event';

export interface IQuotation extends Document {
  quotationType: QuotationType;
  enquiryId?: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  organizerId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  organizerServiceId?: mongoose.Types.ObjectId;

  title: string;
  description: string;

  items: {
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];

  subtotal: number;
  discount: number;
  totalAmount: number;
  currency: string;
  termsAndConditions?: string;
  validUntil: Date;
  status: QuotationStatus;

  createdAt: Date;
  updatedAt: Date;
}

const quotationItemSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

const quotationSchema = new Schema<IQuotation>(
  {
    quotationType: {
      type: String,
      enum: ['enquiry', 'event'],
      default: 'enquiry',
      required: true,
    },

    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: 'Enquiry',
      required: function (this: IQuotation) {
        return this.quotationType === 'enquiry';
      },
    },

    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    organizerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },

    organizerServiceId: {
      type: Schema.Types.ObjectId,
      ref: 'OrganizerService',
      required: function (this: IQuotation) {
        return this.quotationType === 'enquiry';
      },
    },

    // Overall title is optional for direct event quotations.
    title: {
      type: String,
      trim: true,
      default: '',
      maxlength: 150,
    },

    // Overall description is optional for direct event quotations.
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },

    items: {
      type: [quotationItemSchema],
      required: true,
      validate: {
        validator: (items: unknown[]) =>
          Array.isArray(items) && items.length > 0,
        message: 'A quotation must contain at least one item.',
      },
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },

    termsAndConditions: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    validUntil: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        'pending',
        'accepted',
        'rejected',
        'expired',
        'cancelled',
        'completed',
      ],
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// One quotation per enquiry.
quotationSchema.index(
  { enquiryId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      enquiryId: { $type: 'objectId' },
    },
    name: 'unique_enquiry_quotation',
  },
);

// One quotation per organiser for each event.
quotationSchema.index(
  { eventId: 1, organizerId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      quotationType: 'event',
    },
    name: 'unique_event_organizer_quotation',
  },
);

const Quotation = mongoose.model<IQuotation>(
  'Quotation',
  quotationSchema,
);

export default Quotation;
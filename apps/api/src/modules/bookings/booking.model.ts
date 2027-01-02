import mongoose, { Schema, type Document } from 'mongoose';

export type BookingStatus =
  | 'pending-payment'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled'
  | 'payment-failed';

export interface IBooking extends Document {
  quotationId?: mongoose.Types.ObjectId;
  enquiryId?: mongoose.Types.ObjectId;

  customerId: mongoose.Types.ObjectId;
  organizerId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;

  organizerServiceId?: mongoose.Types.ObjectId;

  galleryPackageId?: mongoose.Types.ObjectId;
  customizationId?: mongoose.Types.ObjectId;

  amount: number;
  currency: string;
  status: BookingStatus;

  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    quotationId: {
      type: Schema.Types.ObjectId,
      ref: 'Quotation',
      required: false,
    },

    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: 'Enquiry',
      required: false,
      index: true,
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
      required: false,
    },

    galleryPackageId: {
      type: Schema.Types.ObjectId,
      ref: 'OrganizerGallery',
      required: false,
    },

    customizationId: {
      type: Schema.Types.ObjectId,
      ref: 'CustomerPackageCustomization',
      required: false,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },

    status: {
      type: String,
      enum: [
        'pending-payment',
        'confirmed',
        'in-progress',
        'completed',
        'cancelled',
        'payment-failed',
      ],
      default: 'pending-payment',
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Only actual quotation IDs must be unique.
// Direct bookings without quotation IDs are allowed.
bookingSchema.index(
  { quotationId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      quotationId: { $type: 'objectId' },
    },
  },
);

// Prevent multiple bookings for the same original gallery package
// by the same customer for the same event.
//
// Different packages for the same event are allowed.
// Different events can use the same original package.
bookingSchema.index(
  {
    customerId: 1,
    galleryPackageId: 1,
    eventId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      galleryPackageId: { $type: 'objectId' },
    },
  },
);

const Booking = mongoose.model<IBooking>(
  'Booking',
  bookingSchema,
);

export default Booking;
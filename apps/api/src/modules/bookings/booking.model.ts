import mongoose, { Schema, type Document } from 'mongoose';

export type BookingStatus =
  | 'pending-payment'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled'
  | 'payment-failed';

export interface IBooking extends Document {
  quotationId: mongoose.Types.ObjectId;
  enquiryId?: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  organizerId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  organizerServiceId: mongoose.Types.ObjectId;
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
      required: true,
      unique: true,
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
    },
    organizerServiceId: {
      type: Schema.Types.ObjectId,
      ref: 'OrganizerService',
      required: true,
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
  { timestamps: true },
);

const Booking = mongoose.model<IBooking>('Booking', bookingSchema);

export default Booking;
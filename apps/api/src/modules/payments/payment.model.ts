import mongoose, { Schema, type Document } from 'mongoose';

export type PaymentStatus =
  | 'created'
  | 'authorized'
  | 'captured'
  | 'failed'
  | 'refunded';

export interface IPayment extends Document {
  bookingId: mongoose.Types.ObjectId;

  // Optional for direct customised-package bookings.
  quotationId?: mongoose.Types.ObjectId;

  customerId: mongoose.Types.ObjectId;
  organizerId: mongoose.Types.ObjectId;

  gateway: 'razorpay';
  gatewayOrderId: string;
  gatewayPaymentId?: string;

  amount: number;
  currency: string;
  status: PaymentStatus;

  receipt: string;
  paidAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },

    quotationId: {
      type: Schema.Types.ObjectId,
      ref: 'Quotation',
      required: false,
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

    gateway: {
      type: String,
      enum: ['razorpay'],
      default: 'razorpay',
      required: true,
    },

    gatewayOrderId: {
      type: String,
      required: true,
      unique: true,
    },

    gatewayPaymentId: {
      type: String,
      sparse: true,
      unique: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },

    status: {
      type: String,
      enum: [
        'created',
        'authorized',
        'captured',
        'failed',
        'refunded',
      ],
      default: 'created',
      index: true,
    },

    receipt: {
      type: String,
      required: true,
      unique: true,
    },

    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// One payment record per booking.
// Failed payment retries update this same record.
paymentSchema.index(
  { bookingId: 1 },
  { unique: true },
);

const Payment = mongoose.model<IPayment>(
  'Payment',
  paymentSchema,
);

export default Payment;
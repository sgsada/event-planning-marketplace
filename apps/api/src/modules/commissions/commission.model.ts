
import mongoose, { Schema, type Document } from 'mongoose';

export type CommissionStatus =
  | 'pending'
  | 'available'
  | 'paid'
  | 'reversed';

export interface ICommission extends Document {
  bookingId: mongoose.Types.ObjectId;
  paymentId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  organizerId: mongoose.Types.ObjectId;
  grossAmount: number;
  commissionRateBps: number;
  commissionAmount: number;
  organizerAmount: number;
  currency: string;
  status: CommissionStatus;
  createdAt: Date;
  updatedAt: Date;
}

const commissionSchema = new Schema<ICommission>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
      required: true,
      unique: true,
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
    // All monetary values are stored in paise.
    grossAmount: {
      type: Number,
      required: true,
      min: 1,
    },
    // 1500 basis points = 15%.
    commissionRateBps: {
      type: Number,
      required: true,
      min: 0,
      max: 10000,
    },
    commissionAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    organizerAmount: {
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
      enum: ['pending', 'available', 'paid', 'reversed'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true },
);

const Commission = mongoose.model<ICommission>(
  'Commission',
  commissionSchema,
);

export default Commission;

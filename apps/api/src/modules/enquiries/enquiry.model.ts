
import mongoose, { Schema, type Document } from 'mongoose';

export type EnquiryServiceType =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export type EnquiryStatus =
  | 'pending'
  | 'responded'
  | 'accepted'
  | 'rejected'
  | 'closed';

export interface IEnquiry extends Document {
  customerId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  organizerId?: mongoose.Types.ObjectId;
  organizerServiceId?: mongoose.Types.ObjectId;
  serviceType: EnquiryServiceType;
  message: string;
  status: EnquiryStatus;
  organizerResponse?: string;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    customerId: {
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

    organizerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },

    organizerServiceId: {
      type: Schema.Types.ObjectId,
      ref: 'OrganizerService',
      index: true,
    },

    serviceType: {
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

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    status: {
      type: String,
      enum: ['pending', 'responded', 'accepted', 'rejected', 'closed'],
      default: 'pending',
    },

    organizerResponse: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
  },
);

const Enquiry = mongoose.model<IEnquiry>('Enquiry', enquirySchema);

export default Enquiry;

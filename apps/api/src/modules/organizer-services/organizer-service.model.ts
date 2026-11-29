
import mongoose, { Schema, type Document } from 'mongoose';

export type ServiceCategory =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export type PricingType =
  | 'fixed'
  | 'starting-from'
  | 'custom-quote';

export interface IOrganizerService extends Document {
  organizerId: mongoose.Types.ObjectId;
  serviceName: string;
  category: ServiceCategory;
  description: string;
  pricingType: PricingType;
  price?: number;
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const organizerServiceSchema = new Schema<IOrganizerService>(
  {
    organizerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    serviceName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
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

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    pricingType: {
      type: String,
      enum: ['fixed', 'starting-from', 'custom-quote'],
      required: true,
    },

    price: {
      type: Number,
      min: 0,
    },

    images: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const OrganizerService = mongoose.model<IOrganizerService>(
  'OrganizerService',
  organizerServiceSchema,
);

export default OrganizerService;

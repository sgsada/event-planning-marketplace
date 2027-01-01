
import mongoose, { Schema, type Document } from 'mongoose';

export type ServiceCategory =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export type PricingType = 'fixed';

export interface IOrganizerServiceItem {
  _id?: mongoose.Types.ObjectId;
  itemName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface IOrganizerService extends Document {
  organizerId: mongoose.Types.ObjectId;
  serviceName: string;
  category: ServiceCategory;
  description: string;
  pricingType: PricingType;
  items: IOrganizerServiceItem[];
  totalPrice: number;
  price: number;
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const organizerServiceItemSchema = new Schema<IOrganizerServiceItem>(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },

    price: {
      type: Number,
      required: true,
      min: 0.01,
    },

    total: {
      type: Number,
      required: true,
      min: 0.01,
    },
  },
);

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
      enum: ['fixed'],
      default: 'fixed',
      required: true,
    },

    items: {
      type: [organizerServiceItemSchema],
      required: true,
      validate: {
        validator: (items: IOrganizerServiceItem[]) =>
          items.length > 0,
        message: 'At least one service item is required',
      },
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0.01,
    },

    price: {
      type: Number,
      required: true,
      min: 0.01,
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

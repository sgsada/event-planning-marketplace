
import mongoose, { Schema, type Document } from 'mongoose';

export type BusinessCategory =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export interface IOrganizer extends Document {
  userId: mongoose.Types.ObjectId;
  businessName: string;
  description?: string;
  businessCategory: BusinessCategory;
  contactPerson: string;
  businessEmail: string;
  businessMobile: string;
  businessAddress: string;
  serviceAreas: string[];
  logo?: string;
  createdAt: Date;
  updatedAt: Date;
}

const organizerSchema = new Schema<IOrganizer>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },

    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    businessCategory: {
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

    contactPerson: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    businessEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    businessMobile: {
      type: String,
      required: true,
      trim: true,
    },

    businessAddress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    serviceAreas: {
      type: [String],
      default: [],
    },

    logo: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const Organizer = mongoose.model<IOrganizer>(
  'Organizer',
  organizerSchema,
);

export default Organizer;

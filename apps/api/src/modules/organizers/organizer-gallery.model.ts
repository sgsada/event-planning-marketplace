
import mongoose, { Schema, type Document } from 'mongoose';

export type GalleryCategory =
  | 'decoration'
  | 'birthday-theme'
  | 'balloon-decoration'
  | 'stage-decoration'
  | 'other';

export type GalleryMediaType = 'image' | 'video';

export interface IOrganizerGallery extends Document {
  organizerId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  mediaType: GalleryMediaType;
  mediaUrl: string;
  thumbnailUrl?: string;
  publicId?: string;
  category: GalleryCategory;
  theme?: string;
  isActive: boolean;
  isCover: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const organizerGallerySchema = new Schema<IOrganizerGallery>(
  {
    organizerId: {
      type: Schema.Types.ObjectId,
      ref: 'Organizer',
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    mediaType: {
      type: String,
      enum: ['image', 'video'],
      required: true,
    },

    mediaUrl: {
      type: String,
      required: true,
      trim: true,
    },

    thumbnailUrl: {
      type: String,
      trim: true,
    },

    publicId: {
      type: String,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        'decoration',
        'birthday-theme',
        'balloon-decoration',
        'stage-decoration',
        'other',
      ],
      default: 'decoration',
      required: true,
    },

    // Birthday theme selected by the organizer
    theme: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isCover: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

organizerGallerySchema.index({
  organizerId: 1,
  createdAt: -1,
});

organizerGallerySchema.index({
  theme: 1,
  isActive: 1,
  createdAt: -1,
});

organizerGallerySchema.index(
  { organizerId: 1, isCover: 1 },
  {
    unique: true,
    partialFilterExpression: { isCover: true },
  },
);

const OrganizerGallery = mongoose.model<IOrganizerGallery>(
  'OrganizerGallery',
  organizerGallerySchema,
);

export default OrganizerGallery;

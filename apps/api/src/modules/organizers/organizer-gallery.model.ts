
import mongoose, { Schema, type Document } from 'mongoose';

export type GalleryCategory =
  | 'decoration'
  | 'birthday-theme'
  | 'balloon-decoration'
  | 'stage-decoration'
  | 'other';

export type GalleryOccasion =
  | 'birthday'
  | 'wedding'
  | 'engagement'
  | 'anniversary'
  | 'baby-shower'
  | 'graduation'
  | 'corporate'
  | 'other';

export type GalleryMediaType = 'image' | 'video';

export interface IDecorationPackageItem {
  _id?: mongoose.Types.ObjectId;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  isIncluded: boolean;
  isRemovable: boolean;
  isQuantityEditable: boolean;
  minQuantity: number;
  maxQuantity?: number;
}

export interface IDecorationPackage {
  price: number;
  items: IDecorationPackageItem[];
}

export interface IOrganizerGallery extends Document {
  organizerId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  mediaType: GalleryMediaType;
  mediaUrl: string;
  thumbnailUrl?: string;
  publicId?: string;
  category: GalleryCategory;
  occasion: GalleryOccasion;
  theme?: string;

  decorationType?: string;
  characterName?: string;
  birthdayNumber?: number;
  packagePrice: number;
  packageItems: IDecorationPackageItem[];

  isActive: boolean;
  isCover: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const decorationPackageItemSchema =
  new Schema<IDecorationPackageItem>(
    {
      itemName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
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

      unit: {
        type: String,
        required: true,
        trim: true,
        default: 'piece',
      },

      unitPrice: {
        type: Number,
        required: true,
        min: 0,
      },

      isIncluded: {
        type: Boolean,
        default: true,
      },

      isRemovable: {
        type: Boolean,
        default: true,
      },

      isQuantityEditable: {
        type: Boolean,
        default: false,
      },

      minQuantity: {
        type: Number,
        default: 1,
        min: 1,
      },

      maxQuantity: {
        type: Number,
        min: 1,
      },
    },
    { _id: true },
  );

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

    occasion: {
      type: String,
      enum: [
        'birthday',
        'wedding',
        'engagement',
        'anniversary',
        'baby-shower',
        'graduation',
        'corporate',
        'other',
      ],
      default: 'birthday',
      required: true,
      index: true,
    },

    theme: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },

    decorationType: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    characterName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    birthdayNumber: {
      type: Number,
      min: 0,
      max: 120,
      validate: {
        validator: (value: number) =>
          value === undefined || Number.isInteger(value),
        message: 'Birthday number must be a whole number',
      },
    },

    packagePrice: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    packageItems: {
      type: [decorationPackageItemSchema],
      default: [],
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
  occasion: 1,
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


import mongoose, { Schema, type Document } from 'mongoose';

export interface ICustomerPackageItem {
  sourceItemId?: mongoose.Types.ObjectId;
  serviceId?: mongoose.Types.ObjectId;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  isIncluded: boolean;
}

export interface ICustomerPackageCustomization extends Document {
  customerId: mongoose.Types.ObjectId;
  galleryPackageId: mongoose.Types.ObjectId;
  organizerId: mongoose.Types.ObjectId;

  title: string;
  description?: string;
  category: string;
  occasion: string;
  theme?: string;
  mediaUrl: string;

  packageItems: ICustomerPackageItem[];
  packagePrice: number;
  isCustomised: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const customerPackageItemSchema =
  new Schema<ICustomerPackageItem>(
    {
      sourceItemId: {
        type: Schema.Types.ObjectId,
      },

      serviceId: {
        type: Schema.Types.ObjectId,
        ref: 'OrganizerService',
      },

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
        required: true,
        default: true,
      },
    },
    { _id: true },
  );

const customerPackageCustomizationSchema =
  new Schema<ICustomerPackageCustomization>(
    {
      customerId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
      },

      galleryPackageId: {
        type: Schema.Types.ObjectId,
        ref: 'OrganizerGallery',
        required: true,
      },

      organizerId: {
        type: Schema.Types.ObjectId,
        ref: 'Organizer',
        required: true,
      },

      title: {
        type: String,
        required: true,
        trim: true,
      },

      description: {
        type: String,
        trim: true,
      },

      category: {
        type: String,
        required: true,
      },

      occasion: {
        type: String,
        required: true,
      },

      theme: {
        type: String,
        trim: true,
      },

      mediaUrl: {
        type: String,
        required: true,
      },

      packageItems: {
        type: [customerPackageItemSchema],
        required: true,
        validate: {
          validator: (items: ICustomerPackageItem[]) =>
            Array.isArray(items) && items.length > 0,
          message: 'At least one package item is required',
        },
      },

      packagePrice: {
        type: Number,
        required: true,
        min: 0,
      },

      isCustomised: {
        type: Boolean,
        default: false,
      },
    },
    { timestamps: true },
  );

customerPackageCustomizationSchema.index(
  { customerId: 1, galleryPackageId: 1 },
  { unique: true },
);

const CustomerPackageCustomization =
  mongoose.model<ICustomerPackageCustomization>(
    'CustomerPackageCustomization',
    customerPackageCustomizationSchema,
  );

export default CustomerPackageCustomization;

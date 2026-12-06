
import mongoose, { Schema, type Document } from 'mongoose';

export interface ICustomerGalleryShortlist extends Document {
  customerId: mongoose.Types.ObjectId;
  galleryItemId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const customerGalleryShortlistSchema =
  new Schema<ICustomerGalleryShortlist>(
    {
      customerId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      galleryItemId: {
        type: Schema.Types.ObjectId,
        ref: 'OrganizerGallery',
        required: true,
      },
    },
    {
      timestamps: true,
    },
  );

customerGalleryShortlistSchema.index(
  { customerId: 1, galleryItemId: 1 },
  { unique: true },
);

customerGalleryShortlistSchema.index({ customerId: 1, createdAt: -1 });

const CustomerGalleryShortlist =
  mongoose.model<ICustomerGalleryShortlist>(
    'CustomerGalleryShortlist',
    customerGalleryShortlistSchema,
  );

export default CustomerGalleryShortlist;

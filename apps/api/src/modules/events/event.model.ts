
import mongoose, { Schema } from 'mongoose';

const eventSchema = new Schema(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    birthdayPersonName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    age: {
      type: Number,
      min: 0,
      max: 120,
    },

    eventDate: {
      type: Date,
    },

    eventTime: {
      type: String,
      trim: true,
    },

    venueAddress: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    guestCount: {
      type: Number,
      min: 1,
    },

    theme: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    budget: {
      type: Number,
      min: 0,
    },

    venueType: {
      type: String,
      enum: ['indoor', 'outdoor', 'not-decided'],
      default: 'not-decided',
    },

    additionalRequirements: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    // Controls whether organisers can discover this event
    visibility: {
      type: String,
      enum: ['private', 'public'],
      default: 'private',
      index: true,
    },

    // Optional deadline for receiving quotations
    quotationDeadline: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ['draft', 'planning', 'confirmed', 'completed', 'cancelled'],
      default: 'draft',
    },
  },
  {
    timestamps: true,
  }
);

// Efficient lookup of published events
eventSchema.index({
  visibility: 1,
  status: 1,
  eventDate: 1,
  createdAt: -1,
});

const Event = mongoose.model('Event', eventSchema);

export default Event;

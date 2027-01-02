
import mongoose, { Schema, type Document } from 'mongoose';

export type UserRole = 'customer' | 'organizer';

export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface IUser extends Document {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  role: UserRole;
  status: UserStatus;

  // Password reset fields
  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;

  // Refresh session fields
  refreshTokenHash?: string;
  refreshTokenExpires?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },

    role: {
      type: String,
      enum: ['customer', 'organizer'],
      required: true,
    },

    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
    },

    // Password reset fields
    passwordResetTokenHash: {
      type: String,
      select: false,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
    },

    // Refresh session fields
    refreshTokenHash: {
      type: String,
      select: false,
    },

    refreshTokenExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model<IUser>('User', userSchema);

export default User;

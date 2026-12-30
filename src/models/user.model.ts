import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import type { IUser, IUserMethods, UserModel } from '../types/user.types.js';
import {
  EMAIL_REGEX,
  PASSWORD_START_LETTER_REGEX,
  PHONE_REGEX,
} from '../validators/auth.validator.js';

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters long.'],
      maxlength: [500, 'Name cannot exceed 500 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please enter a valid email address.'],
    },
    password: {
      type: String,
      required: false,
      minlength: [8, 'Password must be at least 8 characters long.'],
      match: [
        PASSWORD_START_LETTER_REGEX,
        'Password must start with an alphabetic letter.',
      ],
      select: false,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      select: false,
    },
    age: {
      type: Number,
      min: [1, 'Age must be at least 1.'],
      max: [150, 'Age cannot exceed 150.'],
      validate: {
        validator: (value: number | undefined): boolean =>
          value === undefined || Number.isInteger(value),
        message: 'Age must be a whole number.',
      },
    },
    phone: {
      type: String,
      required: false,
      trim: true,
      match: [
        PHONE_REGEX,
        'Please enter a valid phone number (7–20 digits, optional +, spaces, dashes, or parentheses).',
      ],
    },
    refreshTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    refreshTokenExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (): Promise<void> {
  const password = this.password;
  if (!password || !this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(password, salt);
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

const User: UserModel = mongoose.model<IUser, UserModel>('User', userSchema);

export default User;

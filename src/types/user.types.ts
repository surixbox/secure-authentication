import type { Model, Types } from 'mongoose';

export interface IUser {
  name: string;
  email: string;
  password?: string | undefined;
  age?: number | undefined;
  phone?: string | undefined;
  googleId?: string | undefined;
  refreshTokenHash: string | null;
  refreshTokenExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export type UserModel = Model<IUser, Record<string, never>, IUserMethods>;

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  age?: number;
  phone: string;
  authMethods: Array<'email' | 'google'>;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthContext {
  userId: string;
}

export interface UserRecordLike {
  _id: Types.ObjectId | string;
  name: string;
  email: string;
  age?: number | undefined;
  phone?: string | undefined;
  password?: string | undefined;
  googleId?: string | undefined;
  createdAt: Date;
  updatedAt: Date;
}

export const toUserResponse = (user: UserRecordLike): UserResponse => {
  const response: UserResponse = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone ?? '',
    authMethods: [
      ...(user.password ? (['email'] as const) : []),
      ...(user.googleId ? (['google'] as const) : []),
    ],
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  if (user.age !== undefined) {
    response.age = user.age;
  }

  return response;
};

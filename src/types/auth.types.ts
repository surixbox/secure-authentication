import type { UserResponse } from './user.types.js';

export type DurationUnit = 's' | 'm' | 'h' | 'd';
export type DurationString = `${number}${DurationUnit}`;

export interface AccessTokenPayload {
  sub: string;
  userId: string;
  type: 'access';
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  sub: string;
  userId: string;
  type: 'refresh';
  jti: string;
  iat?: number;
  exp?: number;
}

export interface AuthResponse {
  message: string;
  accessToken: string;
  expiresIn: DurationString;
  user: UserResponse;
}

export type RefreshTokenResponse = AuthResponse;

export interface LogoutResponse {
  message: string;
}

export interface ProfileResponse {
  message: string;
  user: UserResponse;
}

export type ApiErrorCode =
  | 'TOKEN_MISSING'
  | 'TOKEN_INVALID'
  | 'TOKEN_EXPIRED'
  | 'USER_NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'REFRESH_MISSING'
  | 'REFRESH_INVALID'
  | 'REFRESH_EXPIRED'
  | 'REFRESH_REVOKED'
  | 'REFRESH_REUSED'
  | 'CSRF_FORBIDDEN'
  | 'CSRF_ORIGIN_MISMATCH'
  | 'CSRF_TOKEN_INVALID'
  | 'VALIDATION_ERROR'
  | 'INVALID_JSON'
  | 'DUPLICATE_EMAIL'
  | 'NOT_FOUND'
  | 'CORS_FORBIDDEN'
  | 'INTERNAL_ERROR';

export interface ApiErrorResponse {
  error: string;
  code?: ApiErrorCode;
}

export interface ValidationErrorResponse extends ApiErrorResponse {
  fields: Record<string, string>;
}

export type AuthRedirectError = 'unauthorized' | 'session_expired';

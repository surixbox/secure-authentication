import type { NextFunction, Request, Response } from 'express';
import User from '../models/user.model.js';
import type {
  ApiErrorResponse,
  AuthResponse,
  LogoutResponse,
  ProfileResponse,
  RefreshTokenPayload,
  RefreshTokenResponse,
  ValidationErrorResponse,
} from '../types/auth.types.js';
import { toUserResponse } from '../types/user.types.js';
import {
  REFRESH_COOKIE_NAME,
  clearAuthCookies,
  generateAccessToken,
  generateRefreshToken,
  getAccessExpiresIn,
  getCookie,
  getRefreshMaxAgeMs,
  hashToken,
  hashesMatch,
  setAuthCookies,
  verifyRefreshToken,
} from '../utils/token.js';
import {
  formatZodErrors,
  loginSchema,
  signupSchema,
} from '../validators/auth.validator.js';

const isJwtExpiredError = (error: unknown): boolean =>
  error instanceof Error && error.name === 'TokenExpiredError';

const isMongoDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 11000;

export const issueTokenPair = async (
  res: Response,
  userId: string
): Promise<string> => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);
  const refreshTokenHash = hashToken(refreshToken);
  const refreshTokenExpiresAt = new Date(Date.now() + getRefreshMaxAgeMs());

  await User.findByIdAndUpdate(userId, {
    refreshTokenHash,
    refreshTokenExpiresAt,
  });

  setAuthCookies(res, refreshToken);
  return accessToken;
};

export const googleCallback = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.user?.userId;
  if (!userId) {
    res.redirect('/signin?error=google_auth_failed');
    return;
  }

  try {
    await issueTokenPair(res, userId);
    res.redirect('/home');
  } catch (error: unknown) {
    next(error);
  }
};

export const signup = async (
  req: Request<Record<string, never>, AuthResponse | ValidationErrorResponse | ApiErrorResponse, unknown>,
  res: Response<AuthResponse | ValidationErrorResponse | ApiErrorResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = signupSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      const fields = formatZodErrors(parsed.error);
      res.status(400).json({
        error: Object.values(fields).join(' ') || 'Validation failed.',
        code: 'VALIDATION_ERROR',
        fields,
      });
      return;
    }

    const { name, email, password, age, phone } = parsed.data;
    const userPayload = {
      name,
      email,
      password,
      phone,
      ...(age !== undefined ? { age } : {}),
    };

    const user = await User.create(userPayload);
    const accessToken = await issueTokenPair(res, user._id.toString());

    res.status(201).json({
      message: 'Account created successfully.',
      accessToken,
      expiresIn: getAccessExpiresIn(),
      user: toUserResponse(user),
    });
  } catch (error: unknown) {
    if (isMongoDuplicateKeyError(error)) {
      const msg = 'An account with this email already exists.';
      res.status(409).json({
        error: msg,
        code: 'DUPLICATE_EMAIL',
        fields: { email: msg },
      });
      return;
    }

    next(error);
  }
};

export const login = async (
  req: Request<Record<string, never>, AuthResponse | ValidationErrorResponse | ApiErrorResponse, unknown>,
  res: Response<AuthResponse | ValidationErrorResponse | ApiErrorResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      const fields = formatZodErrors(parsed.error);
      res.status(400).json({
        error: Object.values(fields).join(' ') || 'Validation failed.',
        code: 'VALIDATION_ERROR',
        fields,
      });
      return;
    }

    const { email, password } = parsed.data;
    const user = await User.findOne({ email }).select('+password +googleId');

    if (!user) {
      res.status(401).json({
        error: 'Invalid email or password.',
        code: 'UNAUTHORIZED',
      });
      return;
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      res.status(401).json({
        error: 'Invalid email or password.',
        code: 'UNAUTHORIZED',
      });
      return;
    }

    const accessToken = await issueTokenPair(res, user._id.toString());

    res.status(200).json({
      message: 'Login successful.',
      accessToken,
      expiresIn: getAccessExpiresIn(),
      user: toUserResponse(user),
    });
  } catch (error: unknown) {
    next(error);
  }
};

export const refreshToken = async (
  req: Request,
  res: Response<RefreshTokenResponse | ApiErrorResponse>,
  next: NextFunction
): Promise<void> => {
  const token = getCookie(req, REFRESH_COOKIE_NAME);

  if (!token) {
    res.status(401).json({
      error: 'Refresh token is required. Please sign in again.',
      code: 'REFRESH_MISSING',
    });
    return;
  }

  let decoded: RefreshTokenPayload;
  try {
    decoded = verifyRefreshToken(token);
  } catch (error: unknown) {
    clearAuthCookies(res);
    if (isJwtExpiredError(error)) {
      res.status(401).json({
        error: 'Refresh token has expired. Please sign in again.',
        code: 'REFRESH_EXPIRED',
      });
      return;
    }
    res.status(401).json({
      error: 'Invalid refresh token. Please sign in again.',
      code: 'REFRESH_INVALID',
    });
    return;
  }

  try {
    const user = await User.findById(decoded.userId).select(
      '+refreshTokenHash +refreshTokenExpiresAt +password +googleId'
    );

    if (!user || !user.refreshTokenHash) {
      clearAuthCookies(res);
      res.status(401).json({
        error: 'Refresh token is invalid or revoked. Please sign in again.',
        code: 'REFRESH_REVOKED',
      });
      return;
    }

    const incomingHash = hashToken(token);
    if (!hashesMatch(incomingHash, user.refreshTokenHash)) {
      // Reuse of a rotated/old token — revoke the stored token immediately.
      await User.findByIdAndUpdate(user._id, {
        refreshTokenHash: null,
        refreshTokenExpiresAt: null,
      });
      clearAuthCookies(res);
      res.status(401).json({
        error: 'Refresh token has already been used. Please sign in again.',
        code: 'REFRESH_REUSED',
      });
      return;
    }

    if (
      user.refreshTokenExpiresAt &&
      user.refreshTokenExpiresAt.getTime() <= Date.now()
    ) {
      await User.findByIdAndUpdate(user._id, {
        refreshTokenHash: null,
        refreshTokenExpiresAt: null,
      });
      clearAuthCookies(res);
      res.status(401).json({
        error: 'Refresh token has expired. Please sign in again.',
        code: 'REFRESH_EXPIRED',
      });
      return;
    }

    const newAccessToken = generateAccessToken(user._id.toString());
    const newRefreshToken = generateRefreshToken(user._id.toString());
    const newRefreshTokenHash = hashToken(newRefreshToken);
    const newRefreshTokenExpiresAt = new Date(
      Date.now() + getRefreshMaxAgeMs()
    );

    // Atomic rotation prevents two concurrent requests from reusing the same token.
    const rotated = await User.findOneAndUpdate(
      { _id: user._id, refreshTokenHash: incomingHash },
      {
        refreshTokenHash: newRefreshTokenHash,
        refreshTokenExpiresAt: newRefreshTokenExpiresAt,
      }
    );

    if (!rotated) {
      clearAuthCookies(res);
      res.status(401).json({
        error: 'Refresh token has already been used. Please sign in again.',
        code: 'REFRESH_REUSED',
      });
      return;
    }

    setAuthCookies(res, newRefreshToken);

    res.status(200).json({
      message: 'Access token refreshed.',
      accessToken: newAccessToken,
      expiresIn: getAccessExpiresIn(),
      user: toUserResponse(user),
    });
  } catch (error: unknown) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response<LogoutResponse | ApiErrorResponse>
): Promise<void> => {
  try {
    const token = getCookie(req, REFRESH_COOKIE_NAME);

    if (token) {
      const tokenHash = hashToken(token);
      await User.findOneAndUpdate(
        { refreshTokenHash: tokenHash },
        { refreshTokenHash: null, refreshTokenExpiresAt: null }
      );
    }

    clearAuthCookies(res);

    res.status(200).json({
      message: 'Logged out successfully.',
    });
  } catch (error: unknown) {
    console.error('Logout error:', error);
    clearAuthCookies(res);
    res.status(500).json({
      error: 'An unexpected error occurred while logging out.',
      code: 'INTERNAL_ERROR',
    });
  }
};

export const getProfile = (
  req: Request,
  res: Response<ProfileResponse | ApiErrorResponse>
): void => {
  if (!req.user) {
    res.status(401).json({
      error: 'Authentication required.',
      code: 'UNAUTHORIZED',
    });
    return;
  }

  res.status(200).json({
    message: 'Profile retrieved successfully.',
    user: req.user,
  });
};

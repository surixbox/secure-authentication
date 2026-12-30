import type { NextFunction, Request, Response } from 'express';
import User from '../models/user.model.js';
import type {
  ApiErrorCode,
  ApiErrorResponse,
  AuthRedirectError,
  RefreshTokenPayload,
} from '../types/auth.types.js';
import { toUserResponse } from '../types/user.types.js';
import {
  REFRESH_COOKIE_NAME,
  clearAuthCookies,
  getCookie,
  hashToken,
  hashesMatch,
  verifyAccessToken,
  verifyRefreshToken,
} from '../utils/token.js';

interface RejectPageOptions {
  code: ApiErrorCode;
  message: string;
  redirectReason: AuthRedirectError;
}

const isJwtExpiredError = (error: unknown): boolean =>
  error instanceof Error && error.name === 'TokenExpiredError';

const rejectPageAccess = (
  req: Request,
  res: Response<ApiErrorResponse>,
  options: RejectPageOptions
): void => {
  clearAuthCookies(res);
  const accept = req.headers.accept ?? '';
  if (accept.includes('text/html')) {
    res.redirect(`/signin?error=${options.redirectReason}`);
    return;
  }
  res.status(401).json({ error: options.message, code: options.code });
};

// Protects API endpoints using the Authorization: Bearer <accessToken> header.
export const authenticate = async (
  req: Request,
  res: Response<ApiErrorResponse>,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Access token is required.',
      code: 'TOKEN_MISSING',
    });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({
      error: 'Access token is required.',
      code: 'TOKEN_MISSING',
    });
    return;
  }

  let decodedUserId: string;
  try {
    const decoded = verifyAccessToken(token);
    decodedUserId = decoded.userId;
  } catch (error: unknown) {
    if (isJwtExpiredError(error)) {
      res.status(401).json({
        error: 'Access token has expired.',
        code: 'TOKEN_EXPIRED',
      });
      return;
    }

    res.status(401).json({
      error: 'Invalid access token.',
      code: 'TOKEN_INVALID',
    });
    return;
  }

  try {
    const user = await User.findById(decodedUserId).select('+password +googleId');
    if (!user) {
      res.status(401).json({
        error: 'User account no longer exists.',
        code: 'USER_NOT_FOUND',
      });
      return;
    }

    req.auth = { userId: user._id.toString() };
    req.user = toUserResponse(user);
    next();
  } catch (error: unknown) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      error: 'Authentication failed due to a server error.',
      code: 'INTERNAL_ERROR',
    });
  }
};

// Protects HTML page routes server-side using the HTTP-only refreshToken cookie
// (browsers do not send Authorization headers on direct page navigations).
export const protectPage = async (
  req: Request,
  res: Response<ApiErrorResponse>,
  next: NextFunction
): Promise<void> => {
  const token = getCookie(req, REFRESH_COOKIE_NAME);

  if (!token) {
    rejectPageAccess(req, res, {
      code: 'UNAUTHORIZED',
      message: 'Please sign in to access this page.',
      redirectReason: 'unauthorized',
    });
    return;
  }

  let decoded: RefreshTokenPayload;
  try {
    decoded = verifyRefreshToken(token);
  } catch (error: unknown) {
    const expired = isJwtExpiredError(error);
    rejectPageAccess(req, res, {
      code: expired ? 'REFRESH_EXPIRED' : 'REFRESH_INVALID',
      message: expired
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid session. Please sign in again.',
      redirectReason: expired ? 'session_expired' : 'unauthorized',
    });
    return;
  }

  try {
    const user = await User.findById(decoded.userId).select(
      '+refreshTokenHash +refreshTokenExpiresAt +password +googleId'
    );

    if (!user || !user.refreshTokenHash) {
      rejectPageAccess(req, res, {
        code: 'REFRESH_REVOKED',
        message: 'Session has been revoked. Please sign in again.',
        redirectReason: 'unauthorized',
      });
      return;
    }

    if (!hashesMatch(hashToken(token), user.refreshTokenHash)) {
      await User.findByIdAndUpdate(user._id, {
        refreshTokenHash: null,
        refreshTokenExpiresAt: null,
      });
      rejectPageAccess(req, res, {
        code: 'REFRESH_REUSED',
        message: 'Invalid session. Please sign in again.',
        redirectReason: 'unauthorized',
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
      rejectPageAccess(req, res, {
        code: 'REFRESH_EXPIRED',
        message: 'Your session has expired. Please sign in again.',
        redirectReason: 'session_expired',
      });
      return;
    }

    req.auth = { userId: user._id.toString() };
    req.user = toUserResponse(user);
    next();
  } catch (error: unknown) {
    console.error('Page protection middleware error:', error);
    res.status(500).json({
      error: 'Authorization check failed due to a server error.',
      code: 'INTERNAL_ERROR',
    });
  }
};

export default authenticate;

import crypto from 'node:crypto';
import type { CookieOptions, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env, isProduction } from '../config/env.js';
import type {
  AccessTokenPayload,
  DurationString,
  DurationUnit,
  RefreshTokenPayload,
} from '../types/auth.types.js';

export const REFRESH_COOKIE_NAME = 'refreshToken';
export const CSRF_COOKIE_NAME = 'csrfToken';

const DURATION_UNITS_MS: Readonly<Record<DurationUnit, number>> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const isDurationUnit = (value: string): value is DurationUnit =>
  value === 's' || value === 'm' || value === 'h' || value === 'd';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isAccessTokenPayload = (value: unknown): value is AccessTokenPayload => {
  if (!isRecord(value)) return false;
  return (
    value['type'] === 'access' &&
    typeof value['sub'] === 'string' &&
    typeof value['userId'] === 'string' &&
    value['userId'].length > 0
  );
};

const isRefreshTokenPayload = (
  value: unknown
): value is RefreshTokenPayload => {
  if (!isRecord(value)) return false;
  return (
    value['type'] === 'refresh' &&
    typeof value['sub'] === 'string' &&
    typeof value['userId'] === 'string' &&
    value['userId'].length > 0 &&
    typeof value['jti'] === 'string' &&
    value['jti'].length > 0
  );
};

export const durationToMs = (
  duration: DurationString,
  fallbackMs: number
): number => {
  const match = duration.trim().match(/^(\d+)([smhd])$/);
  if (!match) return fallbackMs;

  const amount = Number(match[1]);
  const unit = match[2];
  if (!Number.isFinite(amount) || unit === undefined || !isDurationUnit(unit)) {
    return fallbackMs;
  }

  return amount * DURATION_UNITS_MS[unit];
};

export const getAccessExpiresIn = (): DurationString =>
  env.JWT_ACCESS_EXPIRES_IN;

export const getRefreshExpiresIn = (): DurationString =>
  env.JWT_REFRESH_EXPIRES_IN;

export const getRefreshMaxAgeMs = (): number =>
  durationToMs(env.JWT_REFRESH_EXPIRES_IN, 7 * 24 * 60 * 60 * 1000);

export const generateAccessToken = (userId: string): string => {
  const payload: Omit<AccessTokenPayload, 'iat' | 'exp'> = {
    sub: userId,
    userId,
    type: 'access',
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
};

export const generateRefreshToken = (userId: string): string => {
  const payload: Omit<RefreshTokenPayload, 'iat' | 'exp'> = {
    sub: userId,
    userId,
    type: 'refresh',
    jti: crypto.randomUUID(),
  };

  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded: unknown = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (!isAccessTokenPayload(decoded)) {
    throw new jwt.JsonWebTokenError('Invalid access token payload.');
  }
  return decoded;
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded: unknown = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (!isRefreshTokenPayload(decoded)) {
    throw new jwt.JsonWebTokenError('Invalid refresh token payload.');
  }
  return decoded;
};

// Use SHA-256 instead of bcrypt because JWTs exceed bcrypt's 72-byte input limit.
export const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

export const hashesMatch = (hashA: string, hashB: string): boolean => {
  const bufA = Buffer.from(hashA, 'hex');
  const bufB = Buffer.from(hashB, 'hex');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

export const generateCsrfToken = (): string =>
  crypto.randomBytes(32).toString('hex');

const baseCookieOptions = (): CookieOptions => ({
  secure: isProduction,
  // OAuth returns to this app through a cross-site top-level GET redirect.
  // Lax permits that navigation while still withholding cookies from cross-site POSTs.
  sameSite: 'lax',
  path: '/',
});

export const getRefreshCookieOptions = (): CookieOptions => ({
  ...baseCookieOptions(),
  httpOnly: true,
  maxAge: getRefreshMaxAgeMs(),
});

export const getCsrfCookieOptions = (): CookieOptions => ({
  ...baseCookieOptions(),
  httpOnly: false,
  maxAge: getRefreshMaxAgeMs(),
});

export const setAuthCookies = (res: Response, refreshToken: string): string => {
  const csrfToken = generateCsrfToken();
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
  res.cookie(CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());
  return csrfToken;
};

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...baseCookieOptions(),
    httpOnly: true,
  });
  res.clearCookie(CSRF_COOKIE_NAME, {
    ...baseCookieOptions(),
    httpOnly: false,
  });
};

export const getCookie = (req: Request, name: string): string | null => {
  const header = req.headers.cookie;
  if (typeof header !== 'string' || header.length === 0) return null;

  for (const part of header.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    if (key === name) {
      const value = part.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return null;
      }
    }
  }

  return null;
};

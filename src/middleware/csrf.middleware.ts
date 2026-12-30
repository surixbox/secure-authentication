import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getConfiguredOrigins } from '../config/env.js';
import type { ApiErrorResponse } from '../types/auth.types.js';
import {
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  getCookie,
} from '../utils/token.js';

const getAllowedOrigins = (req: Request): Set<string> => {
  const allowed = new Set<string>(getConfiguredOrigins());
  const host = req.get('host');
  if (host) {
    allowed.add(`${req.protocol}://${host}`);
  }
  return allowed;
};

const safeStringEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// Defends cookie-based endpoints (POST /refresh, POST /logout) against CSRF using:
// 1. Origin / Referer / Sec-Fetch-Site checks
// 2. Double-submit cookie validation (csrfToken cookie must match X-CSRF-Token header)
export const verifyCsrf = (
  req: Request,
  res: Response<ApiErrorResponse>,
  next: NextFunction
): void => {
  const allowedOrigins = getAllowedOrigins(req);

  const fetchSite = req.headers['sec-fetch-site'];
  if (fetchSite === 'cross-site') {
    res.status(403).json({
      error: 'Cross-site request blocked.',
      code: 'CSRF_FORBIDDEN',
    });
    return;
  }

  const originHeader = req.headers.origin;
  if (typeof originHeader === 'string' && originHeader.length > 0) {
    if (!allowedOrigins.has(originHeader)) {
      res.status(403).json({
        error: 'Request origin is not allowed.',
        code: 'CSRF_ORIGIN_MISMATCH',
      });
      return;
    }
  } else if (typeof req.headers.referer === 'string' && req.headers.referer.length > 0) {
    try {
      const refererOrigin = new URL(req.headers.referer).origin;
      if (!allowedOrigins.has(refererOrigin)) {
        res.status(403).json({
          error: 'Request referer is not allowed.',
          code: 'CSRF_ORIGIN_MISMATCH',
        });
        return;
      }
    } catch {
      res.status(403).json({
        error: 'Invalid referer header.',
        code: 'CSRF_ORIGIN_MISMATCH',
      });
      return;
    }
  }

  const refreshCookie = getCookie(req, REFRESH_COOKIE_NAME);
  if (refreshCookie) {
    const csrfCookie = getCookie(req, CSRF_COOKIE_NAME);
    const csrfHeader = req.headers['x-csrf-token'];

    if (
      !csrfCookie ||
      typeof csrfHeader !== 'string' ||
      !safeStringEqual(csrfCookie, csrfHeader)
    ) {
      res.status(403).json({
        error: 'Invalid or missing CSRF token.',
        code: 'CSRF_TOKEN_INVALID',
      });
      return;
    }
  }

  next();
};

export default verifyCsrf;

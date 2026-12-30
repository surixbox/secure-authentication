import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import type {
  ApiErrorResponse,
  ValidationErrorResponse,
} from '../types/auth.types.js';
import { AppError } from '../utils/appError.js';
import { formatZodErrors } from '../validators/auth.validator.js';

interface MongoDuplicateKeyError {
  code: number;
}

interface BodyParserSyntaxError extends SyntaxError {
  type?: string;
}

const isMongoDuplicateKeyError = (
  error: unknown
): error is MongoDuplicateKeyError =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 11000;

const isJsonParseError = (error: unknown): error is BodyParserSyntaxError =>
  error instanceof SyntaxError &&
  'type' in error &&
  error.type === 'entity.parse.failed';

export const notFoundHandler = (
  _req: Request,
  res: Response<ApiErrorResponse>
): void => {
  res.status(404).json({ error: 'Route not found', code: 'NOT_FOUND' });
};

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response<ApiErrorResponse | ValidationErrorResponse>,
  _next: NextFunction
): void => {
  if (error instanceof AppError) {
    if (error.fields !== undefined) {
      const body: ValidationErrorResponse = {
        error: error.message,
        fields: error.fields,
        ...(error.code !== undefined ? { code: error.code } : {}),
      };
      res.status(error.statusCode).json(body);
      return;
    }

    const body: ApiErrorResponse = {
      error: error.message,
      ...(error.code !== undefined ? { code: error.code } : {}),
    };
    res.status(error.statusCode).json(body);
    return;
  }

  if (error instanceof ZodError) {
    const fields = formatZodErrors(error);
    res.status(400).json({
      error: Object.values(fields).join(' ') || 'Validation failed.',
      code: 'VALIDATION_ERROR',
      fields,
    });
    return;
  }

  if (isJsonParseError(error)) {
    res.status(400).json({
      error: 'Invalid JSON request body.',
      code: 'INVALID_JSON',
    });
    return;
  }

  if (isMongoDuplicateKeyError(error)) {
    const message = 'An account with this email already exists.';
    res.status(409).json({
      error: message,
      code: 'DUPLICATE_EMAIL',
      fields: { email: message },
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const fields: Record<string, string> = {};
    for (const [field, detail] of Object.entries(error.errors)) {
      fields[field] = detail.message;
    }
    res.status(400).json({
      error: Object.values(fields).join(' ') || 'Validation failed.',
      code: 'VALIDATION_ERROR',
      fields,
    });
    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({
      error: `Invalid value for ${error.path}.`,
      code: 'VALIDATION_ERROR',
      fields: { [error.path]: `Invalid value for ${error.path}.` },
    });
    return;
  }

  if (error instanceof Error && error.name === 'TokenExpiredError') {
    res.status(401).json({
      error: 'Token has expired.',
      code: 'TOKEN_EXPIRED',
    });
    return;
  }

  if (error instanceof Error && error.name === 'JsonWebTokenError') {
    res.status(401).json({
      error: 'Invalid token.',
      code: 'TOKEN_INVALID',
    });
    return;
  }

  const fallbackMessage =
    error instanceof Error ? error.stack ?? error.message : String(error);
  console.error(fallbackMessage);

  res.status(500).json({
    error: 'Internal Server Error',
    code: 'INTERNAL_ERROR',
  });
};

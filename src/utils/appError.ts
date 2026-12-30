import type { ApiErrorCode } from '../types/auth.types.js';

export interface AppErrorOptions {
  code?: ApiErrorCode;
  fields?: Record<string, string>;
  isOperational?: boolean;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code?: ApiErrorCode;
  public readonly fields?: Record<string, string>;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    options: AppErrorOptions = {}
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = options.isOperational ?? true;

    if (options.code !== undefined) {
      this.code = options.code;
    }
    if (options.fields !== undefined) {
      this.fields = options.fields;
    }

    Error.captureStackTrace(this, this.constructor);
  }
}

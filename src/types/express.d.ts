import type { AuthContext, UserResponse } from './user.types.js';

declare global {
  namespace Express {
    interface Request {
      user?: UserResponse;
      auth?: AuthContext;
    }
  }
}

export {};

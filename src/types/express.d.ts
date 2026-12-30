import type { AuthContext, UserResponse } from './user.types.js';

declare global {
  namespace Express {
    interface User extends UserResponse {
      userId?: string;
    }

    interface Request {
      user?: User;
      auth?: AuthContext;
    }
  }
}

export {};

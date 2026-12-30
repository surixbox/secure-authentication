import path from 'node:path';
import { Router, type Request, type Response } from 'express';
import passport from 'passport';
import { VIEWS_DIR } from '../config/paths.js';
import {
  getProfile,
  googleCallback,
  login,
  logout,
  refreshToken,
  signup,
} from '../controllers/auth.controller.js';
import { authenticate, protectPage } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import type { ApiErrorResponse, ProfileResponse } from '../types/auth.types.js';

const router: Router = Router();

// Page routes
router.get('/signup', (_req: Request, res: Response): void => {
  res.sendFile(path.join(VIEWS_DIR, 'signup.html'));
});

router.get('/signin', (_req: Request, res: Response): void => {
  res.sendFile(path.join(VIEWS_DIR, 'signin.html'));
});

router.get('/login', (_req: Request, res: Response): void => {
  res.sendFile(path.join(VIEWS_DIR, 'signin.html'));
});

// Auth API routes
router.post('/signup', signup);
router.post('/login', login);
router.post('/refresh', verifyCsrf, refreshToken);
router.post('/logout', verifyCsrf, logout);

router.get(
  '/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);
router.get("/api/auth/google/callback",
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/signin?error=google_auth_failed',
  }),
  googleCallback
);

// Protected profile route:
// - API / Authorization-header requests go through authenticate and return JSON (401 if invalid/missing).
// - Direct browser navigations go through protectPage (server-side cookie + DB hash check)
//   before serving views/profile.html; unauthorized users are redirected to /signin.
router.get(
  '/profile',
    (req: Request, res: Response<ProfileResponse | ApiErrorResponse>): void => {
    const accept = req.headers.accept ?? '';
    const wantsHtml =
      !req.headers.authorization && accept.includes('text/html');

    if (wantsHtml) {
      void protectPage(req, res, () => {
        res.sendFile(path.join(VIEWS_DIR, 'profile.html'));
      });
      return;
    }

    void authenticate(req, res, () => {
      getProfile(req, res);
    });
  }
);

// Dedicated protected page (server-side cookie check) & protected API endpoint (Bearer JWT check)
router.get('/dashboard', protectPage, (_req: Request, res: Response): void => {
  res.sendFile(path.join(VIEWS_DIR, 'dashboard.html'));
});

router.get('/home', protectPage, (_req: Request, res: Response): void => {
  res.sendFile(path.join(VIEWS_DIR, 'home.html'));
});

router.get(
  '/api/protected',
  authenticate,
  (req: Request, res: Response<ProfileResponse | ApiErrorResponse>): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required.',
        code: 'UNAUTHORIZED',
      });
      return;
    }

    res.status(200).json({
      message: 'You are authorized to access this protected resource.',
      user: req.user,
    });
  }
);

export default router;

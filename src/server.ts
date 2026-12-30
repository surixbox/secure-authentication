import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import MongoStore from 'connect-mongo';
import session from 'express-session';
import passport from 'passport';
import connectDB from './config/db.js';
import { env, getConfiguredOrigins, isProduction } from './config/env.js';
import { PUBLIC_DIR } from './config/paths.js';
import { configureGoogleStrategy } from './config/passport.js';
import {
  errorHandler,
  notFoundHandler,
} from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import { AppError } from './utils/appError.js';

const app: Express = express();

const sessionSecret = crypto
  .createHmac('sha256', env.JWT_REFRESH_SECRET)
  .update('authentication-express:oauth-session')
  .digest('hex');

app.use(
  session({
    name: 'oauth.sid',
    secret: sessionSecret,
    store: MongoStore.create({
      mongoUrl: env.DB_URI,
      collectionName: 'oauth_sessions',
      ttl: 10 * 60,
    }),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 10 * 60 * 1000,
    },
  })
);
app.use(passport.initialize());
configureGoogleStrategy();

const allowedOrigins = new Set<string>([
  ...getConfiguredOrigins(),
  `http://localhost:${env.PORT}`,
  `http://127.0.0.1:${env.PORT}`,
]);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(
        new AppError('Origin not allowed by CORS.', 403, {
          code: 'CORS_FORBIDDEN',
        })
      );
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_DIR));

// Routes
app.get('/', (_req: Request, res: Response): void => {
  res.redirect('/signin');
});

app.use('/', authRoutes);

// 404 & global error handlers
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    app.listen(env.PORT, () => {
      console.log(`Server running at http://localhost:${env.PORT}`);
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to start server: ${message}`);
    process.exit(1);
  }
};

void startServer();

import { Strategy as GoogleStrategy, type Profile } from 'passport-google-oauth20';
import passport from 'passport';
import { env } from './env.js';
import User from '../models/user.model.js';
import { toUserResponse } from '../types/user.types.js';

const getVerifiedEmail = (profile: Profile): string | undefined =>
  profile.emails
    ?.find((email) => email.verified)
    ?.value.trim().toLowerCase();

const findOrCreateGoogleUser = async (profile: Profile) => {
  const email = getVerifiedEmail(profile);
  if (!email) {
    throw new Error('Google account did not provide a verified email address.');
  }

  const existingGoogleUser = await User.findOne({ googleId: profile.id }).select(
    '+googleId +password'
  );
  if (existingGoogleUser) return existingGoogleUser;

  const existingEmailUser = await User.findOne({ email }).select(
    '+googleId +password'
  );
  if (existingEmailUser) {
    if (existingEmailUser.googleId && existingEmailUser.googleId !== profile.id) {
      throw new Error('This email is linked to another Google account.');
    }

    existingEmailUser.googleId = profile.id;
    await existingEmailUser.save();
    return existingEmailUser;
  }

  try {
    const displayName = profile.displayName.trim();
    return await User.create({
      googleId: profile.id,
      email,
      name: displayName.length >= 3 ? displayName : email,
    });
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      const concurrentUser = await User.findOne({ googleId: profile.id }).select(
        '+googleId +password'
      );
      if (concurrentUser) return concurrentUser;
    }
    throw error;
  }
};

export const configureGoogleStrategy = (): void => {
  const callbackURL =
    env.GOOGLE_CALLBACK_URL ??
    `http://localhost:${env.PORT}/api/auth/google/callback`;

  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL,
        state: true,
      },
      (_accessToken, _refreshToken, profile, done) => {
        void findOrCreateGoogleUser(profile)
          .then((user) =>
            done(null, {
              ...toUserResponse(user),
              userId: user._id.toString(),
            })
          )
          .catch(done);
      }
    )
  );
};

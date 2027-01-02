
import type { CookieOptions } from 'express';

import { env } from './env.js';

export const ACCESS_TOKEN_MAX_AGE = 5 * 60 * 1000;

export const REFRESH_TOKEN_MAX_AGE =
  24 * 60 * 60 * 1000;

export const accessTokenCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: ACCESS_TOKEN_MAX_AGE,
  path: '/',
};

export const refreshTokenCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: REFRESH_TOKEN_MAX_AGE,
  path: '/',
};

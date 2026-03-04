import { createHmac, timingSafeEqual } from 'node:crypto';

import type { AstroCookies } from 'astro';
import { compare } from 'bcryptjs';
import { eq } from 'drizzle-orm';

import { getDb, isDatabaseConfigured } from './db';
import { adminUsers } from './schema';

export const ADMIN_COOKIE_NAME = 'fb_admin_session';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@flowingboards.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'change-this-password';
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET ?? 'development-session-secret';

const sign = (value: string) =>
  createHmac('sha256', SESSION_SECRET).update(value).digest('base64url');

export const createAdminSessionToken = (email: string) => {
  const payload = Buffer.from(email, 'utf8').toString('base64url');
  return `${payload}.${sign(email)}`;
};

export const readAdminSession = (cookies: AstroCookies) => {
  const token = cookies.get(ADMIN_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const [payload, signature] = token.split('.');

  if (!payload || !signature) {
    return null;
  }

  const email = Buffer.from(payload, 'base64url').toString('utf8');
  const expected = sign(email);

  if (signature.length !== expected.length) {
    return null;
  }

  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return null;
  }

  return email;
};

export const setAdminSession = (cookies: AstroCookies, email: string) => {
  cookies.set(ADMIN_COOKIE_NAME, createAdminSessionToken(email), {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: import.meta.env.PROD,
    maxAge: 60 * 60 * 24 * 7
  });
};

export const clearAdminSession = (cookies: AstroCookies) => {
  cookies.delete(ADMIN_COOKIE_NAME, {
    path: '/'
  });
};

export const isAdminAuthenticated = (cookies: AstroCookies) => Boolean(readAdminSession(cookies));

export const authenticateAdmin = async (email: string, password: string) => {
  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      const [admin] = await db
        .select({
          email: adminUsers.email,
          passwordHash: adminUsers.passwordHash
        })
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1);

      if (admin && (await compare(password, admin.passwordHash))) {
        return { email: admin.email, source: 'database' as const };
      }
    } catch (error) {
      console.warn('Admin DB lookup failed, falling back to environment credentials.', error);
    }
  }

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    return { email, source: 'environment' as const };
  }

  return null;
};

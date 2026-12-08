'use client';

import { createAuthClient } from 'better-auth/react';

/** Browser client for Better Auth. Talks to /api/auth on the same origin. */
export const authClient = createAuthClient();

/** Turns a Better Auth client error into a message for a toast. */
export const authErrorMessage = (
  error: { message?: string; status?: number } | null | undefined,
  fallback = 'Something went wrong. Please try again.',
) => error?.message || fallback;

/** Only allow same-site paths after login, so a crafted ?redirect= can't send users elsewhere. */
export const safeRedirectPath = (value: string | null | undefined, fallback = '/home') =>
  value && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
    ? value
    : fallback;

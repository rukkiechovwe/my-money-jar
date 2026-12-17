"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

export const authErrorMessage = (
  error: { message?: string; status?: number } | null | undefined,
  fallback = "Something went wrong. Please try again.",
) => error?.message || fallback;

export const safeRedirectPath = (
  value: string | null | undefined,
  fallback = "/home",
) =>
  value &&
  value.startsWith("/") &&
  !value.startsWith("//") &&
  !value.startsWith("/\\")
    ? value
    : fallback;

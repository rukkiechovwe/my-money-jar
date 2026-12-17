import { isAxiosError } from "axios";

export const CONNECTION_MESSAGE =
  "Can't reach the server. Check your connection and try again.";

export function isConnectionError(error: unknown) {
  return isAxiosError(error) && !error.response;
}

export function apiErrorMessage(error: unknown, fallback: string) {
  if (isConnectionError(error)) return CONNECTION_MESSAGE;
  if (isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)
      ?.message;
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}

export function requestErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
) {
  if (error instanceof TypeError || isConnectionError(error))
    return CONNECTION_MESSAGE;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

type QueryLike = {
  isError: boolean;
  data: unknown;
  error: unknown;
  isFetching: boolean;
  refetch: () => unknown;
};

export function loadError(query: QueryLike) {
  return {
    failed: query.isError && query.data === undefined,
    error: query.error,
    retry: () => {
      void query.refetch();
    },
    isRetrying: query.isFetching,
  };
}

export type LoadError = ReturnType<typeof loadError>;

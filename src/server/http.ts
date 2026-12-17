import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuth } from './auth';

/*
 * Helpers shared by every /api/v1 route handler.
 *
 * Responses keep the envelope the frontend already reads:
 *   { success, message, code, returnStatus, data }
 * Errors add an optional `errors` list with one entry per invalid field.
 */

type FieldError = { field: string; message: string };

const NO_STORE = { 'Cache-Control': 'no-store' };

export function ok<T>(data: T, message = 'Request successful', status = 200) {
  return NextResponse.json(
    { success: true, message, code: status, returnStatus: 'OK', data },
    { status, headers: NO_STORE },
  );
}

export function fail(status: number, message: string, errors?: FieldError[]) {
  return NextResponse.json(
    {
      success: false,
      message,
      code: status,
      returnStatus: 'ERROR',
      ...(errors ? { errors } : {}),
    },
    { status, headers: NO_STORE },
  );
}

/** Throw from a handler to return a specific status and message. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: FieldError[],
  ) {
    super(message);
  }
}

export const notFound = (what = 'Resource') => new HttpError(404, `${what} not found`);

function zodToFieldErrors(error: z.ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

/** Validates any value with a Zod schema, throwing a 400 with field errors on failure. */
export function validate<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (!result.success) {
    const errors = zodToFieldErrors(result.error);
    throw new HttpError(400, errors[0]?.message ?? 'Invalid request', errors);
  }
  return result.data;
}

/**
 * Reads and validates a JSON body. Only `application/json` is accepted, which also
 * means a plain cross-site form post can never reach a data route.
 */
export async function parseBody<T extends z.ZodType>(request: Request, schema: T) {
  const type = request.headers.get('content-type') ?? '';
  if (!type.toLowerCase().includes('application/json')) {
    throw new HttpError(415, 'Send the request body as JSON');
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, 'Request body is not valid JSON');
  }
  return validate(schema, body);
}

/** Validates the query string. */
export function parseQuery<T extends z.ZodType>(request: Request, schema: T) {
  return validate(schema, Object.fromEntries(new URL(request.url).searchParams));
}

/**
 * Checks a path id. Ids are UUIDs, so anything else cannot exist: answer 404
 * (not 400) so the response is the same as for someone else's record.
 */
export function parseId(value: string | undefined, what: string): string {
  const result = z.uuid().safeParse(value);
  if (!result.success) throw notFound(what);
  return result.data;
}

/**
 * A safe one-line description of an error for server logs. Drizzle's wrapper
 * message contains the SQL and its parameters (user ids, text users typed), so
 * only the underlying error's name, Postgres code and message are logged.
 */
export function describeError(error: unknown): string {
  let current = error as { name?: string; message?: string; code?: string; cause?: unknown };
  // Walk to the innermost cause (for example NeonDbError under DrizzleQueryError).
  for (let i = 0; i < 5 && current?.cause; i++) current = current.cause as typeof current;
  const code = current?.code ? ` [${current.code}]` : '';
  const message = current === error && /^Failed query:/.test(current?.message ?? '')
    ? 'Database query failed'
    : current?.message;
  return `${current?.name ?? 'Error'}${code}: ${message ?? 'unknown error'}`;
}

export type SessionUser = { id: string; name: string; email: string };

type Handler<P> = (ctx: {
  request: Request;
  user: SessionUser;
  params: P;
}) => Promise<Response>;

/**
 * Wraps a route handler so it only runs for a signed-in user.
 * `user.id` comes from the session cookie. Handlers must scope every query to it
 * and must never read a user id from the request.
 */
export function withAuth<P = Record<string, never>>(handler: Handler<P>) {
  return async (request: Request, context: { params: P }) => {
    try {
      // With the session cookie cache on, this reads the signed cookie instead of the
      // database. When it does read the database, Better Auth returns a fresh cache
      // cookie in `headers`, which is passed on so the next calls stay fast.
      const { headers: authHeaders, response: session } = await getAuth().api.getSession({
        headers: request.headers,
        returnHeaders: true,
      });
      const withAuthCookies = (response: Response) => {
        for (const cookie of authHeaders.getSetCookie()) response.headers.append('set-cookie', cookie);
        return response;
      };
      if (!session) return withAuthCookies(fail(401, 'Please sign in to continue'));
      const { id, name, email } = session.user;
      return withAuthCookies(await handler({ request, user: { id, name, email }, params: context.params }));
    } catch (error) {
      if (error instanceof HttpError) return fail(error.status, error.message, error.errors);
      // Log only the error type, code and message: never SQL parameters, request
      // bodies, cookies or secrets.
      console.error(`[api] ${request.method} ${new URL(request.url).pathname}: ${describeError(error)}`);
      return fail(500, 'Something went wrong. Please try again.');
    }
  };
}

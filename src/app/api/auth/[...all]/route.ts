import { NextResponse } from 'next/server';
import { getAuth } from '@/server/auth';
import { describeError } from '@/server/http';

// Better Auth's endpoints: /api/auth/sign-up/email, /sign-in/email, /sign-out,
// /get-session, /change-password and so on.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handle(request: Request) {
  try {
    return await getAuth().handler(request);
  } catch (error) {
    // Usually a missing DATABASE_URL or BETTER_AUTH_SECRET. Log the reason only.
    console.error(`[auth] ${request.method} ${new URL(request.url).pathname}: ${describeError(error)}`);
    return NextResponse.json(
      { message: 'Sign-in is unavailable right now. Please try again later.', code: 'SERVER_ERROR' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export { handle as GET, handle as POST };

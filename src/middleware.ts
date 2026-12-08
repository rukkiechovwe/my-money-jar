import { NextResponse, type NextRequest } from 'next/server';

/*
 * Page-level redirects only. This checks that a session cookie is present, which is
 * cheap and works at the edge. It does not prove the session is valid: every API
 * route checks the session against the database before returning any data.
 */

// Pages for signed-out visitors. Signed-in users are sent to /home instead.
const authPages = ['/', '/login'];

// Pages that need a signed-in user.
const privatePrefixes = [
  '/home',
  '/transactions',
  '/budgets',
  '/budget',
  '/settings',
  '/reports',
  '/analytics',
];

// Better Auth's session cookie. The "__Secure-" form is used when served over HTTPS.
// Checked by name here, rather than importing better-auth into the Edge runtime.
const SESSION_COOKIES = ['better-auth.session_token', '__Secure-better-auth.session_token'];

const matchesPrefix = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = SESSION_COOKIES.some((name) => Boolean(request.cookies.get(name)?.value));

  // The app found the session invalid (an API call returned 401). Clear the cookie
  // and show the login page, instead of redirecting back to /home in a loop.
  if (pathname === '/login' && request.nextUrl.searchParams.get('expired') === '1') {
    const response = NextResponse.next();
    for (const name of SESSION_COOKIES) {
      if (request.cookies.has(name)) {
        response.cookies.set(name, '', { maxAge: 0, path: '/', secure: name.startsWith('__Secure-') });
      }
    }
    return response;
  }

  if (hasSession && authPages.includes(pathname)) {
    return NextResponse.redirect(new URL('/home', request.url));
  }

  if (!hasSession && privatePrefixes.some((prefix) => matchesPrefix(pathname, prefix))) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|icon.svg).*)'],
};

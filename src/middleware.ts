import { NextResponse, type NextRequest } from "next/server";

const authPages = ["/", "/login"];

const privatePrefixes = [
  "/home",
  "/transactions",
  "/budgets",
  "/budget",
  "/settings",
  "/reports",
  "/analytics",
];

const SESSION_COOKIES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

const AUTH_COOKIES = [
  ...SESSION_COOKIES,
  "better-auth.session_data",
  "__Secure-better-auth.session_data",
];

const matchesPrefix = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = SESSION_COOKIES.some((name) =>
    Boolean(request.cookies.get(name)?.value),
  );

  if (
    pathname === "/login" &&
    request.nextUrl.searchParams.get("expired") === "1"
  ) {
    const response = NextResponse.next();
    for (const name of AUTH_COOKIES) {
      if (request.cookies.has(name)) {
        response.cookies.set(name, "", {
          maxAge: 0,
          path: "/",
          secure: name.startsWith("__Secure-"),
        });
      }
    }
    return response;
  }

  if (hasSession && authPages.includes(pathname)) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (
    !hasSession &&
    privatePrefixes.some((prefix) => matchesPrefix(pathname, prefix))
  ) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};

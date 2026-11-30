import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_REFRESH_TOKEN_COOKIE,
  ADMIN_TOKEN_COOKIE,
  CUSTOMER_TOKEN_COOKIE,
  PROTECTED_ROUTES,
} from "@/lib/auth/constants";
import { clearSessionCookies, isJwtExpired } from "@/lib/auth/server-session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  for (const route of PROTECTED_ROUTES) {
    if (pathname === route.path || pathname.startsWith(`${route.path}/`)) {
      const skipPaths = [
        `${route.path}/signin`,
        `${route.path}/esqueci-senha`,
        `${route.path}/redefinir-senha`,
      ];
      if (skipPaths.some((sp) => pathname === sp || pathname.startsWith(sp))) {
        continue;
      }

      const token = request.cookies.get(route.cookie)?.value;
      const isAdmin = route.cookie === ADMIN_TOKEN_COOKIE;

      if (isAdmin) {
        const refreshToken = request.cookies.get(ADMIN_REFRESH_TOKEN_COOKIE)?.value;
        const hasValidAccess = Boolean(token && !isJwtExpired(token));
        if (!hasValidAccess && !refreshToken) {
          const response = NextResponse.redirect(new URL(route.redirectTo, request.url));
          clearSessionCookies(response, request, "admin");
          return response;
        }
        return NextResponse.next();
      }

      if (!token || isJwtExpired(token)) {
        const response = NextResponse.redirect(new URL(route.redirectTo, request.url));
        if (route.cookie === CUSTOMER_TOKEN_COOKIE) {
          clearSessionCookies(response, request, "customer");
        }
        return response;
      }

      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/minha-conta/:path*", "/painel/:path*"],
};

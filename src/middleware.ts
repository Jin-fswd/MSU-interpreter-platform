import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const PUBLIC_FILE_REGEX = /\.[^/]+$/;

export function middleware(request: NextRequest) {
  const maintenanceMode = process.env.MAINTENANCE_MODE === "true";

  if (!maintenanceMode) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  const isAllowedPath =
    pathname === "/maintenance" ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname === "/favicon.ico" ||
    PUBLIC_FILE_REGEX.test(pathname);

  if (isAllowedPath) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api")) {
    return NextResponse.json(
      {
        message: "Service is under maintenance.",
      },
      {
        status: 503,
        headers: {
          "Retry-After": "3600",
        },
      }
    );
  }

  return NextResponse.redirect(new URL("/maintenance", request.url));
}

export const config = {
  matcher: "/:path*",
};

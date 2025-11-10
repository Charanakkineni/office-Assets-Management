import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow access to login, API, and static assets
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname === "/login"
  ) {
    return NextResponse.next();
  }

  // ✅ Get token from cookie or header
  const token =
    req.cookies.get("token")?.value ||
    req.headers.get("authorization")?.split(" ")[1];

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || "secretkey");

    // Normalize role
    const role = decoded.role?.toUpperCase();

    if (role === "ADMIN") {
      if (pathname === "/thankyou") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      return NextResponse.next();
    }

    if (role === "EMPLOYEE") {
      if (pathname.startsWith("/dashboard")) {
        return NextResponse.redirect(new URL("/thankyou", req.url));
      }
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/login", req.url));
  } catch (err) {
    console.error("JWT verification failed:", err);
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/thankyou"],
  runtime: "nodejs", // 👈 IMPORTANT
};

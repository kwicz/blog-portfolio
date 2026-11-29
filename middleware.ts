import { NextRequest, NextResponse } from "next/server";

const BLOCKED_COUNTRIES = ["CN", "KP"];

export function middleware(request: NextRequest) {
  const country = request.geo?.country;
  if (country && BLOCKED_COUNTRIES.includes(country)) {
    return new NextResponse("Access denied", { status: 403 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

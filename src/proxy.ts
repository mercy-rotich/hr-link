import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: no session cookie → go to sign-in. Every page and action
// still verifies the session and role on the server.
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("hrlink_session");
  const { pathname, search } = request.nextUrl;
  if (!hasSession && pathname !== "/sign-in") {
    const url = new URL("/sign-in", request.url);
    if (pathname !== "/" && pathname !== "/dashboard") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|jpg|ico)$).*)"],
};

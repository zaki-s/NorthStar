import { NextResponse, type NextRequest } from "next/server";
import { admissionHeader, configuredAnswer, createSession, hasSession, privateCache, sessionCookie, sessionOptions, useEntry } from "./app/access";

const entranceAssets = new Set([
  "/entrance/caveat-latin.woff2",
  "/entrance/caveat-OFL.txt",
  "/entrance/entrance.css",
  "/entrance/entrance.js",
  "/entrance/garden-handoff.css",
  "/entrance/paper-grain.png",
]);

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/enter" || entranceAssets.has(path)) return NextResponse.next();

  const headers = { "Cache-Control": privateCache };
  const token = request.cookies.get(sessionCookie)?.value;
  const mode = request.headers.get("sec-fetch-mode");

  if (path === "/") {
    const openingDocument = request.method === "GET" && (!mode || mode === "navigate");
    if (openingDocument && token && useEntry(token)) {
      const forwardedHeaders = new Headers(request.headers);
      forwardedHeaders.set(admissionHeader, token);
      const response = NextResponse.next({ request: { headers: forwardedHeaders }, headers });
      response.cookies.set(sessionCookie, createSession(configuredAnswer(), "media"), sessionOptions(request.nextUrl.protocol === "https:"));
      return response;
    }

    const destination = new URL(token ? "/enter?return=1" : "/enter", request.url);
    return NextResponse.redirect(destination, { status: 307, headers });
  }

  if (mode !== "navigate" && hasSession(token, "media")) {
    return NextResponse.next({ headers });
  }

  return new NextResponse("Private entrance required.", { status: 401, headers });
}

export const config = { matcher: "/:path*" };

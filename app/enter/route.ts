import { NextResponse, type NextRequest } from "next/server";
import {
  configuredAnswer, createSession, matchesAnswer, privateCache, sessionCookie, sessionLifetime, sessionOptions,
} from "../access";
import { entranceFeedback, entrancePage, wrongAnswerHints } from "./template";

const maxBodyBytes = 4096;
const maxFailures = 10;
const attemptWindow = 10 * 60 * 1000;
let windowEnds = 0;
let failures = 0;

function seeStory() {
  return new NextResponse(null, { status: 303, headers: { Location: "/", "Cache-Control": privateCache } });
}

function showEntrance(status = 200, message = "", retryAfter?: number, skipIntro = false) {
  const headers: Record<string, string> = {
    "Cache-Control": privateCache,
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return new NextResponse(entrancePage(message, retryAfter, skipIntro), { status, headers });
}

async function readAnswer(request: NextRequest) {
  const type = request.headers.get("content-type")?.split(";")[0].trim();
  if (type !== "application/x-www-form-urlencoded" || !request.body) return null;

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let form = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      form += decoder.decode(value, { stream: true });
    }
    return new URLSearchParams(form + decoder.decode()).get("answer");
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function GET(request: NextRequest) {
  const response = showEntrance(200, "", undefined, request.nextUrl.searchParams.has("return"));
  if (request.cookies.has(sessionCookie)) {
    response.cookies.set(sessionCookie, "", sessionOptions(request.nextUrl.protocol === "https:", 0));
  }
  return response;
}

export async function POST(request: NextRequest) {
  const scripted = request.headers.get("accept") === "application/json";
  function reject(status: number, message: string, retryAfter?: number) {
    if (!scripted) return showEntrance(status, message, retryAfter);
    const headers: Record<string, string> = { "Cache-Control": privateCache };
    if (retryAfter) headers["Retry-After"] = String(retryAfter);
    return NextResponse.json({ message: entranceFeedback(message, retryAfter) }, { status, headers });
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return reject(403, "Open this page directly and try again.");
  }

  const expected = configuredAnswer();
  if (!expected) return reject(503, "The entrance is still being set up. Try again later.");

  const answer = await readAnswer(request);
  if (answer === null || !answer.trim()) return reject(400, "Type your answer to open the door.");

  const now = Date.now();
  if (now >= windowEnds) {
    windowEnds = now + attemptWindow;
    failures = 0;
  }
  if (failures >= maxFailures) {
    return reject(429, "Give the garden a little time, then try again.", Math.ceil((windowEnds - now) / 1000));
  }

  if (!matchesAnswer(answer, expected)) {
    failures += 1;
    return reject(401, scripted
      ? "That didn’t open the door. Want to try again?"
      : wrongAnswerHints[Math.floor(Math.random() * wrongAnswerHints.length)]);
  }

  const response = scripted
    ? new NextResponse(null, { status: 204, headers: { "Cache-Control": privateCache } })
    : seeStory();
  response.cookies.set(sessionCookie, createSession(expected, "entry"), sessionOptions(request.nextUrl.protocol === "https:", sessionLifetime.entry));
  return response;
}

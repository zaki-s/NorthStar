import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const sessionCookie = "north-star-entry";
export const admissionHeader = "x-north-star-admission";
export const answerLimit = 256;
export const privateCache = "private, no-store";

type SessionScope = "entry" | "media";
export const sessionLifetime = { entry: 60, media: 60 * 60 * 8 };
const usedEntries = new Map<string, number>();

export function sessionOptions(secure: boolean, maxAge?: number) {
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge };
}

function normalize(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
}

export function configuredAnswer() {
  return normalize(process.env.NORTH_STAR_ACCESS_KEY ?? "");
}

export function matchesAnswer(input: string, expected: string) {
  if (!expected || input.length > answerLimit) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(normalize(input)), digest(expected));
}

function sign(payload: string, answer: string) {
  return createHmac("sha256", answer).update(`north-star/visit/v2/${payload}`).digest();
}

export function createSession(answer: string, scope: SessionScope) {
  const expires = Math.floor(Date.now() / 1000) + sessionLifetime[scope];
  const nonce = randomBytes(18).toString("base64url");
  const payload = `${scope}.${expires}.${nonce}`;
  return `${payload}.${sign(payload, answer).toString("base64url")}`;
}

export function hasSession(token: string | null | undefined, scope: SessionScope) {
  const answer = configuredAnswer();
  if (!token || !answer) return false;
  const parsed = /^(entry|media)\.(\d{1,12})\.([A-Za-z0-9_-]{24})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!parsed || parsed[1] !== scope) return false;

  const [, , expiration, nonce, signature] = parsed;
  if (Number(expiration) <= Math.floor(Date.now() / 1000)) return false;
  const provided = Buffer.from(signature, "base64url");
  const expected = sign(`${scope}.${expiration}.${nonce}`, answer);
  return provided.length === expected.length && provided.toString("base64url") === signature && timingSafeEqual(provided, expected);
}

export function useEntry(token: string) {
  if (!hasSession(token, "entry")) return false;
  const now = Date.now();
  for (const [entry, expires] of usedEntries) {
    if (expires <= now) usedEntries.delete(entry);
  }
  if (usedEntries.has(token)) return false;
  usedEntries.set(token, now + sessionLifetime.entry * 1000);
  return true;
}

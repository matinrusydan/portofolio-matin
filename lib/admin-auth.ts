import { NextResponse } from "next/server";

export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24;

type AdminSessionPayload = {
  sub: "admin";
  iat: number;
  exp: number;
  nonce: string;
};

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlToBytes(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

function encodeJson(value: unknown) {
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(value)));
}

function decodeJson<T>(value: string): T {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value))) as T;
}

async function sign(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value),
  );
  return bytesToBase64Url(new Uint8Array(signature));
}

function signaturesMatch(a: string, b: string) {
  if (a.length !== b.length) return false;

  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return diff === 0;
}

function getCookieFromHeader(cookieHeader: string | null, name: string) {
  if (!cookieHeader) return null;

  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export async function createAdminSessionToken() {
  const secret = getSessionSecret();
  if (!secret) throw new Error("Admin session secret is not configured");

  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    sub: "admin",
    iat: now,
    exp: now + ADMIN_SESSION_MAX_AGE,
    nonce: crypto.randomUUID(),
  };
  const encodedPayload = encodeJson(payload);
  const signature = await sign(encodedPayload, secret);

  return `v1.${encodedPayload}.${signature}`;
}

export async function verifyAdminSessionToken(token?: string | null) {
  const secret = getSessionSecret();
  if (!token || !secret) return false;

  const [version, encodedPayload, signature] = token.split(".");
  if (version !== "v1" || !encodedPayload || !signature) return false;

  try {
    const expectedSignature = await sign(encodedPayload, secret);
    if (!signaturesMatch(signature, expectedSignature)) return false;

    const payload = decodeJson<AdminSessionPayload>(encodedPayload);
    const now = Math.floor(Date.now() / 1000);

    return (
      payload.sub === "admin" &&
      Number.isFinite(payload.exp) &&
      payload.exp > now
    );
  } catch {
    return false;
  }
}

export async function requestHasAdminSession(request: Request) {
  const token = getCookieFromHeader(
    request.headers.get("cookie"),
    ADMIN_SESSION_COOKIE,
  );
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(request: Request) {
  if (await requestHasAdminSession(request)) return null;

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

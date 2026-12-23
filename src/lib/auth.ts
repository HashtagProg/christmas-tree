import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";
import {
  normalizeOrnamentColor,
  normalizeOrnamentType,
  type OrnamentRecord,
  type OrnamentView,
} from "@/types/ornament";

export const ADMIN_COOKIE_NAME = "ct_admin_session";
export const AUTHOR_COOKIE_NAME = "ct_author_token";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const AUTHOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const LOGIN_RATE_LIMIT_MAX = 10;
const LOGIN_RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const loginAttempts = new Map<string, number[]>();

let devFallbackSecret: string | null = null;

function getSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  if (fromEnv) return fromEnv;

  // On production without SESSION_SECRET, refuse to sign/verify using a weak secret
  if (process.env.VERCEL) {
    throw new Error("SESSION_SECRET_MISSING");
  }

  if (!devFallbackSecret) {
    devFallbackSecret = randomBytes(32).toString("hex");
  }
  return devFallbackSecret;
}

export function safeEqualStrings(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a, "utf8").digest();
  const hashB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(hashA, hashB);
}

export function generateAuthorToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashAuthorToken(token: string | undefined | null): string | null {
  if (!token || typeof token !== "string") return null;
  const trimmed = token.trim();
  if (trimmed.length < 16) return null;
  return createHash("sha256").update(trimmed, "utf8").digest("hex");
}

export function verifyAdminCredentials(id: string, password: string): boolean {
  const expectedId = process.env.ADMIN_LOGIN_ID;
  const expectedPw = process.env.ADMIN_LOGIN_PW;
  if (!expectedId || !expectedPw) return false;
  if (typeof id !== "string" || typeof password !== "string") return false;

  const idOk = safeEqualStrings(id, expectedId);
  const pwOk = safeEqualStrings(password, expectedPw);
  return idOk && pwOk;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload, "utf8")
    .digest("base64url");
}

export function createAdminSessionToken(): string {
  const secret = getSessionSecret();
  const payload = {
    sub: process.env.ADMIN_LOGIN_ID || "admin",
    exp: Date.now() + ADMIN_SESSION_MAX_AGE * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null
): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;

  let secret: string;
  try {
    secret = getSessionSecret();
  } catch {
    return false;
  }

  const expectedSig = signPayload(encoded, secret);
  if (!safeEqualStrings(sig, expectedSig)) return false;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { sub?: unknown; exp?: unknown };
    if (typeof payload.exp !== "number" || payload.exp <= Date.now()) {
      return false;
    }
    return typeof payload.sub === "string" && payload.sub.length > 0;
  } catch {
    return false;
  }
}

export function toOrnamentView(
  record: OrnamentRecord,
  opts: { isAdmin: boolean; authorHash: string | null }
): OrnamentView {
  const isOwner = Boolean(
    opts.authorHash &&
      record.authorTokenHash &&
      safeEqualStrings(opts.authorHash, record.authorTokenHash)
  );
  const canRead = opts.isAdmin || isOwner;
  const canEdit = isOwner;

  return {
    id: record.id,
    author: canRead ? record.author : null,
    message: canRead ? record.message : null,
    type: normalizeOrnamentType(record.type),
    color: normalizeOrnamentColor(record.color),
    slotIndex: record.slotIndex,
    jitterX: record.jitterX,
    jitterY: record.jitterY,
    rotation: record.rotation,
    createdAt: record.createdAt,
    ...(record.updatedAt ? { updatedAt: record.updatedAt } : {}),
    isOwner,
    canRead,
    canEdit,
  };
}

export function checkLoginRateLimit(ip: string): boolean {
  const safeIp = ip.trim() || "unknown";
  const now = Date.now();
  const cutoff = now - LOGIN_RATE_LIMIT_WINDOW_MS;
  const timestamps = (loginAttempts.get(safeIp) ?? []).filter(
    (ts) => ts > cutoff
  );
  if (timestamps.length >= LOGIN_RATE_LIMIT_MAX) {
    loginAttempts.set(safeIp, timestamps);
    return false;
  }
  timestamps.push(now);
  loginAttempts.set(safeIp, timestamps);
  return true;
}

export function getAuthCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

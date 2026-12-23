import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE,
  checkLoginRateLimit,
  createAdminSessionToken,
  getAuthCookieOptions,
  verifyAdminCredentials,
} from "@/lib/auth";

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req);
    if (!checkLoginRateLimit(clientIp)) {
      return NextResponse.json(
        { error: "로그인 시도가 너무 많아요. 잠시 후 다시 시도해 주세요." },
        { status: 429 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "잘못된 요청 형식이에요." },
        { status: 400 }
      );
    }

    const id = typeof body.id === "string" ? body.id : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!verifyAdminCredentials(id, password)) {
      return NextResponse.json(
        { error: "아이디 또는 비밀번호가 일치하지 않아요." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json(
      { ok: true, isAdmin: true },
      { status: 200 }
    );
    res.cookies.set(
      ADMIN_COOKIE_NAME,
      token,
      getAuthCookieOptions(ADMIN_SESSION_MAX_AGE)
    );
    return res;
  } catch (err) {
    console.error("[POST /api/auth/login]", err);
    return NextResponse.json(
      { error: "로그인 처리 중 문제가 발생했어요." },
      { status: 500 }
    );
  }
}

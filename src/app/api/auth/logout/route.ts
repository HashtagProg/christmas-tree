import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getAuthCookieOptions } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json(
    { ok: true, isAdmin: false },
    { status: 200 }
  );
  res.cookies.set(ADMIN_COOKIE_NAME, "", getAuthCookieOptions(0));
  return res;
}

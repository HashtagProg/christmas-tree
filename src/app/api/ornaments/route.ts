import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  AUTHOR_COOKIE_MAX_AGE,
  AUTHOR_COOKIE_NAME,
  generateAuthorToken,
  getAuthCookieOptions,
  hashAuthorToken,
  safeEqualStrings,
  toOrnamentView,
  verifyAdminSessionToken,
} from "@/lib/auth";
import {
  addOrnament,
  checkRateLimit,
  deleteOrnament,
  getOrnaments,
  getStorageMode,
  updateOrnament,
} from "@/lib/storage";
import {
  isValidOrnamentColor,
  isValidOrnamentType,
  type OrnamentColor,
  type OrnamentType,
} from "@/types/ornament";

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

function validateOrnamentFields(body: Record<string, unknown>):
  | {
      ok: true;
      author: string;
      message: string;
      type: OrnamentType;
      color: OrnamentColor;
    }
  | { ok: false; error: string } {
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const type = body.type;
  const color = body.color;

  if (author.length < 1 || author.length > 16) {
    return { ok: false, error: "닉네임은 1자 이상 16자 이하로 입력해 주세요." };
  }
  if (message.length < 1 || message.length > 200) {
    return {
      ok: false,
      error: "메시지는 1자 이상 200자 이하로 입력해 주세요.",
    };
  }
  if (!isValidOrnamentType(type)) {
    return { ok: false, error: "올바른 장식물 종류를 선택해 주세요." };
  }
  if (!isValidOrnamentColor(color)) {
    return { ok: false, error: "올바른 장식물 색상을 선택해 주세요." };
  }

  return { ok: true, author, message, type, color };
}

export async function GET(req: NextRequest) {
  try {
    const storageMode = getStorageMode();
    const isAdmin = verifyAdminSessionToken(
      req.cookies.get(ADMIN_COOKIE_NAME)?.value
    );
    const authorHash = hashAuthorToken(
      req.cookies.get(AUTHOR_COOKIE_NAME)?.value
    );

    const records = await getOrnaments();
    const ornaments = records.map((record) =>
      toOrnamentView(record, { isAdmin, authorHash })
    );

    return NextResponse.json(
      {
        ornaments,
        storageMode,
        total: ornaments.length,
        isAdmin,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("[GET /api/ornaments]", err);
    return NextResponse.json(
      { error: "장식 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const storageMode = getStorageMode();
    if (storageMode === "unconfigured") {
      return NextResponse.json(
        {
          error:
            "저장소가 아직 연결되지 않았어요. Vercel 대시보드의 Storage 탭에서 Vercel Blob (또는 Upstash Redis)을 연결해 주세요.",
        },
        { status: 503 }
      );
    }

    const clientIp = extractClientIp(req);
    const allowed = await checkRateLimit(clientIp);
    if (!allowed) {
      return NextResponse.json(
        {
          error: "너무 빠르게 작성했어요! 1분 뒤에 다시 장식을 달아주세요.",
        },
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

    const validated = validateOrnamentFields(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const existingToken = req.cookies.get(AUTHOR_COOKIE_NAME)?.value;
    const authorToken =
      existingToken && hashAuthorToken(existingToken)
        ? existingToken.trim()
        : generateAuthorToken();
    const authorHash = hashAuthorToken(authorToken)!;

    const isAdmin = verifyAdminSessionToken(
      req.cookies.get(ADMIN_COOKIE_NAME)?.value
    );

    const record = await addOrnament(
      {
        author: validated.author,
        message: validated.message,
        type: validated.type,
        color: validated.color,
      },
      authorHash
    );
    const records = await getOrnaments();

    const response = NextResponse.json(
      {
        ornament: toOrnamentView(record, { isAdmin, authorHash }),
        total: records.length,
      },
      { status: 201 }
    );

    response.cookies.set(
      AUTHOR_COOKIE_NAME,
      authorToken,
      getAuthCookieOptions(AUTHOR_COOKIE_MAX_AGE)
    );

    return response;
  } catch (err) {
    console.error("[POST /api/ornaments]", err);
    return NextResponse.json(
      { error: "장식을 다는 중 문제가 발생했어요. 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const storageMode = getStorageMode();
    if (storageMode === "unconfigured") {
      return NextResponse.json(
        { error: "저장소가 연결되지 않았어요." },
        { status: 503 }
      );
    }

    const authorHash = hashAuthorToken(
      req.cookies.get(AUTHOR_COOKIE_NAME)?.value
    );
    if (!authorHash) {
      return NextResponse.json(
        { error: "본인이 작성한 장식만 수정할 수 있어요." },
        { status: 403 }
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

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json(
        { error: "수정할 장식 id가 필요해요." },
        { status: 400 }
      );
    }

    const validated = validateOrnamentFields(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const result = await updateOrnament(
      {
        id,
        author: validated.author,
        message: validated.message,
        type: validated.type,
        color: validated.color,
      },
      authorHash
    );

    if (result.status === "not_found") {
      return NextResponse.json(
        { error: "해당 장식을 찾을 수 없어요." },
        { status: 404 }
      );
    }

    if (result.status === "forbidden") {
      return NextResponse.json(
        { error: "본인이 작성한 장식만 수정할 수 있어요." },
        { status: 403 }
      );
    }

    const isAdmin = verifyAdminSessionToken(
      req.cookies.get(ADMIN_COOKIE_NAME)?.value
    );

    return NextResponse.json(
      { ornament: toOrnamentView(result.ornament, { isAdmin, authorHash }) },
      { status: 200 }
    );
  } catch (err) {
    console.error("[PATCH /api/ornaments]", err);
    return NextResponse.json(
      { error: "장식을 수정하는 중 문제가 발생했어요. 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const isAdminSession = verifyAdminSessionToken(
    req.cookies.get(ADMIN_COOKIE_NAME)?.value
  );
  const adminSecret = process.env.ADMIN_SECRET;
  const providedSecret = req.headers.get("x-admin-secret");
  const hasSecretHeader = Boolean(
    adminSecret && providedSecret && safeEqualStrings(providedSecret, adminSecret)
  );

  if (!isAdminSession && !hasSecretHeader) {
    return NextResponse.json(
      { error: "관리자 권한이 필요합니다." },
      { status: 401 }
    );
  }

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { error: "삭제할 장식 id가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const removed = await deleteOrnament(id);
    if (!removed) {
      return NextResponse.json(
        { error: "해당 장식을 찾을 수 없습니다." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, id }, { status: 200 });
  } catch (err) {
    console.error("[DELETE /api/ornaments]", err);
    return NextResponse.json(
      { error: "장식을 삭제하는 중 문제가 발생했어요." },
      { status: 500 }
    );
  }
}

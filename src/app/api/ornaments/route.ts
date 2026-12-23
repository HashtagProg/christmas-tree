import { NextRequest, NextResponse } from "next/server";
import {
  addOrnament,
  checkRateLimit,
  deleteOrnament,
  getOrnaments,
  getStorageMode,
} from "@/lib/storage";
import {
  isValidOrnamentColor,
  isValidOrnamentType,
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

export async function GET() {
  try {
    const storageMode = getStorageMode();
    const ornaments = await getOrnaments();
    return NextResponse.json(
      {
        ornaments,
        storageMode,
        total: ornaments.length,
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

    const author = typeof body.author === "string" ? body.author.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const type = body.type;
    const color = body.color;

    if (author.length < 1 || author.length > 16) {
      return NextResponse.json(
        { error: "닉네임은 1자 이상 16자 이하로 입력해 주세요." },
        { status: 400 }
      );
    }

    if (message.length < 1 || message.length > 200) {
      return NextResponse.json(
        { error: "메시지는 1자 이상 200자 이하로 입력해 주세요." },
        { status: 400 }
      );
    }

    if (!isValidOrnamentType(type)) {
      return NextResponse.json(
        { error: "올바른 장식물 종류를 선택해 주세요." },
        { status: 400 }
      );
    }

    if (!isValidOrnamentColor(color)) {
      return NextResponse.json(
        { error: "올바른 장식물 색상을 선택해 주세요." },
        { status: 400 }
      );
    }

    const ornament = await addOrnament({ author, message, type, color });
    const ornaments = await getOrnaments();

    return NextResponse.json(
      { ornament, total: ornaments.length },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/ornaments]", err);
    return NextResponse.json(
      { error: "장식을 다는 중 문제가 발생했어요. 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const adminSecret = process.env.ADMIN_SECRET;
  const providedSecret = req.headers.get("x-admin-secret");

  if (!adminSecret || providedSecret !== adminSecret) {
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

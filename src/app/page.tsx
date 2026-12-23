import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { TreeApp } from "@/components/TreeApp";
import {
  ADMIN_COOKIE_NAME,
  AUTHOR_COOKIE_NAME,
  hashAuthorToken,
  toOrnamentView,
  verifyAdminSessionToken,
} from "@/lib/auth";
import { getOrnaments, getStorageMode } from "@/lib/storage";

async function TreeLoader() {
  await connection();
  const cookieStore = await cookies();
  const isAdmin = verifyAdminSessionToken(
    cookieStore.get(ADMIN_COOKIE_NAME)?.value
  );
  const authorHash = hashAuthorToken(
    cookieStore.get(AUTHOR_COOKIE_NAME)?.value
  );

  const storageMode = getStorageMode();
  const records = await getOrnaments();
  const initialOrnaments = records.map((record) =>
    toOrnamentView(record, { isAdmin, authorHash })
  );

  return (
    <TreeApp
      initialOrnaments={initialOrnaments}
      initialStorageMode={storageMode}
      initialIsAdmin={isAdmin}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-amber-100/80">
          트리를 준비하고 있어요...
        </div>
      }
    >
      <TreeLoader />
    </Suspense>
  );
}

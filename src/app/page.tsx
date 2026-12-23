import { Suspense } from "react";
import { connection } from "next/server";
import { TreeApp } from "@/components/TreeApp";
import { getOrnaments, getStorageMode } from "@/lib/storage";

async function TreeLoader() {
  await connection();
  const storageMode = getStorageMode();
  const initialOrnaments = await getOrnaments();

  return (
    <TreeApp
      initialOrnaments={initialOrnaments}
      initialStorageMode={storageMode}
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

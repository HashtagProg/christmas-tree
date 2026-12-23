import { Redis } from "@upstash/redis";
import { del, list, put, type ListBlobResultBlob } from "@vercel/blob";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { safeEqualStrings } from "@/lib/auth";
import type {
  CreateOrnamentInput,
  OrnamentRecord,
  StorageMode,
  UpdateOrnamentInput,
} from "@/types/ornament";

const ORNAMENT_BLOB_PREFIX = "ornaments/";
const ORNAMENT_PATH_RE = /^ornaments\/(\d+)-([0-9a-fA-F-]+?)(?:-r\d+)?\.json$/;

const ORNAMENTS_KEY = "christmas-tree:ornaments";
const SLOT_SEQ_KEY = "christmas-tree:slot_seq";
const RATE_LIMIT_PREFIX = "christmas-tree:rl:";
const RATE_LIMIT_MAX = 8;
const RATE_LIMIT_WINDOW_SEC = 60;
const BLOB_FETCH_BATCH_SIZE = 20;

const LOCAL_DATA_DIR = path.join(process.cwd(), ".data");
const LOCAL_DATA_FILE = path.join(LOCAL_DATA_DIR, "ornaments.json");

interface LocalStoreShape {
  seq: number;
  ornaments: OrnamentRecord[];
}

export type UpdateOrnamentResult =
  | { status: "ok"; ornament: OrnamentRecord }
  | { status: "not_found" }
  | { status: "forbidden" };

const memoryRateLimit = new Map<string, number[]>();
const blobContentCache = new Map<string, OrnamentRecord>();

function hasBlobCredentials(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
  );
}

function getRedisCredentials(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) {
    return { url, token };
  }
  return null;
}

let cachedRedis: Redis | null = null;

function getRedisClient(): Redis | null {
  const creds = getRedisCredentials();
  if (!creds) return null;
  if (!cachedRedis) {
    cachedRedis = new Redis({ url: creds.url, token: creds.token });
  }
  return cachedRedis;
}

export function getStorageMode(): StorageMode {
  if (hasBlobCredentials()) return "blob";
  if (getRedisCredentials()) return "redis";
  if (process.env.VERCEL) return "unconfigured";
  return "local";
}

function parseOrnamentItem(raw: unknown): OrnamentRecord | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as OrnamentRecord;
      return typeof parsed?.id === "string" ? parsed : null;
    } catch {
      return null;
    }
  }
  if (
    typeof raw === "object" &&
    "id" in raw &&
    typeof (raw as OrnamentRecord).id === "string"
  ) {
    return raw as OrnamentRecord;
  }
  return null;
}

function parseBlobPathname(
  pathname: string
): { ts: string; id: string } | null {
  const match = ORNAMENT_PATH_RE.exec(pathname);
  if (!match) return null;
  return { ts: match[1], id: match[2] };
}

function buildOrnament(
  input: CreateOrnamentInput,
  slotIndex: number,
  authorTokenHash: string
): OrnamentRecord {
  return {
    id: randomUUID(),
    author: input.author.trim(),
    message: input.message.trim(),
    type: input.type,
    color: input.color,
    slotIndex,
    jitterX: Math.round((Math.random() * 10 - 5) * 10) / 10,
    jitterY: Math.round((Math.random() * 8 - 4) * 10) / 10,
    rotation: Math.round((Math.random() * 12 - 6) * 10) / 10,
    createdAt: new Date().toISOString(),
    authorTokenHash,
  };
}

async function listAllOrnamentBlobs(): Promise<ListBlobResultBlob[]> {
  const blobs: ListBlobResultBlob[] = [];
  let cursor: string | undefined;

  do {
    const page = await list({
      prefix: ORNAMENT_BLOB_PREFIX,
      cursor,
      limit: 1000,
    });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  blobs.sort((a, b) => a.pathname.localeCompare(b.pathname));
  return blobs;
}

async function readBlobOrnament(url: string): Promise<OrnamentRecord | null> {
  const cached = blobContentCache.get(url);
  if (cached) return cached;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const raw = (await res.json()) as unknown;
    const parsed = parseOrnamentItem(raw);
    if (parsed) {
      blobContentCache.set(url, parsed);
    }
    return parsed;
  } catch {
    return null;
  }
}

async function getBlobOrnaments(): Promise<OrnamentRecord[]> {
  const blobs = await listAllOrnamentBlobs();
  const ordered: OrnamentRecord[] = [];

  for (let i = 0; i < blobs.length; i += BLOB_FETCH_BATCH_SIZE) {
    const batch = blobs.slice(i, i + BLOB_FETCH_BATCH_SIZE);
    const items = await Promise.all(
      batch.map((blob) => readBlobOrnament(blob.url))
    );
    for (const item of items) {
      if (item) {
        ordered.push(item);
      }
    }
  }

  return ordered.map((item, idx) => ({
    ...item,
    slotIndex: idx,
  }));
}

async function addBlobOrnament(
  input: CreateOrnamentInput,
  authorTokenHash: string
): Promise<OrnamentRecord> {
  const draft = buildOrnament(input, 0, authorTokenHash);
  const ts = String(Date.now()).padStart(15, "0");
  const pathname = `${ORNAMENT_BLOB_PREFIX}${ts}-${draft.id}.json`;

  const uploaded = await put(pathname, JSON.stringify(draft), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
  });

  blobContentCache.set(uploaded.url, draft);

  const allBlobs = await listAllOrnamentBlobs();
  const slotIndex = allBlobs.findIndex((b) => b.pathname === pathname);
  return {
    ...draft,
    slotIndex: slotIndex >= 0 ? slotIndex : Math.max(0, allBlobs.length - 1),
  };
}

async function updateBlobOrnament(
  input: UpdateOrnamentInput,
  authorTokenHash: string
): Promise<UpdateOrnamentResult> {
  const allBlobs = await listAllOrnamentBlobs();
  const matchingIndex = allBlobs.findIndex((b) => {
    const info = parseBlobPathname(b.pathname);
    return info?.id === input.id;
  });

  if (matchingIndex < 0) {
    return { status: "not_found" };
  }

  const oldBlob = allBlobs[matchingIndex];
  const meta = parseBlobPathname(oldBlob.pathname);
  const existing = await readBlobOrnament(oldBlob.url);

  if (!existing || !meta) {
    return { status: "not_found" };
  }

  if (
    !existing.authorTokenHash ||
    !safeEqualStrings(existing.authorTokenHash, authorTokenHash)
  ) {
    return { status: "forbidden" };
  }

  const updated: OrnamentRecord = {
    ...existing,
    author: input.author.trim(),
    message: input.message.trim(),
    type: input.type,
    color: input.color,
    slotIndex: matchingIndex,
    updatedAt: new Date().toISOString(),
  };

  const revPathname = `${ORNAMENT_BLOB_PREFIX}${meta.ts}-${existing.id}-r${Date.now()}.json`;
  const uploaded = await put(revPathname, JSON.stringify(updated), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
  });

  blobContentCache.set(uploaded.url, updated);

  // Remove previous revision(s) for this ornament id
  const toDelete = allBlobs.filter((b) => {
    const info = parseBlobPathname(b.pathname);
    return info?.id === existing.id;
  });
  for (const stale of toDelete) {
    try {
      await del(stale.url);
    } catch {
      // Best-effort cleanup
    }
    blobContentCache.delete(stale.url);
  }

  return { status: "ok", ornament: updated };
}

async function deleteBlobOrnament(id: string): Promise<boolean> {
  const allBlobs = await listAllOrnamentBlobs();
  const targets = allBlobs.filter((b) => {
    const info = parseBlobPathname(b.pathname);
    return info?.id === id;
  });
  if (targets.length === 0) return false;

  for (const target of targets) {
    await del(target.url);
    blobContentCache.delete(target.url);
  }
  return true;
}

async function readLocalStore(): Promise<LocalStoreShape> {
  try {
    const content = await fs.readFile(LOCAL_DATA_FILE, "utf8");
    const parsed = JSON.parse(content) as Partial<LocalStoreShape>;
    const ornaments = Array.isArray(parsed.ornaments) ? parsed.ornaments : [];
    const seq = typeof parsed.seq === "number" ? parsed.seq : ornaments.length;
    return { seq, ornaments };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return { seq: 0, ornaments: [] };
    }
    throw err;
  }
}

async function writeLocalStore(data: LocalStoreShape): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function getOrnaments(): Promise<OrnamentRecord[]> {
  const mode = getStorageMode();
  if (mode === "unconfigured") {
    return [];
  }

  if (mode === "blob") {
    return getBlobOrnaments();
  }

  if (mode === "redis") {
    const redis = getRedisClient();
    if (!redis) return [];
    const items = await redis.lrange(ORNAMENTS_KEY, 0, -1);
    const parsed: OrnamentRecord[] = [];
    for (const item of items) {
      const ornament = parseOrnamentItem(item);
      if (ornament) parsed.push(ornament);
    }
    return parsed;
  }

  const store = await readLocalStore();
  return store.ornaments;
}

export async function addOrnament(
  input: CreateOrnamentInput,
  authorTokenHash: string
): Promise<OrnamentRecord> {
  const mode = getStorageMode();
  if (mode === "unconfigured") {
    throw new Error("STORAGE_UNCONFIGURED");
  }

  if (mode === "blob") {
    return addBlobOrnament(input, authorTokenHash);
  }

  if (mode === "redis") {
    const redis = getRedisClient();
    if (!redis) throw new Error("STORAGE_UNCONFIGURED");

    const slotIndex = (await redis.incr(SLOT_SEQ_KEY)) - 1;
    const ornament = buildOrnament(input, slotIndex, authorTokenHash);
    await redis.rpush(ORNAMENTS_KEY, JSON.stringify(ornament));
    return ornament;
  }

  const store = await readLocalStore();
  const slotIndex = store.seq;
  const ornament = buildOrnament(input, slotIndex, authorTokenHash);
  store.seq = slotIndex + 1;
  store.ornaments.push(ornament);
  await writeLocalStore(store);
  return ornament;
}

export async function updateOrnament(
  input: UpdateOrnamentInput,
  authorTokenHash: string
): Promise<UpdateOrnamentResult> {
  const mode = getStorageMode();
  if (mode === "unconfigured") {
    throw new Error("STORAGE_UNCONFIGURED");
  }

  if (mode === "blob") {
    return updateBlobOrnament(input, authorTokenHash);
  }

  if (mode === "redis") {
    const redis = getRedisClient();
    if (!redis) throw new Error("STORAGE_UNCONFIGURED");

    const existingList = await getOrnaments();
    const index = existingList.findIndex((item) => item.id === input.id);
    if (index < 0) {
      return { status: "not_found" };
    }

    const existing = existingList[index];
    if (
      !existing.authorTokenHash ||
      !safeEqualStrings(existing.authorTokenHash, authorTokenHash)
    ) {
      return { status: "forbidden" };
    }

    const updated: OrnamentRecord = {
      ...existing,
      author: input.author.trim(),
      message: input.message.trim(),
      type: input.type,
      color: input.color,
      updatedAt: new Date().toISOString(),
    };

    await redis.lset(ORNAMENTS_KEY, index, JSON.stringify(updated));
    return { status: "ok", ornament: updated };
  }

  const store = await readLocalStore();
  const index = store.ornaments.findIndex((item) => item.id === input.id);
  if (index < 0) {
    return { status: "not_found" };
  }

  const existing = store.ornaments[index];
  if (
    !existing.authorTokenHash ||
    !safeEqualStrings(existing.authorTokenHash, authorTokenHash)
  ) {
    return { status: "forbidden" };
  }

  const updated: OrnamentRecord = {
    ...existing,
    author: input.author.trim(),
    message: input.message.trim(),
    type: input.type,
    color: input.color,
    updatedAt: new Date().toISOString(),
  };

  store.ornaments[index] = updated;
  await writeLocalStore(store);
  return { status: "ok", ornament: updated };
}

export async function deleteOrnament(id: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === "unconfigured") {
    throw new Error("STORAGE_UNCONFIGURED");
  }

  if (mode === "blob") {
    return deleteBlobOrnament(id);
  }

  if (mode === "redis") {
    const redis = getRedisClient();
    if (!redis) throw new Error("STORAGE_UNCONFIGURED");

    const existing = await getOrnaments();
    const filtered = existing.filter((item) => item.id !== id);
    if (filtered.length === existing.length) {
      return false;
    }

    const tx = redis.multi();
    tx.del(ORNAMENTS_KEY);
    if (filtered.length > 0) {
      tx.rpush(ORNAMENTS_KEY, ...filtered.map((item) => JSON.stringify(item)));
    }
    await tx.exec();
    return true;
  }

  const store = await readLocalStore();
  const filtered = store.ornaments.filter((item) => item.id !== id);
  if (filtered.length === store.ornaments.length) {
    return false;
  }
  store.ornaments = filtered;
  await writeLocalStore(store);
  return true;
}

export async function checkRateLimit(ip: string): Promise<boolean> {
  const safeIp = ip.trim() || "unknown";
  const mode = getStorageMode();

  if (mode === "redis") {
    const redis = getRedisClient();
    if (!redis) return true;
    const key = `${RATE_LIMIT_PREFIX}${safeIp}`;
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, RATE_LIMIT_WINDOW_SEC);
    }
    return count <= RATE_LIMIT_MAX;
  }

  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_SEC * 1000;
  const timestamps = (memoryRateLimit.get(safeIp) ?? []).filter(
    (ts) => ts > cutoff
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    memoryRateLimit.set(safeIp, timestamps);
    return false;
  }
  timestamps.push(now);
  memoryRateLimit.set(safeIp, timestamps);
  return true;
}

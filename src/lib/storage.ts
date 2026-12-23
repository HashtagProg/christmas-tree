import { Redis } from "@upstash/redis";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type {
  CreateOrnamentInput,
  OrnamentMessage,
  StorageMode,
} from "@/types/ornament";

const ORNAMENTS_KEY = "christmas-tree:ornaments";
const SLOT_SEQ_KEY = "christmas-tree:slot_seq";
const RATE_LIMIT_PREFIX = "christmas-tree:rl:";
const RATE_LIMIT_MAX = 8;
const RATE_LIMIT_WINDOW_SEC = 60;

const LOCAL_DATA_DIR = path.join(process.cwd(), ".data");
const LOCAL_DATA_FILE = path.join(LOCAL_DATA_DIR, "ornaments.json");

interface LocalStoreShape {
  seq: number;
  ornaments: OrnamentMessage[];
}

const memoryRateLimit = new Map<string, number[]>();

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
  if (getRedisCredentials()) return "redis";
  if (process.env.VERCEL) return "unconfigured";
  return "local";
}

function parseOrnamentItem(raw: unknown): OrnamentMessage | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as OrnamentMessage;
      return typeof parsed?.id === "string" ? parsed : null;
    } catch {
      return null;
    }
  }
  if (typeof raw === "object" && "id" in raw && typeof (raw as OrnamentMessage).id === "string") {
    return raw as OrnamentMessage;
  }
  return null;
}

function buildOrnament(
  input: CreateOrnamentInput,
  slotIndex: number
): OrnamentMessage {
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
  };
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

export async function getOrnaments(): Promise<OrnamentMessage[]> {
  const mode = getStorageMode();
  if (mode === "unconfigured") {
    return [];
  }

  if (mode === "redis") {
    const redis = getRedisClient();
    if (!redis) return [];
    const items = await redis.lrange(ORNAMENTS_KEY, 0, -1);
    const parsed: OrnamentMessage[] = [];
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
  input: CreateOrnamentInput
): Promise<OrnamentMessage> {
  const mode = getStorageMode();
  if (mode === "unconfigured") {
    throw new Error("STORAGE_UNCONFIGURED");
  }

  if (mode === "redis") {
    const redis = getRedisClient();
    if (!redis) throw new Error("STORAGE_UNCONFIGURED");

    const slotIndex = (await redis.incr(SLOT_SEQ_KEY)) - 1;
    const ornament = buildOrnament(input, slotIndex);
    await redis.rpush(ORNAMENTS_KEY, JSON.stringify(ornament));
    return ornament;
  }

  const store = await readLocalStore();
  const slotIndex = store.seq;
  const ornament = buildOrnament(input, slotIndex);
  store.seq = slotIndex + 1;
  store.ornaments.push(ornament);
  await writeLocalStore(store);
  return ornament;
}

export async function deleteOrnament(id: string): Promise<boolean> {
  const mode = getStorageMode();
  if (mode === "unconfigured") {
    throw new Error("STORAGE_UNCONFIGURED");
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

import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { TrackerDatabase } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "tracker-db.json");

const DEFAULT_EMAIL = "sukanyaofficial121@gmail.com";
const DEFAULT_PASSWORD = "12345678";
const DEFAULT_NAME = "Sukanya";

function createInitialPasswordHash(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function createSeedDatabase(): TrackerDatabase {
  return {
    version: 1,
    user: {
      email: DEFAULT_EMAIL,
      name: DEFAULT_NAME,
      passwordHash: createInitialPasswordHash(DEFAULT_PASSWORD),
      sessionSecret: crypto.randomBytes(32).toString("hex"),
    },
    planConfig: null,
    sprints: [],
    progress: {},
  };
}

let writeQueue: Promise<unknown> = Promise.resolve();

async function atomicWriteJson(filePath: string, data: TrackerDatabase) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const serialized = JSON.stringify(data, null, 2) + "\n";
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, serialized, "utf8");
  try {
    await fs.rename(tmpPath, filePath);
  } catch {
    // Fallback for Windows file-lock contention
    await fs.writeFile(filePath, serialized, "utf8");
    await fs.unlink(tmpPath).catch(() => {});
  }
}

export async function readDatabase(): Promise<TrackerDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as TrackerDatabase;
    if (!parsed || !parsed.user || !parsed.user.email) {
      throw new Error("Invalid DB schema");
    }
    return parsed;
  } catch {
    const seeded = createSeedDatabase();
    await atomicWriteJson(DB_PATH, seeded);
    return seeded;
  }
}

export async function updateDatabase<T>(
  mutator: (db: TrackerDatabase) => T | Promise<T>
): Promise<{ db: TrackerDatabase; result: T }> {
  let resultValue!: T;
  let updatedDb!: TrackerDatabase;

  const task = writeQueue.then(async () => {
    const db = await readDatabase();
    const res = await mutator(db);
    await atomicWriteJson(DB_PATH, db);
    resultValue = res;
    updatedDb = db;
  });

  writeQueue = task.catch(() => {});
  await task;

  return { db: updatedDb, result: resultValue };
}

export function getDatabaseFilePath(): string {
  return DB_PATH;
}

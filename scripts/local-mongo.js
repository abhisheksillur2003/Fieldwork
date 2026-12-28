import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
import { MongoMemoryServer } from "mongodb-memory-server-core";

export async function localMongo(persistent = false) {
  const dbPath = resolve(".fieldwork/data");
  if (persistent) await mkdir(dbPath, { recursive: true });
  return MongoMemoryServer.create({
    binary: { downloadDir: resolve(".fieldwork/bin") },
    instance: persistent ? { dbPath, storageEngine: "wiredTiger" } : {},
  });
}

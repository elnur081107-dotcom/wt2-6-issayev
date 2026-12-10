import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const DATA_DIR = path.resolve("data");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");

let queue = Promise.resolve();

function enqueue(task) {
  const next = queue.then(task, task);
  queue = next.catch(() => {});
  return next;
}

async function readHistoryUnsafe() {
  try {
    const raw = await readFile(HISTORY_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("History file root must be an array");
    }
    return parsed;
  } catch (err) {
    if (err.code === "ENOENT") {
      await mkdir(DATA_DIR, { recursive: true });
      await writeFile(HISTORY_FILE, "[]\n", "utf8");
      return [];
    }
    throw err;
  }
}

export async function getHistory(limit = 20) {
  const items = await readHistoryUnsafe();
  return [...items].reverse().slice(0, limit);
}

export async function appendHistoryEntry(input, result) {
  return enqueue(async () => {
    const items = await readHistoryUnsafe();
    const record = {
      id: crypto.randomUUID(),
      input,
      result,
      createdAt: new Date().toISOString()
    };
    items.push(record);
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(HISTORY_FILE, `${JSON.stringify(items, null, 2)}\n`, "utf8");
    return record;
  });
}

export async function clearHistory() {
  return enqueue(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(HISTORY_FILE, "[]\n", "utf8");
  });
}

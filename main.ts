import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"));
const data = JSON.parse(raw.toString("utf8"));
if (!Array.isArray(data.posts) || data.posts.length === 0 || data.posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 posts");
}
for (const p of data.posts) {
  if (typeof p !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p)) {
    throw new Error(`bad post url: ${p}`);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  throw new Error("POSTS.json contains duplicate posts");
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
let target: string;
try {
  mkdirSync(outDir, { recursive: true });
  target = join(outDir, "POSTS.json");
  writeFileSync(target, raw);
} catch {
  const fallback = join(here, "out");
  mkdirSync(fallback, { recursive: true });
  target = join(fallback, "POSTS.json");
  writeFileSync(target, raw);
}
const copied = readFileSync(target);
if (!copied.equals(raw)) {
  throw new Error("output copy differs from POSTS.json");
}
console.log(`wrote ${data.posts.length} posts to ${target}`);

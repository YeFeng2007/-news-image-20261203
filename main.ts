// The World Today — 3 December 2026.
// make.fun bounty entry: one image that sums up the day's world news.
//
// This script is the entrypoint. It does not draw anything and it never
// touches the network. Its only job is to hand the judged image,
// entry.png, to the output directory exactly as it is, then prove the
// copy is faithful. Because nothing is generated here, the result is
// the same on every run.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = dirname(fileURLToPath(import.meta.url));
const judged = join(folder, "entry.png");

if (!existsSync(judged)) {
  throw new Error(`entry.png is missing from ${folder}`);
}

const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(targetDir, { recursive: true });

const target = join(targetDir, "entry.png");
copyFileSync(judged, target);
console.log(`Copied entry.png to ${target}`);

// Prove the copy: load both files and demand they match byte for byte.
const sourceBytes = readFileSync(judged);
const targetBytes = readFileSync(target);

if (!sourceBytes.equals(targetBytes)) {
  throw new Error("the copied file is not byte-identical to entry.png");
}

// The competition only accepts a PNG of at most one mebibyte. Check the
// size first, then check the eight-byte PNG magic at the start of the
// file. Either failure is fatal, so nothing half-valid can slip through.
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

if (targetBytes.length > 1024 * 1024) {
  throw new Error(
    `entry.png is ${targetBytes.length} bytes, above the 1 MiB ceiling`,
  );
}

const header = [...targetBytes.subarray(0, 8)];
const isPng = header.every((byte, index) => byte === PNG_MAGIC[index]);
if (!isPng) {
  throw new Error("entry.png does not begin with the PNG magic bytes");
}

const fingerprint = createHash("sha256").update(targetBytes).digest("hex");
console.log(`Size: ${targetBytes.length} bytes`);
console.log(`sha256: ${fingerprint}`);
console.log("OK: output matches entry.png byte for byte");

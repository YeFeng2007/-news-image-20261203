// "The World Today" — Thursday 3 December 2026.
// Entry for the make.fun bounty "Sum up 3 December's world news in one image".
//
// The judged image is entry.png in this same folder. This script does one
// thing only: copy it byte-for-byte to the output directory the judge
// points at. No network, no drawing, so two runs always write identical
// bytes.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });

const dest = join(outDir, "entry.png");
copyFileSync(source, dest);
console.log(`Wrote ${dest}`);

// Read both files back and compare them byte for byte; fail loudly if
// anything differs. Then print the sha256 of the output so it can be
// checked against the source file's hash.
const original = readFileSync(source);
const copied = readFileSync(dest);
if (original.length !== copied.length || !original.equals(copied)) {
  throw new Error("output file differs from entry.png");
}

const digest = createHash("sha256").update(copied).digest("hex");
console.log(`Copied ${copied.length} bytes to ${dest}`);
console.log(`sha256 ${digest}`);
console.log("Verified: output is byte-identical to entry.png");

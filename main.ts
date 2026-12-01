// Tiny Robot Coffee Buddy — make.fun entry.
// Deterministic: writes the bundled robot-coffee.png to /output/entry.png.
// No randomness, no network, no model calls.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const verify = process.argv.includes("--verify");

const outDir = process.env.OUTPUT_DIR ?? "/output";
const here = dirname(fileURLToPath(import.meta.url));
const png = readFileSync(join(here, "robot-coffee.png"));

// Clear only the CONTENTS of the output dir; never delete the dir itself.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote ${join(outDir, "entry.png")} (${png.length} bytes)`);

// --verify: validate the written file without changing it.
// Checks PNG signature, IHDR dimensions == 1024x1024, and size <= 1 MiB.
// Prints a one-line summary incl. sha256; exits non-zero on any failure.
if (verify) {
  const out = join(outDir, "entry.png");
  const buf = readFileSync(out);
  const failures: string[] = [];

  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buf.subarray(0, 8).equals(pngSig)) failures.push("bad PNG signature");
  // IHDR: length(4) + "IHDR"(4) at offset 8, width/height are big-endian u32 at 16/20.
  const width = buf.length >= 24 ? buf.readUInt32BE(16) : -1;
  const height = buf.length >= 24 ? buf.readUInt32BE(20) : -1;
  if (width !== 1024 || height !== 1024) failures.push(`dimensions ${width}x${height} != 1024x1024`);
  if (buf.length > 1048576) failures.push(`size ${buf.length} > 1048576 bytes`);

  const sha256 = createHash("sha256").update(buf).digest("hex");
  console.log(`verify: ${failures.length === 0 ? "ok" : "FAIL"} ${width}x${height} ${buf.length} bytes sha256=${sha256}${failures.length ? ` (${failures.join("; ")})` : ""}`);
  if (failures.length) process.exit(1);
}

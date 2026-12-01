// Tiny Robot Coffee Buddy — make.fun entry.
// Deterministic: writes the bundled robot-coffee.png to /output/entry.png.
// No randomness, no network, no model calls.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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

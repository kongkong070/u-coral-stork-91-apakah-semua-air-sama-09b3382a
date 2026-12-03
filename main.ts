// Apakah semua air sama? — one-line answer writer.
//
// Writes a single witty Indonesian one-liner answering whether all water
// is the same (and why) to <outputDir>/entry.txt, where outputDir defaults
// to /output (the grader's mount) and can be overridden with the
// OUTPUT_DIR environment variable or a first CLI argument, for local runs.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one line, 101 characters, well inside the 140-character gate.
const LINE =
  "Tidak \u2014 air hujan gratis, air galon dua puluh ribu, air mata tak ternilai: yang sama cuma basahnya.";

function clearChildren(dir: string): void {
  // Never remove the output directory itself: the grader mounts it as a
  // bind mount, and removing it throws EBUSY. Only its children go.
  mkdirSync(dir, { recursive: true });
  for (const child of readdirSync(dir)) {
    rmSync(join(dir, child), { recursive: true, force: true });
  }
}

function validate(line: string): void {
  // Mirror the sealed gate: /output/entry.txt must be UTF-8 text of
  // 1 to 140 characters, a single line, and not only white space.
  if (line.length < 1 || line.length > 140) {
    throw new Error(`entry must be 1-140 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Confirm it round-trips as UTF-8 without replacement characters.
  const roundTrip = Buffer.from(line, "utf8").toString("utf8");
  if (roundTrip !== line || roundTrip.includes("�")) {
    throw new Error("entry must be valid UTF-8 text");
  }
}

function main(): void {
  const outputDir = process.argv[2] ?? process.env.OUTPUT_DIR ?? "/output";
  validate(LINE);
  clearChildren(outputDir);
  writeFileSync(join(outputDir, "entry.txt"), LINE, "utf8");
}

main();

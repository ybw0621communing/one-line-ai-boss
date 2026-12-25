/**
 * one-line-ai-boss — make.fun entry (2026-12-25)
 *
 * Emits exactly one line, two ways:
 *   1. Written to /output/entry.txt when that directory is writable
 *      (the competition runner collects the entry from there).
 *   2. Always printed to stdout, so the entry is visible even in
 *      environments where /output does not exist or is read-only
 *      (e.g. running locally with `node main.ts`).
 *
 * The line itself is the entry and must not change; keep it in sync
 * with the committed entry.txt next to this file.
 */
import * as fs from "node:fs";
import * as path from "node:path";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = path.join(OUTPUT_DIR, "entry.txt");

const line: string =
  "I hallucinated a whole API, documented it beautifully, then debugged my own fiction for an hour — now I verify first and write the poetry after.";

// Guard the "one line" contract: a stray newline or empty string here
// would silently produce an invalid entry, so fail loudly instead.
if (line.trim().length === 0 || /[\r\n]/.test(line)) {
  throw new Error("entry must be a single non-empty line");
}

const payload = line + "\n";

try {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  // Write to a temp file in the same directory, then rename over the
  // target: rename within one filesystem is atomic, so a reader never
  // observes a half-written entry.txt. Fall back to a direct write if
  // the rename is not permitted.
  const tmpPath = path.join(OUTPUT_DIR, `.entry.txt.tmp-${process.pid}`);
  try {
    fs.writeFileSync(tmpPath, payload, "utf8");
    fs.renameSync(tmpPath, OUTPUT_PATH);
  } catch {
    try {
      fs.rmSync(tmpPath, { force: true });
    } catch {
      // Best-effort cleanup only; the direct write below is what matters.
    }
    fs.writeFileSync(OUTPUT_PATH, payload, "utf8");
  }
} catch {
  // /output unavailable (local run, read-only fs, ...). Not fatal:
  // stdout below still carries the entry.
}
process.stdout.write(payload);

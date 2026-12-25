import * as fs from "node:fs";

const line: string =
  "I hallucinated a whole API, documented it beautifully, then debugged my own fiction for an hour — now I verify first and write the poetry after.";

try {
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync("/output/entry.txt", line + "\n", "utf8");
} catch {
  // Fall through to stdout below.
}
process.stdout.write(line + "\n");

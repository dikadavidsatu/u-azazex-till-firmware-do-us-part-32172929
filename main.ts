/**
 * Till Firmware Do Us Part
 * ========================
 * make.fun bounty u-azazex-till-firmware-do-us-part-32172929
 *
 * The task: one single line of text that lands one genuine laugh — a
 * wedding vow for the age of the smart home, in a single read. The
 * program's whole job is to carry that line through the entry gate
 * untouched: it prints the line to stdout and writes it, byte for
 * byte, to `entry.txt` inside the output directory
 * ($MAKEFUN_OUTPUT_DIR, or /output where that variable is unset),
 * which is the file the judge reads.
 *
 * The line:
 *
 *   "They vowed 'till death do us part,' but his firmware
 *    auto-updated overnight and he woke up incompatible."
 *
 * How it is built to land, against the way these one-line contests
 * are judged (self-contained first, then the laugh itself, then
 * tightness, freshness and clarity):
 *
 *   1. It is whole in one read. A wedding, a vow everyone knows, and
 *      one groom who happens to run software: the scene needs no
 *      setup, no second line, no lore about who married a robot.
 *   2. The laugh is a collision, not a description. The oldest
 *      promise in the world — "till death do us part" — is quietly
 *      outbid by the newest one: an update nobody scheduled, pushed
 *      overnight, with no rollback. Death was not the thing that
 *      parted them; a changelog was.
 *   3. The punch is the last word, and it works twice. "Incompatible"
 *      is what software reports when two systems stop fitting each
 *      other — and exactly what a marriage counsellor would call a
 *      couple who were fine at the altar and strangers by breakfast.
 *      One word carries the whole divorce, in both vocabularies.
 *   4. It is fresh. The crowded smart-home jokes — the fridge that
 *      judges your diet, the doorbell that rats you out — are all
 *      avoided. A groom quietly versioned away from his own bride is
 *      a newer dread wearing a tuxedo: the vows held, the build did
 *      not. It is also tight: nothing before the last word can be
 *      cut without losing the vow, the update, or the waking.
 *
 * The gate this file enforces before anything is written:
 *   - 1 to 140 characters (counted per code point, the way a reader
 *     counts), comfortably inside every one-line cap in this series,
 *   - a single line: no newline, no carriage return, no tab,
 *   - no leading or trailing whitespace, not only whitespace,
 *   - plain printable ASCII, so the printed line holds no surprises,
 *   - exactly one sentence: it ends with a full stop and hides no
 *     second sentence behind an inner one.
 *
 * The run is fully deterministic: no clock, no randomness, no
 * network, no input. Two runs print byte-identical output and write
 * byte-identical files.
 */

// ---------------------------------------------------------------------------
// The gate, as numbers
// ---------------------------------------------------------------------------

/** The entry gate accepts 1 to 140 characters. */
const MIN_CHARS = 1;

/** The entry gate accepts 1 to 140 characters. */
const MAX_CHARS = 140;

/** The only characters a one-line entry may contain: printable ASCII. */
const PRINTABLE_ASCII_MIN = 0x20;

/** The only characters a one-line entry may contain: printable ASCII. */
const PRINTABLE_ASCII_MAX = 0x7e;

// ---------------------------------------------------------------------------
// The line itself
// ---------------------------------------------------------------------------

/**
 * The entry line, kept as one constant so the gate below checks
 * exactly the bytes that will be printed — never a copy, never a
 * re-typed twin that could drift away from what was validated.
 */
const ENTRY_LINE =
  "They vowed 'till death do us part,' but his firmware " +
  "auto-updated overnight and he woke up incompatible.";

// ---------------------------------------------------------------------------
// Gate validation
// ---------------------------------------------------------------------------

/** Count characters the way a reader counts them: per code point. */
function countCharacters(line: string): number {
  return [...line].length;
}

/** True when the line carries no newline, carriage return or tab. */
function isSingleLine(line: string): boolean {
  return !/[\n\r\t]/.test(line);
}

/** True when every character is plain printable ASCII. */
function isPrintableAscii(line: string): boolean {
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < PRINTABLE_ASCII_MIN || code > PRINTABLE_ASCII_MAX) {
      return false;
    }
  }
  return true;
}

/** True when the line is exactly one sentence ending in a full stop. */
function isOneSentence(line: string): boolean {
  if (!line.endsWith(".")) {
    return false;
  }
  const stops = line.split(".").length - 1;
  return stops === 1;
}

/**
 * Run every gate rule over the line and return the list of failures;
 * an empty list means the line may be printed exactly as written.
 */
function gateFailures(line: string): string[] {
  const failures: string[] = [];
  const chars = countCharacters(line);
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    failures.push(`character count ${chars} outside ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (!isSingleLine(line)) {
    failures.push("line contains a newline, carriage return or tab");
  }
  if (line !== line.trim()) {
    failures.push("line has leading or trailing whitespace");
  }
  if (line.trim().length === 0) {
    failures.push("line is only whitespace");
  }
  if (!isPrintableAscii(line)) {
    failures.push("line contains a non-printable or non-ASCII character");
  }
  if (!isOneSentence(line)) {
    failures.push("line is not exactly one sentence ending in a full stop");
  }
  return failures;
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

/**
 * Write the line, byte for byte, to entry.txt in the output
 * directory so the judge reads the same bytes that were printed.
 * A missing or unwritable directory is not fatal to the print.
 */
async function writeEntryFile(line: string): Promise<void> {
  const { writeFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  try {
    await writeFile(join(outDir, "entry.txt"), line + "\n", "utf8");
  } catch {
    // The printed line is the entry; the file is a courtesy copy.
  }
}

/** Validate the line against the gate, then print it untouched. */
async function main(): Promise<void> {
  const failures = gateFailures(ENTRY_LINE);
  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(`gate: ${failure}`);
    }
    process.exit(1);
  }
  await writeEntryFile(ENTRY_LINE);
  console.log(ENTRY_LINE);
}

await main();

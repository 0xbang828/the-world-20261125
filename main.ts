// make.fun entry: prove the PNG beside this program is a complete, CRC-clean, in-budget image,
// then copy it to the output directory and re-read the copy to confirm the bytes survived.
//
// Node 22, ESM, standard library only. The gate rejects a malformed or oversized image outright,
// so nothing is written until every structural check has passed. Deterministic: no timestamps,
// no randomness, no locale-dependent formatting, and identical stdout on every run.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

// Smallest legal PNG: signature + IHDR (4+4+13+4) + IEND (4+4+0+4).
const MIN_BYTES = 8 + 25 + 12;

function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function hex4(value: number): string {
  return '0x' + (value >>> 0).toString(16).padStart(8, '0');
}

type Png = { width: number; height: number; chunks: number };

// Throws on the first structural problem, naming the offending chunk.
function validatePng(bytes: Buffer): Png {
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES}-byte limit`);
  }
  if (bytes.length < MIN_BYTES) {
    throw new Error(`entry.png is only ${bytes.length} bytes, too short to be a PNG`);
  }
  if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(
      `bad PNG signature: expected ${PNG_SIGNATURE.toString('hex')}, found ${bytes.subarray(0, 8).toString('hex')}`,
    );
  }

  let offset = 8;
  let index = 0;
  let width = 0;
  let height = 0;
  let lastType = '';
  let sawEnd = false;

  while (offset < bytes.length) {
    const remaining = bytes.length - offset;
    if (remaining < 12) {
      throw new Error(
        `truncated chunk #${index} at byte ${offset}: ${remaining} bytes left, need at least 12`,
      );
    }

    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;

    if (dataEnd + 4 > bytes.length) {
      throw new Error(
        `truncated chunk #${index} ${type} at byte ${offset}: declares ${length} data bytes but only ` +
          `${bytes.length - dataStart} remain before the CRC`,
      );
    }

    // CRC covers the 4 type bytes plus the data, never the length field.
    const stored = bytes.readUInt32BE(dataEnd);
    const computed = crc32(bytes.subarray(offset + 4, dataEnd)) >>> 0;
    if (stored !== computed) {
      throw new Error(
        `CRC mismatch in chunk #${index} ${type} at byte ${offset}: stored ${hex4(stored)}, ` +
          `computed ${hex4(computed)}`,
      );
    }

    if (index === 0) {
      if (type !== 'IHDR') {
        throw new Error(`first chunk is ${type}, expected IHDR`);
      }
      if (length !== 13) {
        throw new Error(`IHDR declares ${length} data bytes, expected 13`);
      }
      width = bytes.readUInt32BE(dataStart);
      height = bytes.readUInt32BE(dataStart + 4);
      if (width === 0 || height === 0) {
        throw new Error(`IHDR declares an empty image: ${width}x${height}`);
      }
      if (width > MAX_SIDE || height > MAX_SIDE) {
        throw new Error(
          `IHDR declares ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} limit`,
        );
      }
    }

    lastType = type;
    index += 1;
    offset = dataEnd + 4;

    if (type === 'IEND') {
      sawEnd = true;
      break;
    }
  }

  if (!sawEnd) {
    throw new Error(`final chunk is ${lastType}, expected IEND`);
  }
  if (offset !== bytes.length) {
    throw new Error(`${bytes.length - offset} trailing bytes after IEND at byte ${offset}`);
  }

  return { width, height, chunks: index };
}

function main(): void {
  const sourcePath = fileURLToPath(new URL('./entry.png', import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const destPath = join(outputDir, 'entry.png');

  // Read and fully validate before anything is written.
  const bytes = readFileSync(sourcePath);
  const { width, height, chunks } = validatePng(bytes);
  const sourceHash = sha256(bytes);

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(destPath, bytes);

  // A short or partial write would leave a different file behind; catch it.
  const copy = readFileSync(destPath);
  const copyHash = sha256(copy);
  if (copyHash !== sourceHash) {
    throw new Error(
      `copy verification failed: wrote ${copy.length} bytes with sha256 ${copyHash}, ` +
        `source is ${bytes.length} bytes with sha256 ${sourceHash}`,
    );
  }

  console.log(
    `entry.png: ${width}x${height}, ${bytes.length} bytes, ${chunks} chunks, sha256 ${sourceHash}`,
  );
  console.log(`wrote entry.png (${copy.length} bytes, sha256 verified)`);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`entry.png rejected: ${message}`);
  process.exitCode = 1;
}

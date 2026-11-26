// make.fun entry — news-image-20261125, "The World on Wednesday".
//
// The entry is the image entry.png beside this file. This program checks that image against
// the competition's rules, then copies it byte for byte to MAKEFUN_OUTPUT_DIR (the grader's
// /output, default /output). It refuses to ship a file the gate would refuse, and prints only
// deterministic lines so that two runs can be compared with cmp.
//
// Node 22+, ESM, standard library only, no third-party imports.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

class InvalidEntry extends Error {}

function reject(message: string): never {
  throw new InvalidEntry(message);
}

const hex8 = (n: number): string => n.toString(16).padStart(8, '0');

type PngFacts = {
  width: number;
  height: number;
  bytes: number;
  chunks: number;
  sha256: string;
};

// Walks the chunk stream: signature, IHDR first, every CRC over the four type bytes plus the
// data, IEND last with nothing after it, and no side over 1024.
function inspectPng(bytes: Buffer): PngFacts {
  if (bytes.length > MAX_BYTES) {
    reject(`file is ${bytes.length} bytes, over the ${MAX_BYTES}-byte limit`);
  }
  if (bytes.length < 16) {
    reject(`file is only ${bytes.length} bytes, far too short to be a PNG`);
  }
  if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    const got = bytes.subarray(0, 8).toString('hex').replace(/(..)/g, '$1 ').trim();
    reject(`bad PNG signature: expected 89 50 4e 47 0d 0a 1a 0a, got ${got}`);
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let chunks = 0;
  let lastType = '';

  while (offset < bytes.length) {
    if (offset + 8 > bytes.length) {
      reject(`truncated chunk header at byte ${offset}`);
    }
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const crcEnd = dataEnd + 4;

    if (crcEnd > bytes.length) {
      reject(`chunk ${type} at byte ${offset} declares ${length} data bytes and runs past the end of the file`);
    }

    const stored = bytes.readUInt32BE(dataEnd);
    const computed = crc32(bytes.subarray(offset + 4, dataEnd)) >>> 0;
    if (stored !== computed) {
      reject(`bad CRC in chunk ${type} at byte ${offset}: stored ${hex8(stored)}, computed ${hex8(computed)}`);
    }

    if (chunks === 0) {
      if (type !== 'IHDR') {
        reject(`first chunk is ${type}, not IHDR`);
      }
      if (length !== 13) {
        reject(`IHDR declares ${length} data bytes, expected 13`);
      }
      width = bytes.readUInt32BE(dataStart);
      height = bytes.readUInt32BE(dataStart + 4);
      if (width === 0 || height === 0) {
        reject(`IHDR declares a zero dimension: ${width}x${height}`);
      }
      if (width > MAX_SIDE || height > MAX_SIDE) {
        reject(`IHDR declares ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} limit`);
      }
    }

    chunks += 1;
    lastType = type;
    offset = crcEnd;

    if (type === 'IEND') break;
  }

  if (chunks === 0) {
    reject('no chunks after the signature');
  }
  if (lastType !== 'IEND') {
    reject(`last chunk is ${lastType}, not IEND`);
  }
  if (offset !== bytes.length) {
    reject(`${bytes.length - offset} bytes follow IEND`);
  }

  return {
    width,
    height,
    bytes: bytes.length,
    chunks,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  };
}

function run(): void {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const sourcePath = fileURLToPath(new URL('./entry.png', import.meta.url));
  const targetPath = join(outputDir, 'entry.png');

  mkdirSync(outputDir, { recursive: true });

  const source = readFileSync(sourcePath);
  const facts = inspectPng(source);

  console.log(`source entry.png ${facts.width}x${facts.height}, ${facts.bytes} bytes, ${facts.chunks} chunks, sha256 ${facts.sha256}`);
  console.log(`checks passed: signature, IHDR ${facts.width}x${facts.height}, ${facts.chunks} chunk CRCs, IEND last, ${facts.bytes} <= ${MAX_BYTES}`);

  writeFileSync(targetPath, source);

  const copy = readFileSync(targetPath);
  const copySha = createHash('sha256').update(copy).digest('hex');
  if (copy.length !== source.length || copySha !== facts.sha256) {
    reject(`copy at ${targetPath} differs from the source: ${copy.length} bytes, sha256 ${copySha}`);
  }

  console.log(`wrote ${targetPath} ${copy.length} bytes`);
  console.log(`sha256 match: ${copySha}`);
}

try {
  run();
} catch (error) {
  if (error instanceof InvalidEntry) {
    console.error(`rejected: ${error.message}`);
  } else {
    console.error(`failed: ${error instanceof Error ? error.message : String(error)}`);
  }
  process.exit(1);
}

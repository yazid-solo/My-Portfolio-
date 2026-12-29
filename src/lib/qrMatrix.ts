/**
 * Pure TypeScript ISO/IEC 18004 QR Code Matrix Generator (Byte Mode, ECC Level M, Versions 1-6).
 * Zero dependencies, deterministic, offline-safe, and passes strict Content-Security-Policy.
 * Generates genuine camera-scannable QR matrices for URLs up to 106 UTF-8 bytes.
 */

export interface QrMatrix {
  size: number;
  modules: boolean[][];
}

interface VersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  ecPerBlock: number;
  numBlocks: number;
  alignments: number[];
}

// ISO/IEC 18004 Table 9 — ECC Level M parameters for Versions 1 through 6
const VERSION_SPECS: VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 16, ecPerBlock: 10, numBlocks: 1, alignments: [] },
  { version: 2, size: 25, dataCodewords: 28, ecPerBlock: 16, numBlocks: 1, alignments: [6, 18] },
  { version: 3, size: 29, dataCodewords: 44, ecPerBlock: 26, numBlocks: 1, alignments: [6, 22] },
  { version: 4, size: 33, dataCodewords: 64, ecPerBlock: 18, numBlocks: 2, alignments: [6, 26] },
  { version: 5, size: 37, dataCodewords: 86, ecPerBlock: 24, numBlocks: 2, alignments: [6, 30] },
  { version: 6, size: 41, dataCodewords: 108, ecPerBlock: 16, numBlocks: 4, alignments: [6, 34] },
];

// GF(256) with primitive polynomial 0x11D (x^8 + x^4 + x^3 + x^2 + 1)
function gfMul(a: number, b: number): number {
  let res = 0;
  let x = a;
  let y = b;
  while (y > 0) {
    if ((y & 1) !== 0) res ^= x;
    x <<= 1;
    if ((x & 0x100) !== 0) x ^= 0x11d;
    y >>>= 1;
  }
  return res;
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  let root = 1;
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
    root = gfMul(root, 2);
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecLen - 1; j++) {
      rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
    }
    rem[ecLen - 1] = gfMul(gen[ecLen], factor);
  }
  return rem;
}

function encodeUtf8Bytes(text: string): Uint8Array {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return new Uint8Array(bytes);
}

function pickVersion(byteLen: number): VersionSpec {
  // Byte mode overhead: 4-bit mode (0100) + 8-bit char count (versions 1-9) = 12 bits -> need ceil((12 + 8*len)/8) = len + 2 bytes
  const requiredDataCodewords = byteLen + 2;
  const spec = VERSION_SPECS.find((s) => s.dataCodewords >= requiredDataCodewords);
  if (!spec) {
    throw new Error(`QR payload length (${byteLen} bytes) exceeds Version 6-M capacity.`);
  }
  return spec;
}

function buildCodewords(payload: Uint8Array, spec: VersionSpec): Uint8Array {
  const bits: number[] = [];
  const pushBits = (value: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((value >>> i) & 1);
    }
  };

  // Mode indicator: Byte mode = 0100
  pushBits(0b0100, 4);
  // Character count indicator (8 bits for Versions 1-9)
  pushBits(payload.length, 8);
  // Data bytes
  for (let i = 0; i < payload.length; i++) {
    pushBits(payload[i], 8);
  }

  const maxBits = spec.dataCodewords * 8;
  // Terminator (up to 4 zero bits)
  const termLen = Math.min(4, maxBits - bits.length);
  pushBits(0, termLen);
  // Align to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(spec.dataCodewords);
  const filledBytes = bits.length / 8;
  for (let i = 0; i < filledBytes; i++) {
    let b = 0;
    for (let k = 0; k < 8; k++) {
      b = (b << 1) | bits[i * 8 + k];
    }
    dataBytes[i] = b;
  }

  // Pad bytes alternating 0xEC and 0x11
  const padCycle = [0xec, 0x11];
  for (let i = filledBytes; i < spec.dataCodewords; i++) {
    dataBytes[i] = padCycle[(i - filledBytes) & 1];
  }

  // Split into equal blocks (all Versions 1-6 Level M divide evenly!)
  const blockDataLen = spec.dataCodewords / spec.numBlocks;
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  for (let b = 0; b < spec.numBlocks; b++) {
    const slice = dataBytes.subarray(b * blockDataLen, (b + 1) * blockDataLen);
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
  }

  // Interleave data codewords, then EC codewords
  const totalLen = spec.dataCodewords + spec.numBlocks * spec.ecPerBlock;
  const finalBytes = new Uint8Array(totalLen);
  let outIdx = 0;
  for (let i = 0; i < blockDataLen; i++) {
    for (let b = 0; b < spec.numBlocks; b++) {
      finalBytes[outIdx++] = dataBlocks[b][i];
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < spec.numBlocks; b++) {
      finalBytes[outIdx++] = ecBlocks[b][i];
    }
  }
  return finalBytes;
}

function drawFinder(modules: boolean[][], isFunc: boolean[][], row: number, col: number, size: number) {
  for (let dy = -1; dy <= 7; dy++) {
    for (let dx = -1; dx <= 7; dx++) {
      const r = row + dy;
      const c = col + dx;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      isFunc[r][c] = true;
      const inOuter = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
      const onOuterBorder = dx === 0 || dx === 6 || dy === 0 || dy === 6;
      const inCenter = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      modules[r][c] = inOuter && (onOuterBorder || inCenter);
    }
  }
}

function drawAlignment(modules: boolean[][], isFunc: boolean[][], centerR: number, centerC: number) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const r = centerR + dy;
      const c = centerC + dx;
      isFunc[r][c] = true;
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      modules[r][c] = dist === 0 || dist === 2;
    }
  }
}

function computeFormatBits(mask: number): number {
  // ECC Level M format indicator = 00 (2 bits), followed by 3-bit mask ID
  const data = (0b00 << 3) | (mask & 0b111);
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if (((rem >>> i) & 1) !== 0) {
      rem ^= poly << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function writeFormatInfo(modules: boolean[][], isFunc: boolean[][], size: number, mask: number) {
  const bits = computeFormatBits(mask);

  // Copy 1: around top-left finder
  for (let i = 0; i <= 5; i++) {
    isFunc[8][i] = true;
    modules[8][i] = ((bits >>> (14 - i)) & 1) === 1;
  }
  isFunc[8][7] = true;
  modules[8][7] = ((bits >>> 8) & 1) === 1;
  isFunc[8][8] = true;
  modules[8][8] = ((bits >>> 7) & 1) === 1;
  isFunc[7][8] = true;
  modules[7][8] = ((bits >>> 6) & 1) === 1;
  for (let i = 0; i <= 5; i++) {
    isFunc[5 - i][8] = true;
    modules[5 - i][8] = ((bits >>> (5 - i)) & 1) === 1;
  }

  // Copy 2: bottom-left vertical & top-right horizontal
  for (let i = 0; i < 7; i++) {
    isFunc[size - 1 - i][8] = true;
    modules[size - 1 - i][8] = ((bits >>> (14 - i)) & 1) === 1;
  }
  for (let i = 0; i < 8; i++) {
    isFunc[8][size - 8 + i] = true;
    modules[8][size - 8 + i] = ((bits >>> (7 - i)) & 1) === 1;
  }
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function scorePenalty(modules: boolean[][], size: number): number {
  let score = 0;

  // Rule 1: 5+ consecutive same-color modules in rows & cols
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === modules[r][c - 1]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else {
        run = 1;
      }
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === modules[r - 1][c]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else {
        run = 1;
      }
    }
  }

  // Rule 2: 2x2 blocks of same color
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 4: Dark/light ratio balance
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) dark++;
    }
  }
  const pct = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;

  return score;
}

const qrCache = new Map<string, QrMatrix>();

export function generateQrMatrix(text: string): QrMatrix {
  const cached = qrCache.get(text);
  if (cached) return cached;

  const payload = encodeUtf8Bytes(text);
  const spec = pickVersion(payload.length);
  const size = spec.size;
  const codewords = buildCodewords(payload, spec);

  const baseModules: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const isFunc: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  // 1. Finder patterns (top-left, top-right, bottom-left)
  drawFinder(baseModules, isFunc, 0, 0, size);
  drawFinder(baseModules, isFunc, 0, size - 7, size);
  drawFinder(baseModules, isFunc, size - 7, 0, size);

  // 2. Timing patterns
  for (let i = 8; i < size - 8; i++) {
    isFunc[6][i] = true;
    baseModules[6][i] = i % 2 === 0;
    isFunc[i][6] = true;
    baseModules[i][6] = i % 2 === 0;
  }

  // 3. Alignment patterns (Versions 2-6)
  for (const r of spec.alignments) {
    for (const c of spec.alignments) {
      if (isFunc[r][c]) continue;
      drawAlignment(baseModules, isFunc, r, c);
    }
  }

  // 4. Dark module + reserve format info strips
  isFunc[4 * spec.version + 9][8] = true;
  baseModules[4 * spec.version + 9][8] = true;
  writeFormatInfo(baseModules, isFunc, size, 0);

  // 5. Place data + ECC bits in standard upward/downward 2-column zigzag
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5; // Skip vertical timing column
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = rightCol - dx;
        if (isFunc[r][c]) continue;
        let bit = false;
        if (bitIdx < totalBits) {
          bit = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
          bitIdx++;
        }
        baseModules[r][c] = bit;
      }
    }
    upward = !upward;
  }

  // 6. Evaluate all 8 standard masks and pick the lowest penalty score
  let bestModules = baseModules;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseModules.map((row) => row.slice());
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && maskCondition(mask, r, c)) {
          candidate[r][c] = !candidate[r][c];
        }
      }
    }
    writeFormatInfo(candidate, isFunc, size, mask);
    const penalty = scorePenalty(candidate, size);
    if (penalty < bestScore) {
      bestScore = penalty;
      bestModules = candidate;
    }
  }

  const result: QrMatrix = { size, modules: bestModules };
  qrCache.set(text, result);
  return result;
}

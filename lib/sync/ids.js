/**
 * Globally unique identifiers for synchronised records and events.
 *
 * UUID version 7 (RFC 9562): 48-bit millisecond timestamp + 74 random bits.
 * The time prefix only makes ids index-friendly; nothing orders events by it,
 * because server clocks can disagree. Ordering uses per-origin sequence numbers.
 */
import { randomBytes } from 'node:crypto';

let lastMs = 0;
let counter = 0;

export function uuidv7(now = Date.now()) {
  // A 12-bit counter keeps ids from the same millisecond strictly increasing.
  if (now <= lastMs) { counter = (counter + 1) & 0xfff; if (counter === 0) lastMs += 1; now = lastMs; } else { lastMs = now; counter = randomBytes(2).readUInt16BE(0) & 0x7ff; }
  const bytes = randomBytes(16);
  bytes.writeUIntBE(now, 0, 6);
  bytes[6] = 0x70 | (counter >> 8);
  bytes[7] = counter & 0xff;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const isUuid = (value) => typeof value === 'string' && UUID.test(value);

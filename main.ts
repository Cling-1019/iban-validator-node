// Bulk IBAN checksum validator: strip spaces, uppercase, shape check,
// then mod-97 over the rearranged digit string in chunks (no big ints).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

function verdict(raw: string): string {
  const s = raw.replace(/ /g, '').toUpperCase();
  const cc = /^[A-Z]{2}/.test(s) ? s.slice(0, 2) : 'XX';
  if (cc === 'XX' || s.length < 15 || s.length > 34 ||
      !/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) return cc + ' INVALID';
  const moved = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (let i = 0; i < moved.length; i++) {
    const ch = moved.charCodeAt(i);
    if (ch >= 65) rem = (rem * 100 + (ch - 55)) % 97;
    else rem = (rem * 10 + (ch - 48)) % 97;
  }
  return cc + (rem === 1 ? ' VALID' : ' INVALID');
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
let names: string[] = [];
try { names = readdirSync(inDir).filter((x) => x.endsWith('.in')).sort(); } catch {}
if (names.length) {
  mkdirSync(outDir, { recursive: true });
  for (const name of names) {
    const lines = readFileSync(join(inDir, name), 'utf8').split('\n');
    if (lines.length && lines[lines.length - 1] === '') lines.pop();
    writeFileSync(join(outDir, name.slice(0, -3) + '.out'),
                  lines.map(verdict).join('\n') + (lines.length ? '\n' : ''));
  }
} else {
  const lines = readFileSync(0, 'utf8').split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  process.stdout.write(lines.map(verdict).join('\n') + '\n');
}

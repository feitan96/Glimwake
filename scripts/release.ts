// Zips the production build for a web host such as itch.io, with index.html at the top of the zip.
// Usage: npm run release (builds first)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';

const FROM = 'dist';
const OUT = 'release';
const LICENSE_FILE = 'THIRD_PARTY_LICENSES.txt';
/** Code that ends up in the game and asks for its notice to go along. Phaser keeps some of them in its source files. */
const NOTICES: Array<{ name: string; file: string }> = [
  { name: 'Phaser', file: 'phaser/LICENSE.md' },
  { name: 'EventEmitter3', file: 'eventemitter3/LICENSE' },
  { name: 'Matter.js (part of Phaser)', file: 'phaser/src/physics/matter-js/lib/license.js' },
  { name: 'Earcut (part of Phaser)', file: 'phaser/src/geom/polygon/Earcut.js' },
  { name: 'Simplify.js (part of Phaser)', file: 'phaser/src/geom/polygon/Simplify.js' },
  { name: 'AudioContext monkey patch (part of Phaser)', file: 'phaser/src/polyfills/AudioContextMonkeyPatch.js' },
];
const ZIP_VERSION = 20;
const DEFLATE = 8;
const UTF8_NAMES = 0x0800;
/** 1 January 1980, the first date a zip can hold: the same build always gives the same file. */
const ZIP_DATE = 0x0021;

/** The notice in a license file, or in the comment of a source file that holds one. */
function notice(file: string): string {
  const text = readFileSync(join('node_modules', file), 'utf8').replaceAll('\r\n', '\n');
  const found = file.endsWith('.js')
    ? text.match(/\/\*[\s\S]*?\*\//g)?.find((c) => c.includes('Copyright'))?.replace(/^\/\*+|\*\/$/g, '').replace(/^ \* ?/gm, '')
    : text;
  if (!found?.includes('Copyright')) throw new Error(`No license notice in ${file}. Check where the package keeps it now.`);
  return found.trim();
}

function licenses(): Buffer {
  const parts = NOTICES.map((n) => `${'='.repeat(70)}\n${n.name}\n${'='.repeat(70)}\n\n${notice(n.file)}\n`);
  return Buffer.from(`Glimwake includes the software below. These notices cover that software, not the game itself.\n\n${parts.join('\n')}`);
}

/** Packs files into a zip. Names use forward slashes, which web hosts need. */
function zip(files: Array<{ name: string; data: Buffer }>): Buffer {
  const bodies: Buffer[] = [];
  const index: Buffer[] = [];
  let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name);
    const packed = deflateRawSync(f.data, { level: 9 });
    // These 26 bytes are the same in front of the file and in the index at the end.
    const shared = Buffer.alloc(26);
    shared.writeUInt16LE(ZIP_VERSION, 0);
    shared.writeUInt16LE(UTF8_NAMES, 2);
    shared.writeUInt16LE(DEFLATE, 4);
    shared.writeUInt16LE(ZIP_DATE, 8);
    shared.writeUInt32LE(crc32(f.data), 10);
    shared.writeUInt32LE(packed.length, 14);
    shared.writeUInt32LE(f.data.length, 18);
    shared.writeUInt16LE(name.length, 22);
    const body = Buffer.concat([Buffer.from('PK\x03\x04'), shared, name, packed]);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    index.push(Buffer.concat([Buffer.from('PK\x01\x02'), Buffer.from([ZIP_VERSION, 0]), shared, tail, name]));
    bodies.push(body);
    offset += body.length;
  }
  const end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4);
  end.writeUInt16LE(files.length, 6);
  end.writeUInt32LE(index.reduce((n, b) => n + b.length, 0), 8);
  end.writeUInt32LE(offset, 12);
  return Buffer.concat([...bodies, ...index, Buffer.from('PK\x05\x06'), end]);
}

const names = readdirSync(FROM, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => join(e.parentPath, e.name).slice(FROM.length + 1).replaceAll('\\', '/'))
  .sort();
if (!names.includes('index.html')) throw new Error(`${FROM}/index.html is missing. Run npm run build first.`);

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
const file = `${OUT}/glimwake-${version}.zip`;
mkdirSync(OUT, { recursive: true });
const files = [...names.map((name) => ({ name, data: readFileSync(join(FROM, name)) })), { name: LICENSE_FILE, data: licenses() }];
const data = zip(files);
writeFileSync(file, data);
console.log(`${file}: ${files.length} files, ${(data.length / 1024 / 1024).toFixed(1)} MB`);

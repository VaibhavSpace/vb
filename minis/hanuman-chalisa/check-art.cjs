// --stage checks the files, stages only the Mini's media, then verifies the index.
// --staged reads only the index, which is what Git will ship.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const path = require('node:path');

const stage = process.argv.includes('--stage');
const staged = process.argv.includes('--staged');
assert(!(stage && staged), 'Choose --stage or --staged');
const media = [];
function read(file) {
  if (!staged) return fs.readFileSync(path.join(__dirname, file));
  try {
    return execFileSync('git', ['show', ':./' + file], {
      cwd: __dirname, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe']
    });
  } catch {
    throw new Error('Missing from Git index: ' + file + '. Run node check-art.cjs --stage');
  }
}

const ids = [...read('verses.js').toString().matchAll(/^verse\("([^"]+)",/gm)].map(m => m[1]);
assert.deepEqual(ids, Array.from({length: 43}, (_, i) => String(i + 1).padStart(2, '0')),
  'Expected one numbered illustration per verse, from 01 through 43');
for (const [folder, width, height] of [['art', 3840, 2160], ['art/standard', 1600, 900]]) {
  const seen = new Map();
  for (const id of ids) {
    const file = folder + '/' + id + '.webp';
    const data = read(file);
    media.push(file);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', file);
    assert.equal(data.readUInt32LE(4) + 8, data.length, file + ' may be truncated');
    const dimensions = data.toString('ascii', 12, 16) === 'VP8X'
      ? [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1]
      : [data.readUInt16LE(26) & 16383, data.readUInt16LE(28) & 16383];
    assert.deepEqual(dimensions, [width, height], file);
    const digest = createHash('sha256').update(data).digest('hex');
    assert(!seen.has(digest), file + ' duplicates ' + seen.get(digest));
    seen.set(digest, file);
  }
  console.log(folder + ': 43 distinct files at ' + width + 'x' + height);
}

for (const track of ['bansuri', 'veena', 'sarod', 'harmonium', 'violin']) {
  const file = 'audio/' + track + '.mp3';
  const data = read(file);
  assert(data.length > 1024 && (data.toString('ascii', 0, 3) === 'ID3' ||
    (data.readUInt16BE(0) & 0xffe0) === 0xffe0), file + ' is not an MP3');
  media.push(file);
}
console.log('audio: 5 MP3 files');

if (stage) {
  const options = {cwd: __dirname, stdio: 'inherit'};
  execFileSync('git', ['add', '--', ...media], options);
  execFileSync(process.execPath, [__filename, '--staged'], options);
  console.log('Verified all 91 media files in the Git index. Ready to commit in Gitfox.');
}

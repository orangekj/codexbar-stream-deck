'use strict';
const fs = require('node:fs');

// Remove metadata chunks without re-encoding or changing image pixels.
function stripPngMetadata(file) {
  const input = fs.readFileSync(file);
  const signature = Buffer.from([137,80,78,71,13,10,26,10]);
  if (!input.subarray(0,8).equals(signature)) throw new Error('Not a PNG');
  const remove = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME']);
  const chunks = [signature];
  let offset = 8;
  while (offset + 12 <= input.length) {
    const size = input.readUInt32BE(offset);
    const end = offset + size + 12;
    if (end > input.length) throw new Error('Incomplete PNG chunk');
    const type = input.toString('ascii', offset + 4, offset + 8);
    if (!remove.has(type)) chunks.push(input.subarray(offset, end));
    offset = end;
    if (type === 'IEND') break;
  }
  if (offset !== input.length) throw new Error('Unexpected PNG data');
  fs.writeFileSync(file, Buffer.concat(chunks));
}
module.exports = {stripPngMetadata};

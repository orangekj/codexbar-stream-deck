#!/usr/bin/env node
'use strict';

// These are product illustrations made with the plugin's real key renderer.
// Every percentage is fictional; this script never reads a CodexBar cache.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {stripPngMetadata} = require('./png-privacy.cjs');

const root = path.resolve(__dirname, '..');
const plugin = path.join(root, 'com.kj.codexbar-weekly.sdPlugin');
const assets = path.join(plugin, 'assets');
const output = path.join(root, 'docs', 'images');
const keys = path.join(output, 'keys');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'codexbar-preview-'));
const {renderSvg} = require(path.join(plugin, 'bin', 'reader.cjs'));
fs.mkdirSync(keys, {recursive:true});

function toPng(svg, out) {
  const file = path.join(tmp, `input-${Math.random().toString(36).slice(2)}.svg`);
  fs.writeFileSync(file, svg);
  execFileSync('/usr/bin/sips', ['-s','format','png',file,'--out',out], {stdio:'ignore'});
  stripPngMetadata(out);
}
function encodedImage(file) { return `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`; }
function tile(name, value, asset, kind = 'svg') {
  const raw = fs.readFileSync(path.join(assets, asset));
  const logo = kind === 'png' ? `data:image/png;base64,${raw.toString('base64')}` : raw.toString('utf8');
  let svg = renderSvg({provider:name, label:name, value, mode:'LEFT', stale:false}, logo);
  svg = svg.replace('width="144" height="144"', 'width="432" height="432"');
  const file = path.join(keys, `${name}.png`);
  toPng(svg, file);
  return encodedImage(file);
}
function esc(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c])); }
function txt(x,y,value,size,color,weight='400',extra='') {
  return `<text x="${x}" y="${y}" fill="${color}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" ${extra}>${esc(value)}</text>`;
}
function img(x,y,size,src) { return `<image x="${x}" y="${y}" width="${size}" height="${size}" xlink:href="${src}"/>`; }
function frame(content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="960" viewBox="0 0 1920 960"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0a101c"/><stop offset="1" stop-color="#111c2e"/></linearGradient><linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#56c4ff"/><stop offset="1" stop-color="#9d8bff"/></linearGradient></defs><rect width="1920" height="960" fill="url(#bg)"/><rect x="0" y="0" width="1920" height="8" fill="url(#accent)"/>${content}</svg>`;
}

try {
  const codex = tile('codex', 84, 'codex-color.png', 'png');
  const claude = tile('claude', 67, 'claude.svg');
  const cursor = tile('cursor', 91, 'cursor.svg');
  const gemini = tile('gemini', 76, 'gemini.svg');

  const cover = frame([
    txt(105,120,'CODEXBAR WEEKLY  /  STREAM DECK',25,'#7dc8ff','700','letter-spacing="3"'),
    txt(105,295,'Weekly limits,',88,'#f5f8ff','700'),
    txt(105,390,'at a glance.',88,'#f5f8ff','700'),
    txt(108,475,'One key rotates through your available weekly',35,'#a8b8ce'),
    txt(108,530,'remaining percentages.',35,'#a8b8ce'),
    '<rect x="105" y="605" width="406" height="62" rx="31" fill="#1a2b41" stroke="#314966"/>',
    txt(132,646,'MACOS  ·  SAMPLE VALUES',23,'#9fc8ea','700','letter-spacing="1"'),
    '<rect x="1135" y="159" width="575" height="575" rx="64" fill="#172337" stroke="#344860" stroke-width="3"/>',
    img(1190,214,465,codex),
    txt(1155,803,'ONE KEY  /  AUTOMATIC ROTATION',24,'#9fb4ce','700','letter-spacing="2"'),
    '<circle cx="1223" cy="850" r="7" fill="#60c3fc"/><circle cx="1264" cy="850" r="7" fill="#53647a"/><circle cx="1305" cy="850" r="7" fill="#53647a"/><circle cx="1346" cy="850" r="7" fill="#53647a"/>'
  ].join(''));

  const views = frame([
    txt(108,120,'AUTOMATIC ROTATION',25,'#7dc8ff','700','letter-spacing="3"'),
    txt(108,225,'Four views. One key.',70,'#f5f8ff','700'),
    txt(110,290,'Each card below shows the same Stream Deck key at a different point in the rotation.',29,'#a8b8ce'),
    img(112,355,310,codex), img(552,355,310,claude), img(992,355,310,cursor), img(1432,355,310,gemini),
    txt(267,725,'Codex',26,'#e1eaf6','700','text-anchor="middle"'),
    txt(707,725,'Claude',26,'#e1eaf6','700','text-anchor="middle"'),
    txt(1147,725,'Cursor',26,'#e1eaf6','700','text-anchor="middle"'),
    txt(1587,725,'Gemini via Antigravity',26,'#e1eaf6','700','text-anchor="middle"'),
    txt(110,863,'RENDERED PREVIEW  ·  EXAMPLE PERCENTAGES',22,'#7790a9','700','letter-spacing="2"')
  ].join(''));

  const settings = frame([
    txt(105,120,'PERSONALIZE',25,'#7dc8ff','700','letter-spacing="3"'),
    txt(105,270,'Choose your',78,'#f5f8ff','700'),
    txt(105,360,'rotation interval.',78,'#f5f8ff','700'),
    txt(108,455,'Use the Stream Deck action settings to set',33,'#a8b8ce'),
    txt(108,510,'a value from 2 to 300 seconds.',33,'#a8b8ce'),
    txt(108,800,'ILLUSTRATED SETTINGS  ·  SAMPLE VALUES',22,'#7790a9','700','letter-spacing="2"'),
    '<rect x="975" y="189" width="782" height="532" rx="28" fill="#292929" stroke="#414854" stroke-width="2"/>',
    txt(1015,250,'CodexBar Weekly:',26,'#e8e8e8','700'),
    txt(1255,250,'Weekly Limits',26,'#c4c4c4'),
    '<line x1="1015" y1="279" x2="1717" y2="279" stroke="#494949" stroke-width="2"/>',
    img(1005,327,192,claude),
    txt(1231,338,'Rotation interval',23,'#b6b6b6','600'),
    '<rect x="1231" y="357" width="383" height="61" fill="#3d3d3d" stroke="#303030"/>',
    txt(1251,399,'10',27,'#e2e2e2'),
    txt(1634,399,'sec',25,'#969696'),
    txt(1233,468,'2–300 seconds · Press Enter to save',21,'#969696')
  ].join(''));
  toPng(cover,path.join(output,'01-overview.png'));
  toPng(views,path.join(output,'02-rotation.png'));
  toPng(settings,path.join(output,'03-settings.png'));
  console.log('Rendered three product previews and four key images with sample values.');
} finally {
  fs.rmSync(tmp,{recursive:true,force:true});
}

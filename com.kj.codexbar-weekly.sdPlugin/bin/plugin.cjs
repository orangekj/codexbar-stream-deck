'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {activeRow, rotationSeconds, renderSvg} = require('./reader.cjs');

const ACTION = 'com.kj.codexbar-weekly.display';
const root = path.resolve(__dirname, '..');
const home = os.homedir();
const {sources,devices,selectRows}=require('./sources.cjs');
const cache=sources(home);
const logos = {};
for (const name of ['codex', 'claude', 'cursor', 'gemini', 'antigravity']) {
  try { logos[name] = fs.readFileSync(path.join(root, 'assets', `${name}.svg`), 'utf8'); } catch { /* fallback below */ }
}
for (const name of ['codex']) {
  try { logos[name] = `data:image/png;base64,${fs.readFileSync(path.join(root, 'assets', `${name}-color.png`)).toString('base64')}`; } catch { /* use SVG fallback */ }
}

function logoName(item) {
  if (item.provider === 'antigravity' && item.label.includes('GEMINI')) return 'gemini';
  if (item.provider === 'antigravity' && item.label.includes('CLAUDE')) return 'claude';
  return Object.hasOwn(logos, item.provider) ? item.provider : 'codex';
}

const args = process.argv.slice(2);
function arg(name) { const index = args.indexOf(name); return index < 0 ? null : args[index + 1]; }
const port = arg('-port');
const uuid = arg('-pluginUUID');
const registerEvent = arg('-registerEvent');
if (!port || !uuid || !registerEvent) process.exit(0);

const socket = new WebSocket(`ws://127.0.0.1:${port}`);
const contexts = new Map();
let timer = null;

function send(frame) {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(frame));
}

function refresh() {
  if (!contexts.size) return;
  const now = Date.now();
  for (const [context, state] of contexts) {
    const settings=state.settings;
    const rows=selectRows(settings.source==='synced'?null:cache.local(),
      settings.source && settings.source!=='local'?cache.sync():null,settings,now);
    const item = activeRow(rows, now, state.seconds * 1000);
    const svg = renderSvg(item, logos[logoName(item)]);
    const image = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    if (state.previous === image) continue;
    send({event: 'setImage', context, payload: {image, target: 0}});
    state.previous = image;
  }
}

socket.addEventListener('open', () => send({event: registerEvent, uuid}));
socket.addEventListener('message', event => {
  let data;
  try { data = JSON.parse(String(event.data)); } catch { return; }
  if (data.action !== ACTION) return;
  if(data.event==='sendToPlugin' && data.payload?.request==='devices'){
    send({event:'sendToPropertyInspector',action:ACTION,context:data.context,payload:{devices:devices(cache.sync())}});
  }
  if (data.event === 'willAppear') {
    contexts.set(data.context, {previous: null, settings:data.payload?.settings||{}, seconds: rotationSeconds(data.payload?.settings?.rotationSeconds)});
    refresh();
    if (!timer) timer = setInterval(refresh, 1000);
  } else if (data.event === 'didReceiveSettings' && contexts.has(data.context)) {
    const state = contexts.get(data.context);
    state.settings=data.payload?.settings||{};
    state.seconds = rotationSeconds(data.payload?.settings?.rotationSeconds);
    state.previous = null;
    refresh();
  } else if (data.event === 'willDisappear') {
    contexts.delete(data.context);
    if (!contexts.size && timer) { clearInterval(timer); timer = null; }
  }
});
socket.addEventListener('close', () => process.exit(0));
socket.addEventListener('error', () => process.exit(1));

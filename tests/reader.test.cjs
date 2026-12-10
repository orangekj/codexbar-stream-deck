'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {snapshotFromCache, weeklyRows, activeRow, rotationSeconds, renderSvg, STALE_MS} = require('../com.kj.codexbar-weekly.sdPlugin/bin/reader.cjs');
const now = Date.parse('2024-01-01T00:00:00Z');
const snapshot = {
  enabledProviders: ['codex', 'claude', 'antigravity', 'deepseek'],
  usageBarsShowUsed: false,
  entries: [
    {provider:'codex', updatedAt:'2023-12-31T23:59:00Z', primary:{usedPercent:70, windowMinutes:300}, secondary:{usedPercent:13,windowMinutes:10080}, usageRows:[{id:'primary',title:'Session'},{id:'secondary',title:'Weekly'}]},
    {provider:'antigravity', updatedAt:'2023-12-31T23:59:00Z', usageRows:[{id:'a',title:'Gemini 5-hour',window:{usedPercent:50,windowMinutes:300}},{id:'b',title:'Gemini weekly',window:{usedPercent:21,windowMinutes:10080}},{id:'c',title:'Claude/GPT weekly',window:{usedPercent:39,windowMinutes:10080}}]},
    {provider:'deepseek', updatedAt:'2023-12-31T23:59:00Z', primary:{usedPercent:40}, usageRows:[{id:'primary',title:'Balance'}]},
  ],
};
test('selects weekly windows, includes only Gemini from Antigravity, and marks missing Claude', () => {
  const rows=weeklyRows(snapshot,now);
  assert.deepEqual(rows.map(x=>[x.label,x.value,x.mode]),[['CODEX',87,'LEFT'],['CLAUDE',null,'NO DATA'],['AG GEMINI',79,'LEFT']]);
});
test('respects the app preference for used quota and flags old data', () => {
  const data=structuredClone(snapshot); data.usageBarsShowUsed=true;
  const rows=weeklyRows(data,now+STALE_MS+1000);
  assert.equal(rows[0].value,13); assert.equal(rows[0].mode,'USED'); assert.equal(rows[0].stale,true);
});
test('cycles entries without accepting 5-hour or monthly values as weekly', () => {
  const rows=weeklyRows(snapshot,now);
  assert.equal(activeRow(rows,0,8000).label,'CODEX'); assert.equal(activeRow(rows,8000,8000).label,'CLAUDE');
  const data=structuredClone(snapshot); data.entries[0].secondary.windowMinutes=43200;
  assert.equal(weeklyRows(data,now)[0].value,null);
});
test('shows only the logo and the remaining percentage', () => {
  const svg=renderSvg({label:'<tag>',value:5,mode:'LEFT',stale:false},'');
  assert.match(svg,/>5%<\/text>/); assert.doesNotMatch(svg,/<tag>|LEFT|WEEKLY/);
});
test('renders the provider logo as paths in the main SVG', () => {
  const svg=renderSvg({label:'CODEX',value:91,mode:'LEFT',stale:false},'<svg viewBox="0 0 100 100"><path d="M0 0" fill="white"/></svg>');
  assert.match(svg,/<g transform="translate\(26 2\) scale\(\.92\)"><path/);
  assert.equal((svg.match(/<svg/g) || []).length,1);
});
test('reads only the main Claude weekly quota from the official cache', () => {
  const cache={entries:[{provider:'claude',usage:{updatedAt:'2023-12-31T23:59:00Z',primary:{usedPercent:11,windowMinutes:300},secondary:{usedPercent:40,windowMinutes:10080},extraRateWindows:[{id:'fable',title:'Fable only',window:{usedPercent:20,windowMinutes:10080}}]}}]};
  const rows=weeklyRows(snapshotFromCache(cache),now);
  assert.deepEqual(rows.map(x=>[x.label,x.value,x.mode]),[['CLAUDE',60,'LEFT']]);
});
test('keeps rotation intervals within the range offered in settings', () => {
  assert.equal(rotationSeconds(undefined),8); assert.equal(rotationSeconds(2),2); assert.equal(rotationSeconds(300),300);
  assert.equal(rotationSeconds(-10),2); assert.equal(rotationSeconds(900),300); assert.equal(rotationSeconds('bad'),8);
});
test('does not assign a misleading Codex icon to unknown providers', () => {
  const data=structuredClone(snapshot);
  data.enabledProviders.push('unknown');
  data.entries.push({provider:'unknown',updatedAt:'2023-12-31T23:59:00Z',primary:{usedPercent:20,windowMinutes:10080}});
  assert.equal(weeklyRows(data,now).some(x=>x.provider==='unknown'),false);
});

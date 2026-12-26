'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('loads, validates, and saves the rotation interval without losing other settings', async () => {
  const html = fs.readFileSync(path.join(__dirname, '../com.kj.codexbar-weekly.sdPlugin/inspector.html'), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
  const listeners = {};
  const input = {value:'8', addEventListener:(type, fn) => { listeners[type] = fn; }, blur:() => listeners.change()};
  const error = {hidden:true};
  const sent = [];
  let subscription;
  const client = {sendToPropertyInspector:{subscribe(){}},
    didReceiveSettings: {subscribe: fn => {subscription = fn;}},
    getSettings: () => Promise.resolve({settings:{rotationSeconds:10, anotherSetting:'keep'}}),
    setSettings: value => sent.push(value),
  };
  vm.runInNewContext(script, {document:{getElementById:id => id === 'seconds' ? input : id==='error'?error:{addEventListener(){}}}, SDPIComponents:{streamDeckClient:client}, Number});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(input.value, 10);
  input.value = '6';
  listeners.change();
  assert.equal(sent[0].rotationSeconds, 6);
  assert.equal(sent[0].anotherSetting, 'keep');
  input.value = '301';
  listeners.change();
  assert.equal(sent.length, 1);
  assert.equal(error.hidden, false);
  input.value = '8';
  listeners.keydown({key:'Enter', preventDefault() {}});
  assert.equal(sent[1].rotationSeconds, 8);
  subscription({payload:{settings:{rotationSeconds:12}}});
  assert.equal(input.value, 12);
});

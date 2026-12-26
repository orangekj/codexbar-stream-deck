'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {weeklyRows,snapshotFromCache} = require('./reader.cjs');
const providers = ['codex','claude','cursor','antigravity'];
function millis(v) {
  return typeof v === 'number' ? (v + 978307200)*1000 : Date.parse(v);
}
function devices(sync) {
  return Object.values(sync?.fleetDevices || {}).filter(d =>
    typeof d?.deviceID === 'string' && typeof d.hostName === 'string')
    .map(d=>({id:d.deviceID,name:d.hostName}));
}
function selectRows(local,sync,settings={},now=Date.now()) {
  const mode = settings.source || 'local';
  const candidates = new Map();
  function add(entry,remote) {
    const provider=entry?.provider, u=entry?.usage;
    if (!providers.includes(provider) || !u) return;
    const time=millis(u.updatedAt ?? entry.fetchedAt);
    if (!Number.isFinite(time) || time>now+300000) return;
    const extras=Array.isArray(u.extraRateWindows)?u.extraRateWindows:[];
    const w=provider==='antigravity' ? extras.find(x=>/^gemini weekly$/i.test(x?.title)||x?.id==='antigravity-quota-summary-gemini-weekly')?.window :
      provider==='claude' ? u.secondary : [u.primary,u.secondary,u.tertiary].find(x=>x?.windowMinutes===10080);
    if(w?.windowMinutes!==10080 || !Number.isFinite(w.usedPercent) || millis(w.resetsAt)<=now) return;
    const old=candidates.get(provider);
    if(old && !(mode==='preferred' && remote && !old.remote) && old.time>=time) return;
    const usage={updatedAt:new Date(time).toISOString(),secondary:w};
    if(provider==='antigravity') usage.extraRateWindows=[{title:'Gemini weekly',window:w}];
    candidates.set(provider,{provider,usage,time,remote});
  }
  if(mode!=='synced' && Array.isArray(local?.entries)) for(const e of local.entries)add(e,false);
  if(['auto','preferred','synced'].includes(mode)){
    const ids=new Set(devices(sync).map(d=>d.id));
    for(const e of Object.values(sync?.fleetSnapshots||{})){
      if(ids.has(e?.deviceID) && (mode==='auto'||e.deviceID===settings.deviceId))add(e,true);
    }
  }
  const entries=providers.map(p=>candidates.get(p)).filter(Boolean);
  return weeklyRows(snapshotFromCache({entries}),now).map(row=>({...row,remote:candidates.get(row.provider).remote}));
}
function cached(file,project) {
  let stamp, value;
  return ()=>{
    try {
      const stat=fs.statSync(file);
      if(stamp!==stat.mtimeMs){
        value=project(JSON.parse(fs.readFileSync(file,'utf8')));
        stamp=stat.mtimeMs;
      }
      return value;
    }catch{stamp=value=undefined;}
  };
}
function sources(home){
  const base=path.join(home,'Library/Application Support');
  return {
    local:cached(path.join(base,'CodexBar/CLIUsageCache/usage.json'),x=>x),
    sync:cached(path.join(base,'com.steipete.codexbar/sync/engine-state.json'),x=>({
      fleetDevices:devices(x).map(d=>({deviceID:d.id,hostName:d.name})),
      fleetSnapshots:Object.values(x.fleetSnapshots||{}).map(e=>{
        const {primary,secondary,tertiary,extraRateWindows,updatedAt}=e.usage||{};
        return {provider:e.provider,deviceID:e.deviceID,fetchedAt:e.fetchedAt,usage:{primary,secondary,tertiary,extraRateWindows,updatedAt}};
      })
    }))
  };
}
module.exports={sources,devices,selectRows};

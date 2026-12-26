const {test}=require('node:test');
const assert=require('node:assert/strict');
const {selectRows}=require('../com.kj.codexbar-weekly.sdPlugin/bin/sources.cjs');
const now=Date.now();
function sample(deviceID,age,usedPercent,provider='claude'){
  return {deviceID,provider,usage:{updatedAt:(now-age)/1000-978307200,secondary:{windowMinutes:10080,usedPercent}}};
}
const local={entries:[sample(null,100,5),sample(null,50,10,'cursor')]};
const sync={fleetDevices:['a','b'].map(deviceID=>({deviceID,hostName:'Host '+deviceID})),
 fleetSnapshots:[sample('a',2000000,45),sample('a',3000000,55),sample('b',10,60)]};
test('preferred uses newest matching Mac then local by provider',()=>{
 const rows=selectRows(local,sync,{source:'preferred',deviceId:'a'},now);
 assert.deepEqual(rows.map(r=>[r.value,r.remote,r.stale]),[[55,true,true],[90,false,false]]);
});
test('local default, newest, selected only, missing device',()=>{
 assert.equal(selectRows(local,sync,{},now)[0].value,95);
 assert.equal(selectRows(local,sync,{source:'auto'},now)[0].value,40);
 assert.deepEqual(selectRows(local,sync,{source:'synced',deviceId:'a'},now).map(r=>r.value),[55]);
 assert.deepEqual(selectRows(local,sync,{source:'synced',deviceId:'gone'},now),[]);
});

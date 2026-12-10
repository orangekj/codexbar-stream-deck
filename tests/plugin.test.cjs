'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const crypto = require('node:crypto');
const {spawn} = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

test('applies a changed rotation interval to a live button', {timeout: 8000}, async () => {
  const script=path.join(__dirname,'../com.kj.codexbar-weekly.sdPlugin/bin/plugin.cjs');
  const tempHome=fs.mkdtempSync(path.join(os.tmpdir(),'codexbar-weekly-test-'));
  const cache=path.join(tempHome,'Library/Application Support/CodexBar/CLIUsageCache/usage.json');
  fs.mkdirSync(path.dirname(cache),{recursive:true});
  const updatedAt=new Date().toISOString();
  fs.writeFileSync(cache,JSON.stringify({entries:[
    {provider:'codex',usage:{updatedAt,secondary:{windowMinutes:10080,usedPercent:12}}},
    {provider:'claude',usage:{updatedAt,secondary:{windowMinutes:10080,usedPercent:31}}},
    {provider:'cursor',usage:{updatedAt,primary:{windowMinutes:10080,usedPercent:24}}},
    {provider:'antigravity',usage:{updatedAt,extraRateWindows:[{id:'gemini-weekly',title:'Gemini weekly',window:{windowMinutes:10080,usedPercent:43}}]}}
  ]}));
  let child, connection;
  const server=http.createServer();
  const completed=new Promise((resolve,reject)=>{
    server.on('upgrade',(req,socket)=>{
      connection=socket;
      const accept=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
      socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
      function serverSend(obj){const b=Buffer.from(JSON.stringify(obj));const header=b.length<126?Buffer.from([0x81,b.length]):Buffer.from([0x81,126,b.length>>8,b.length&255]);socket.write(Buffer.concat([header,b]));}
      let buffer=Buffer.alloc(0), first=null;
      socket.on('data',chunk=>{
        buffer=Buffer.concat([buffer,chunk]);
        while(buffer.length>=2){
          let n=buffer[1]&127,offset=2;
          if(n===126){if(buffer.length<4)return;n=buffer.readUInt16BE(2);offset=4;}
          if(n===127){if(buffer.length<10)return;n=Number(buffer.readBigUInt64BE(2));offset=10;}
          const masked=!!(buffer[1]&128), maskBytes=masked?4:0;
          if(buffer.length<offset+maskBytes+n)return;
          const mask=buffer.subarray(offset,offset+maskBytes);offset+=maskBytes;
          const body=Buffer.from(buffer.subarray(offset,offset+n));buffer=buffer.subarray(offset+n);
          if(masked)for(let i=0;i<body.length;i++)body[i]^=mask[i%4];
          let data;try{data=JSON.parse(body.toString());}catch{continue;}
          if(data.event==='registerPlugin'){
            assert.equal(data.uuid,'test-uuid');
            serverSend({event:'willAppear',action:'com.kj.codexbar-weekly.display',context:'test-key',payload:{settings:{rotationSeconds:300}}});
          } else if(data.event==='setImage'){
            try {
              assert.equal(data.context,'test-key');
              const raw=Buffer.from(data.payload.image.split(',')[1],'base64').toString();
              assert.match(raw,/<svg/);assert.match(raw,/%<\/text>|—<\/text>/);assert.doesNotMatch(raw,/WEEKLY LEFT/);
              if(first===null) {
                first=raw;
                serverSend({event:'didReceiveSettings',action:'com.kj.codexbar-weekly.display',context:'test-key',payload:{settings:{rotationSeconds:2}}});
              } else if(raw!==first) resolve();
            } catch(e){reject(e);}
          }
        }
      });
      socket.on('error',reject);
    });
    server.on('error',reject);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  child=spawn(process.execPath,[script,'-port',String(server.address().port),'-pluginUUID','test-uuid','-registerEvent','registerPlugin'],{stdio:'ignore',env:{...process.env,HOME:tempHome}});
  child.on('error',()=>{});
  try { await completed; } finally { child.kill(); connection?.destroy(); server.close(); fs.rmSync(tempHome,{recursive:true,force:true}); }
});

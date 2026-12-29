const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const root = 'http://127.0.0.1:39123';
const server = spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'39123'},stdio:'ignore'});
(async()=>{for(let i=0;i<30;i++){try{if((await fetch(root)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
assert.match(await (await fetch(root)).text(),/Cyber Security Library/);
let books=await fetch(root+'/api/books');assert.equal(books.status,200);assert.equal((await books.json()).length,6);
const ask=question=>fetch(root+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question})});
let match=await ask('Where is the firewall chapter?');assert.equal(match.status,200);let answer=await match.json();assert.equal(answer.type,'found');assert.match(answer.message,/firewall/i);assert.equal((await ask('')).status,400);
console.log('PASS: homepage, catalog, firewall, empty input');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

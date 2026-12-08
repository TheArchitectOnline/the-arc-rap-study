/* Run: node integration/test-soul-arrival.cjs
 Tests the exact SOUL arrival patch from this PR with fake Vault responses. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const script=fs.readFileSync(require('node:path').join(__dirname,'SOUL_ARRIVAL_PATCH.js'),'utf8');
const assetId='2ff3f088-5d84-4965-a2c5-8be5e92d4498',projectId='cb42de14-7792-46e8-84ac-bdc99b761a4e';
const bytes=Buffer.from('RIFF--------WAVE + exact PCM fixture');
const hash=crypto.createHash('sha256').update(bytes).digest('hex');
async function one(mode){
 let restores=0,removed=0,failed='';
 const a={id:assetId,projectId,sha256:hash,kind:'source',sourceImmutable:true,byteLength:bytes.length};
 const vault={getAsset:async()=>mode==='wrong-id'?null:a,verifyAsset:async()=>mode==='corrupt'?{availability:'corrupt'}:{availability:'available'},
   readAsset:async()=>({asset:a,blob:new Blob([mode==='readback-corrupt'?'wrong':bytes])})};
 const u='https://existing-house.example/soul/?arcAssetId='+assetId+'&arcSha256='+(mode==='wrong-hash'?'f'.repeat(64):hash)+'&arcProjectId='+(mode==='wrong-project'?'f7bd9e55-9b3c-429b-8187-8ce25b95139c':projectId);
 const c={location:{href:u},ready:Promise.resolve(vault),history:{replaceState(){removed++}},restore:async()=>{restores++},URL,Blob,Error,Promise,
 SoulProjectVault:{sha256:async ab=>crypto.createHash('sha256').update(Buffer.from(ab)).digest('hex')},document:{getElementById:()=>({set textContent(v){failed=v}})}};
 vm.runInNewContext(script,c);await new Promise(resolve=>setTimeout(resolve,25));
 if(mode==='valid'){assert.equal(restores,1);assert.equal(removed,1);assert.equal(failed,'')}
 else{assert.equal(restores,0);assert.equal(removed,0);assert.match(failed,/transfer held/)}
 return mode;
}
(async()=>{const modes=['valid','wrong-id','wrong-hash','wrong-project','corrupt','readback-corrupt'];for(const mode of modes)await one(mode);console.log(JSON.stringify({result:'PASS',cases:modes}))})().catch(e=>{console.error(e);process.exitCode=1});

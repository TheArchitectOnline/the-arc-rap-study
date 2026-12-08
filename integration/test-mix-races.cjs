/* Exact committed function extraction, not a reimplementation.
 * node integration/test-mix-races.cjs
 */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const start=html.indexOf('async function buildFullTrackWithBeat(){');
const end=html.indexOf('function attachBeatAction(){',start);
assert(start>0&&end>start,'Original ARC mix function unavailable');
const mixSource=html.slice(start,end);
async function scenario(kind){
 let resolveDecode;
 const held=new Promise(r=>resolveDecode=r),beatA={name:'same.wav',size:100},beatB={name:'same.wav',size:100};
 const source=new Blob(['vocal']),settings={bpmInput:{value:'120'},vocalGainInput:{value:'1'},beatGainInput:{value:'0.45'}};
 let state='';const status={set textContent(v){state=v}};
 const ctx={window:{arcBeatElement:null},instrumentalFile:beatA,instrumentalBuffer:{duration:1},latestVocalBlob:source,
 __houseEditRevision:0,__houseMixSeq:0,__houseMixPending:0,__houseUpdateFrozen:false,Blob,console:{error:()=>{}},Error,Event:class Event{constructor(type){this.type=type}},document:{querySelector:()=>null,dispatchEvent:()=>{}},
 $:id=>id==='beatBuildStatus'?status:settings[id],
 decodeBlobAudio:()=>held,fmtSec:()=> '0:00',mixVocalWithBeat:()=>({_vocalStart:0}),audioBufferToWav:()=>new Blob(['PCM']),
 URL:{createObjectURL:()=> 'blob:mix'},__houseMixControls:()=>String(settings.beatGainInput.value)+'|'+(ctx.instrumentalFile===beatA?'A':'B')+'|'+(ctx.latestVocalBlob===source?'old':'new')};
 vm.runInNewContext(mixSource,ctx);
 const pending=vm.runInNewContext('buildFullTrackWithBeat()',ctx);
 if(kind==='changed-vocal')ctx.latestVocalBlob=new Blob(['updated']);
 if(kind==='changed-beat')ctx.instrumentalFile=beatB;
 if(kind==='changed-gain')settings.beatGainInput.value='0.7';
 if(kind==='revised')ctx.__houseEditRevision++;
 if(kind==='overlap')ctx.__houseMixSeq++;
 resolveDecode({duration:1});await pending;
 if(kind==='valid')assert(ctx.window.__arcLastMix?.blob);
 else {assert.equal(ctx.window.__arcLastMix,undefined);assert.match(state,/Beat mix failed/)}
 return kind;
}
(async()=>{const modes=['valid','changed-vocal','changed-beat','changed-gain','revised','overlap'];for(const k of modes)await scenario(k);console.log(JSON.stringify({result:'PASS',cases:modes}))})().catch(e=>{console.error(e);process.exitCode=1});

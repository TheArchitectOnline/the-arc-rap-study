/* Run with: node integration/test-owner-selection.cjs
 * Reads exact ARC adapter from the branch's index.html. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const start=html.indexOf('/* HØUSE owner selection;');
assert(start>0,'Missing HØUSE ARC selection adapter');
const script=html.slice(start,html.indexOf('</script>',start));
const a={name:'owner-A.wav',mediaType:'audio',url:'blob:A'},b={name:'owner-B.wav',mediaType:'audio',url:'blob:B'};
const voice=new Blob(['voice']);
const beatA={name:'beat.wav',size:100},beatB={name:'beat.wav',size:100};
const bufferA={},bufferB={};
const knobs={vocalGainInput:{value:'1'},beatGainInput:{value:'.45'},bpmInput:{value:'125'}};
const context={window:{arcBeatElement:null},takes:[a,b],latestVocalBlob:voice,latestVocalLabel:'Owner vocal',instrumentalFile:beatA,instrumentalBuffer:bufferA,__houseEditRevision:0,
 WeakMap,Blob,console,$:id=>knobs[id],decodeBlobAudio:async()=>({duration:2}),audioBufferToWav:()=>new Blob(['RIFF + PCM']),fetch:async()=>({blob:async()=>new Blob(['raw'])})};
vm.runInNewContext(script,context);
const api=context.window.ARC_OWNER_STUDIO;
const controls=()=>vm.runInNewContext('__houseMixControls()',context);
const rows=api.sources();
assert.equal(rows.map(x=>x.kind).join(','),'take,take,build');
assert.notEqual(rows[0].id,rows[1].id);
assert.equal(api.resolve(rows[1].id,rows[1].identity).url,'blob:B');
context.takes.splice(1,1);
assert.throws(()=>api.resolve(rows[1].id,rows[1].identity),/Selected recording changed/);
context.window.__arcLastMix={blob:new Blob(['mix']),name:'Mix.wav',vocal:voice,beat:beatA,beatPCM:bufferA,beatElement:null,controls:controls(),revision:0};
const mix=api.sources().find(x=>x.kind==='mix');
assert(mix&&!mix.stale,'Newly rendered mix should be current');
knobs.beatGainInput.value='.65';
assert(api.sources().find(x=>x.kind==='mix').stale,'Mix must be stale after gain change');
assert.throws(()=>api.resolve(mix.id,mix.identity),/Selected recording changed/);
knobs.beatGainInput.value='.45';
context.instrumentalFile=beatB;
assert.equal(beatA.name,beatB.name);assert.equal(beatA.size,beatB.size);
assert(api.sources().find(x=>x.kind==='mix').stale,'Identically named/size beat must NOT alias');
context.instrumentalFile=beatA;context.instrumentalBuffer=bufferB;
assert(api.sources().find(x=>x.kind==='mix').stale,'Changed PCM source must be stale');
context.instrumentalBuffer=bufferA;context.latestVocalBlob=new Blob(['new build']);
assert(api.sources().find(x=>x.kind==='mix').stale,'Changed vocal build must be stale');
context.latestVocalBlob=voice;context.__houseEditRevision=1;
assert(api.sources().find(x=>x.kind==='mix').stale,'Edit revision must be stale');
api.forSoul({name:'owner-recording.webm',blob:new Blob(['webm'])}).then(x=>{
 assert.equal(x.name,'owner-recording_ARC_TRANSFER.wav');assert(x.blob.size>0);
 console.log(JSON.stringify({result:'PASS',cases:15,deletedTakeRejected:true,staleMixRejected:true,actualBeatIdentity:true,changedPCMRejected:true,editRevision:true,formatConversion:true}));
}).catch(e=>{console.error(e);process.exitCode=1});

/* Execute exact ARC update guard embedded in index.html; no mirrored implementation. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const a=html.indexOf('/* Owner update guard is part of the existing ARC closure;');
const b=html.indexOf('window.ARC_OWNER_STUDIO=Object.freeze({',a);
assert(a>0&&b>a,'ARC owner-state guard missing');
const src=html.slice(a,b);
const ids=new WeakMap();let id=0;
const ctx={window:{__arcLastMix:null},recording:false,recorder:null,takes:[],latestVocalBlob:null,
 instrumentalFile:null,instrumentalBuffer:null,__houseEditRevision:0,__houseMixSeq:0,__houseCapturePending:false,__houseRecordingFinalizing:false,__houseMixPending:0,__houseBuildPending:0,__houseUpdateFrozen:false,
 __houseAcknowledgedSignature:null,__houseArmedSignature:null,
 __houseId:(x,p)=>{if(!x)return null;if(!ids.has(x))ids.set(x,p+'-'+(++id));return ids.get(x)},
 __houseMixControls:()=>String(ctx.__houseEditRevision),Object,Boolean,Array};
vm.runInNewContext(src,ctx);const state=ctx.window.ARC_UPDATE_STATE;let pass=0;
const ok=(v,name)=>{assert(v,name);pass++};
ok(state.canUpdate().ok,'clean session may update');
ctx.takes.push({url:'blob:owner'});ok(!state.canUpdate().ok,'unsaved take blocked');
ok(state.certify().ok,'explicit owner attestation received');
ok(state.canUpdate().ok,'unchanged attested take may proceed');
ok(state.arm(),'arm stable snapshot');
ok(state.stillArmed(),'second phase checks unchanged signature');
ctx.takes.push({url:'blob:new'});ok(!state.stillArmed(),'new take after arm invalidates commit');
state.disarm();ok(!state.canUpdate().ok,'new take invalidates owner acknowledgment');
ctx.recording=true;ok(!state.certify().ok,'cannot acknowledge active recording');
ctx.recording=false;ctx.__houseCapturePending=true;ok(!state.canUpdate().ok,'pending microphone permission blocks update');
ctx.__houseCapturePending=false;ctx.__houseRecordingFinalizing=true;ok(!state.canUpdate().ok,'recording finalization blocks');
ctx.__houseRecordingFinalizing=false;ctx.__houseMixPending=1;ok(!state.canUpdate().ok,'pending mix blocks');
ctx.__houseMixPending=0;ctx.__houseBuildPending=1;ok(!state.canUpdate().ok,'pending vocal build blocks');
ctx.__houseBuildPending=0;ctx.takes=[];ctx.latestVocalBlob=new Blob(['voice']);ok(!state.canUpdate().ok,'unsaved vocal build blocks');
ctx.latestVocalBlob=null;ok(state.canUpdate().ok,'empty session recovers safe state');
console.log(JSON.stringify({result:'PASS',cases:pass,source:'exact committed inline ARC guard'}));

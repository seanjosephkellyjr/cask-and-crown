(()=>{var f="openchamber.sdk",A=1;var Rt=`
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [data-oc-scrolling] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [data-oc-scrolling] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [data-oc-scrolling]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [data-oc-scrolling] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function Mo(e){let t=e.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let o=new WeakMap;e.addEventListener("scroll",(s)=>{let i=s.target===e?t:s.target;if(!(i instanceof Element))return;if(!i.hasAttribute("data-oc-scrolling"))i.setAttribute("data-oc-scrolling","");let a=o.get(i);if(a!==void 0)clearTimeout(a);o.set(i,setTimeout(()=>{o.delete(i),i.removeAttribute("data-oc-scrolling")},1e3))},{capture:!0,passive:!0})}var rr=`(${Mo.toString()})(document);`;var ht=128,Ot=65536;var ce=1024;var Ke=128;var We=65536;class u extends Error{code;constructor(e,t){super(t),this.name="HostRequestError",this.code=e}}var G=(e,t=1024)=>{if(!e.trim()||e.length>t)throw new u("HOST_REJECTED",`Identity must contain 1 to ${t} characters.`)};var Co=8e3,Uo=192e3,Lo=12e4;var sr=(e)=>{let t=[],o=0,s=0;return{push:(i)=>{t.push(i),s+=i.length;while(s-o>e&&t.length>1){let a=t.shift();s-=a?.length??0,o=0}},pull:(i)=>{let a=0;while(a<i.length&&t.length>0){let l=t[0],d=Math.min(i.length-a,l.length-o);if(i.set(l.subarray(o,o+d),a),a+=d,o+=d,o>=l.length)t.shift(),s-=l.length,o=0}i.fill(0,a)},clear:()=>{t.length=0,o=0,s=0},get size(){return s-o}}},No=({isEnabled:e,envelope:t,nextId:o,send:s,postClose:i})=>{let a=null;return{open:async()=>{if(a)throw new u("HOST_REJECTED","The microphone is already open in this frame.");if(!e())throw new u("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let m=globalThis.AudioContext;if(!(m instanceof Function))throw new u("UNSUPPORTED","This frame has no Web Audio.");let g=new m;if(g.sampleRate<Co||g.sampleRate>Uo)throw g.close().catch(()=>{return}),new u("UNSUPPORTED",`Audio at ${g.sampleRate} Hz is not supported.`);let y=g.state==="suspended"?g.resume().catch(()=>{return}):void 0,q=sr(Math.round(g.sampleRate/4)),Z=g.createScriptProcessor(1024,1,1);Z.onaudioprocess=(H)=>q.pull(H.outputBuffer.getChannelData(0));let ie=g.createMediaStreamDestination();Z.connect(ie);let ae=new Set,J={queue:q,endedListeners:ae,release:()=>{Z.onaudioprocess=null,Z.disconnect(),q.clear();for(let H of ie.stream.getTracks())H.stop();g.close().catch(()=>{return})}};a=J;try{let H=await s({...t,type:"microphone-open",id:o(),payload:{sampleRate:g.sampleRate}},Lo);if(!H||!("opened"in H)||H.opened!==!0)throw new u("HOST_REJECTED","Host did not open the microphone.");if(await y,a!==J)throw new u("DISCONNECTED","The microphone closed while it was opening.")}catch(H){if(a===J)a=null;throw J.release(),i(),H}return{stream:ie.stream,close:()=>{if(a!==J)return;a=null,J.release(),i()},onEnded:(H)=>(ae.add(H),()=>{ae.delete(H)})}},handleMessage:(m)=>{if(m.type==="microphone-audio"){a?.queue.push(m.payload.samples);return}let g=a;if(!g)return;a=null,g.release();for(let y of g.endedListeners)try{y(m.payload.reason)}catch(q){console.error(q)}},release:()=>{if(!a)return;i(),a.release(),a=null}}};var Do=/^[a-z][a-z0-9-]{0,39}$/;var wo=(e)=>Object(e)===e&&!Array.isArray(e),gt=(e,t)=>Object.keys(e).every((o)=>t.includes(o)),Po=(e)=>String(e)===e&&e.length>=1&&e.length<=60,Go=(e)=>String(e)===e&&e.length>=1&&e.length<=80,$o=(e)=>{if(!Array.isArray(e)||e.length>4)return!1;let t=new Set;for(let o of e){if(!wo(o)||!Do.test(o.id)||!Po(o.label))return!1;if(o.disabled!==void 0&&o.disabled!==!0&&o.disabled!==!1)return!1;if(t.has(o.id))return!1;if(t.add(o.id),o.kind==="button"){if(!gt(o,["kind","id","label","disabled"]))return!1;continue}if(o.kind!=="select"||!gt(o,["kind","id","label","value","options","disabled"]))return!1;if(!Go(o.value)||!Array.isArray(o.options)||o.options.length<1||o.options.length>16)return!1;let s=new Set;for(let i of o.options){if(!wo(i)||!gt(i,["value","label"])||!Go(i.value)||!Po(i.label)||s.has(i.value))return!1;s.add(i.value)}if(!s.has(o.value))return!1}return!0};var Ho=["{id}","{segment}","{segments+}"];var zs=new Set(Ho);var Xo=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var ei=new Set(Xo);var je=2e7,ze=256;var bt=(e)=>"bytes"in e?e.bytes.byteLength:e.content.length,Vo=(e,t)=>{if(e.path!==t.path||e.readOnly!==t.readOnly)return!1;if(e.encoding==="text"||t.encoding==="text")return e.encoding==="text"&&t.encoding==="text"&&e.content===t.content;if(e.bytes.byteLength!==t.bytes.byteLength)return!1;for(let o=0;o<e.bytes.byteLength;o+=1)if(e.bytes[o]!==t.bytes[o])return!1;return!0};var Fo=128,Ko=256,Wo=864e5,Bo=(e,t)=>String(e)===e&&e.length>0&&e.length<=t,It=(e)=>e!==null&&e!==void 0&&Object(e)===e&&Bo(e.providerID,Fo)&&Bo(e.modelID,Ko),fr=(e)=>Boolean(e&&"model"in e&&(e.model===null||It(e.model))),jo=(e,t,o,s)=>({pickModel:async(i={})=>{if(!s())return o("UNSUPPORTED","This OpenChamber cannot show its model picker to extensions.");let a=i.current;if(a!==void 0&&!It(a))return o("HOST_REJECTED","current needs a providerID and a modelID.");let l=await e({channel:f,v:A,type:"pick-model",id:t(),payload:a?{current:{providerID:a.providerID,modelID:a.modelID}}:{}},Wo);if(!fr(l))return o("HOST_REJECTED","Host did not return a model choice.");return l.model}});var zo=/^[A-Za-z0-9_-]{1,80}$/;var qo=["left","right","top","bottom"];var Jo=(e,t=0,o={remaining:16e3})=>{if(--o.remaining<0||t>=32)return!1;if(e===null)return!0;let s=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let i of s)if(!Jo(i,t+1,o))return!1;return!0},kt=(e)=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every((t)=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<e.length)&&e.every(kt);if(Object(e)===e){let t=Object.getPrototypeOf(e);return(t===null||t===Object.prototype)&&Object.values(e).every(kt)}return String(e)===e||Number.isFinite(e)},xt=(e)=>{try{if(String(e.id)!==e.id||!zo.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!qo.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!Jo(e.data)||!kt(e.data))return!1;return JSON.stringify(e.data).length<=16e3}catch{return!1}};var Yo=/^[0-9a-f]{7,64}$/i,Qo=(e)=>Yo.test(e),vt=255,Zo=(e,t,o)=>({openSurface:(s,i)=>e({channel:f,v:A,type:"open-surface",id:t(),payload:i===void 0?{surfaceId:s}:{surfaceId:s,options:i}}),openCommit:(s)=>Qo(s)?e({channel:f,v:A,type:"open-commit",id:t(),payload:{sha:s}}):o("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:s})=>{let i=s.trim();if(!i||i.length>vt)return o(`Base must contain 1 to ${vt} characters.`);return e({channel:f,v:A,type:"open-walkthrough",id:t(),payload:{base:i}})}});var Mt=2e3;var tn=["file","directory","other","missing"],Ct=(e)=>Boolean(e&&"sessionId"in e),Ut=(e)=>Boolean(e&&"sent"in e&&!("sessionId"in e));var qe=500,Je=32e3,on=16e3,nn=128,rn=200,Ye=2e3,sn=16e3,an=80,cn=200,dn=16e3;var ln=2e3;var Lt=2e4,Qe=1024,Ze=2e6;var et=64e3,tt=8e3,Nt=4e3;var wt=96e4;var un=999,pn=1e4,Ne=500,ot=1024,Pt=512,nt=2048,we=32,Gt=12e4,En=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],_n=["stopped","starting","ready","failed"],Ar=new Set(En),Tn=(e)=>Ar.has(e),Sn=(e)=>e&&Tn(e)?e:"HOST_REJECTED",he=(e)=>{if(e===void 0)return!1;if(e===null||e===!0||e===!1)return!0;if(String(e)===e)return!0;if(Number(e)===e)return Number.isFinite(e);if(Array.isArray(e))return e.every(he);if(Object(e)===e)return Object.values(e).every(he);return!1},fn=(e)=>he(e)&&JSON.stringify(e).length<=dn,en=(e)=>e?.trim().slice(0,cn)??"",ue=(e)=>{let t=e.id.trim().slice(0,nn),o=e.title.trim().slice(0,rn),s=e.url.trim().slice(0,Ye),i=e.text?.trim().slice(0,sn),a=e.author?.trim().slice(0,an),l=e.kind==="pull"?"pull":"issue",d={providerId:e.providerId.trim(),id:t,title:o||t,url:s,kind:l};if(i)d.text=i;if(a)d.author=a;if(l==="pull"){let O=en(e.branches?.head),m=en(e.branches?.base);if(O&&m)d.branches={head:O,base:m}}if(fn(e.data))d.data=e.data;return d},Dt=(e)=>{let t=ue(e);if(e.projectId)t.projectId=e.projectId;if(e.navigation)t.navigation=e.navigation;if(e.worktree)t.worktree=e.worktree;return t},$t=(e)=>{let t={text:e.text.trim().slice(0,on)};if(e.send)t.send=!0;return t},Ht=(e)=>{if(e===null||!Number.isFinite(e))return null;return Math.min(un,Math.max(0,Math.round(e)))},Xt=(e)=>{if(!Number.isFinite(e))return 0;return Math.min(pn,Math.max(0,Math.ceil(e)))};var Oe=(e)=>e.length>0&&e.length<=Qe&&!e.includes("\x00")&&!e.includes("\\");var Pe=(e)=>{if(!e.startsWith("/")||e.includes("\x00")||e.includes("\\")||e.includes("://"))return!1;if(e.length>ln)return!1;return!e.split("/").some((o)=>o==="."||o==="..")},mr=new Set(_n),Vt=(e)=>Boolean(e&&"status"in e&&mr.has(String(e.status))&&!("body"in e)),Bt=(e)=>Boolean(e&&"content"in e&&String(e.content)===e.content),Ft=(e)=>Boolean(e&&"written"in e&&e.written===!0),Kt=(e)=>Boolean(e&&"entries"in e&&Array.isArray(e.entries)),Rr=new Set(tn),Wt=(e)=>Boolean(e&&"kind"in e&&"size"in e&&Rr.has(String(e.kind))&&Number.isFinite(e.size)),jt=(e)=>Boolean(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),hr=new Set(["workspace","shells","knowledge","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),Or=(e)=>Object(e)===e?e:null,yt=(e)=>String(e)===e&&e.length>0,gr=(e)=>{if(!yt(e.id))return null;if(e.ok===!0){let t={channel:f,v:A,type:"result",id:e.id,ok:!0};if(Object(e.payload)===e.payload)t.payload=e.payload;return t}if(e.ok===!1&&yt(e.error))return{channel:f,v:A,type:"result",id:e.id,ok:!1,error:e.error,code:Sn(yt(e.code)?e.code:void 0)};return null},zt=(e)=>{let t=Or(e);if(!t||t.channel!==f||t.v!==A)return null;if(t.type==="result")return gr(t);if(!hr.has(String(t.type))||Object(t.payload)!==t.payload)return null;return t};var An=(e,t,o,s)=>{let i={channel:f,v:A},a=(d)=>d!==void 0&&(!d.trim()||d.length>1024),l=()=>o("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(d)=>{if(a(d.sessionId))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(d.sessionId!==void 0&&!s())return l();return e({...i,type:"session-link",id:t(),payload:{...ue(d),sessionId:d.sessionId}})},sessionUnlink:({url:d,sessionId:O})=>{if(a(O))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!s())return l();let m=d.trim().slice(0,Ye);if(!m)return o("BAD_PATH","A link URL is required.");return e({...i,type:"session-unlink",id:t(),payload:{url:m,sessionId:O}})}}};var qt=67108864,mn=3e5,rt=(e)=>Boolean(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),Rn=(e)=>Boolean(e&&"status"in e&&"bytes"in e&&Number.isInteger(e.status)&&e.bytes instanceof Uint8Array),hn=(e,t,o,s,i)=>{async function a(l){if(!Pe(l.path))return s();let d=l.responseType==="bytes",O=l.bytes!==void 0||d;if(O&&!i())return o("UNSUPPORTED","This OpenChamber cannot move bytes between a panel and its service.");if(l.bytes!==void 0){if(!(l.bytes instanceof Uint8Array)||l.body!==void 0||l.method==="GET")return o("HOST_REJECTED","Send bytes as a Uint8Array, without a body, on a method other than GET.");if(l.bytes.byteLength>qt)return o("FILE_TOO_LARGE",`Bytes are over ${qt}.`)}let m={channel:f,v:A,type:"service-request",id:t(),payload:l},g=await(O?e(m,mn):e(m));if(d){if(Rn(g))return g}else if(rt(g))return g;return o("HOST_REJECTED","Host service request result was empty.")}return a};var On=(e)=>{if(!e||Object(e)!==e)return!1;let t=e;if(t.kind==="image"){let o=String(t.mime),s=String(t.dataUrl),i=t.background===null?null:String(t.background);return o===t.mime&&o.length>0&&s===t.dataUrl&&s.startsWith("data:")&&(i===null||i===t.background)}if(t.kind==="symbol"){let o=String(t.symbol),s=t.color===null?null:String(t.color);return o===t.symbol&&o.length>0&&(s===null||s===t.color)}return!1};var gn=(e,t,o,s)=>{let i={channel:f,v:A},a=async(l)=>{if(l.kind!=="projects")o(l.projectId);let d=await e({...i,type:"workspace-read",id:t(),payload:l});if(!d||!("kind"in d)||!("state"in d)||d.kind!==l.kind)return s("Host did not return workspace data.");return d};return{listProjects:async()=>{let l=await a({kind:"projects"});if(l.kind!=="projects")return s("Expected projects.");return l},getProjectIcon:async(l)=>{o(l);let d=await e({...i,type:"project-icon",id:t(),payload:{projectId:l}});if(!On(d))return s("Host did not return a project icon.");return d},listWorktrees:async(l)=>{let d=await a({kind:"worktrees",projectId:l});if(d.kind!=="worktrees")return s("Expected worktrees.");return d},listSessions:async(l)=>{let d=await a({kind:"sessions",projectId:l});if(d.kind!=="sessions")return s("Expected sessions.");return d}}};var ge={channel:f,v:A},Jt=(e)=>Number.isSafeInteger(e)&&e>=0,bn=(e)=>Array.isArray(e.plans)&&Array.isArray(e.todos)&&Jt(e.plansTotal)&&Jt(e.todosTotal)&&(e.complete===!0||e.complete===!1)&&["ready","loading","error"].includes(e.state),In=({send:e,post:t,nextId:o,isDisposed:s,emit:i})=>{let a=new Map;return{calls:{listKnowledge:async(d,O)=>{G(d,ce);let{plansOffset:m,todosOffset:g}=O??{};if([m,g].some((q)=>q!==void 0&&!Jt(q)))throw new u("HOST_REJECTED","Knowledge offsets must be non-negative safe integers.");let y=await e({...ge,type:"knowledge-list",id:o(),payload:{projectId:d,plansOffset:m,todosOffset:g}});if(!y||!("kind"in y)||y.kind!=="knowledge"||y.projectId!==d||!bn(y))throw new u("HOST_REJECTED","Host did not return project knowledge.");return y},onKnowledge:async(d,O)=>{G(d,ce);let m=o(),g=()=>{if(!a.delete(m)||s())return;t({...ge,type:"knowledge-unsubscribe",id:o(),payload:{subscriptionId:m}})};a.set(m,(y)=>{if(y?.kind==="knowledge"&&y.projectId===d&&bn(y))O(y)});try{await e({...ge,type:"knowledge-subscribe",id:o(),payload:{subscriptionId:m,projectId:d}})}catch(y){throw g(),y}return g},readKnowledgePlan:async(d,O)=>{G(d,ce),G(O,ce);let m=await e({...ge,type:"knowledge-read-plan",id:o(),payload:{projectId:d,planId:O}});if(!m||!("id"in m)||m.id!==O||!("title"in m)||String(m.title)!==m.title||!("body"in m)||String(m.body)!==m.body)throw new u("HOST_REJECTED","Host did not return a project plan.");return{id:m.id,title:m.title,body:m.body}},openKnowledgePlan:async(d,O)=>{G(d,ce),G(O,ce),await e({...ge,type:"knowledge-open-plan",id:o(),payload:{projectId:d,planId:O}})}},push:({payload:d})=>{let O=a.get(d.subscriptionId);if(O)i([O],d.snapshot)},dispose:()=>{for(let d of a.keys())t({...ge,type:"knowledge-unsubscribe",id:o(),payload:{subscriptionId:d}});a.clear()}}};var pe=100,kn=20,xn=128,vn=1024;var br=(e)=>e==="any"||e==="me"||e==="created",Ir=(e)=>e==="all"||e==="none"||e==="urgent"||e==="high"||e==="medium"||e==="low",Qt=(e,t,o)=>{let s=e.trim();if(!s||s.length>t)throw new u("HOST_REJECTED",`${o} must contain 1 to ${t} characters.`);return s},Yt=(e,t,o)=>e===void 0?void 0:Qt(e,t,o),kr=(e)=>{let t={},o=Yt(e.query,Pt,"Query");if(o!==void 0)t.query=o;let s=Yt(e.cursor,nt,"Cursor");if(s!==void 0)t.cursor=s;let i=Yt(e.state,we,"State filter");if(i!==void 0)t.state=i;if(e.people!==void 0){if(!br(e.people))throw new u("HOST_REJECTED",`Unknown people filter: ${String(e.people)}`);t.people=e.people}if(e.priority!==void 0){if(!Ir(e.priority))throw new u("HOST_REJECTED",`Unknown priority filter: ${String(e.priority)}`);t.priority=e.priority}if(e.containerId===null)t.containerId=null;else if(e.containerId!==void 0)t.containerId=Qt(e.containerId,ot,"Container id");return t},xr=(e)=>e==="triage"||e==="backlog"||e==="todo"||e==="in-progress"||e==="done"||e==="canceled",vr=(e)=>e==="none"||e==="urgent"||e==="high"||e==="medium"||e==="low",yr=(e)=>e==="project"||e==="board"||e==="sprint",X=(e,t)=>String(e)===e&&e.length>=1&&e.length<=t,Ge=(e,t)=>String(e)===e&&e.length<=t,te=(e,t)=>e===null||e===void 0||Ge(e,t),Mr=(e)=>X(e,2048)&&/^https?:\/\//i.test(e)&&URL.canParse(e),yn=(e)=>Object(e)===e&&!Array.isArray(e)&&te(e.name,256)&&te(e.avatarUrl,2048),Cr=(e)=>Object(e)===e&&!Array.isArray(e)&&(e.id===null||X(e.id,1024))&&Ge(e.name,256)&&(e.category===null||xr(e.category)),Ur=(e)=>Object(e)===e&&!Array.isArray(e)&&X(e.id,1024)&&X(e.name,256)&&te(e.color,32),Lr=(e)=>Object(e)===e&&!Array.isArray(e)&&X(e.id,1024)&&X(e.label,xn)&&Ge(e.value,vn),Nr=(e)=>Object(e)===e&&!Array.isArray(e)&&Number.isInteger(e.total)&&e.total>=0&&Number.isInteger(e.done)&&e.done>=0&&(e.more===!0||e.more===!1),wr=(e)=>Object(e)===e&&!Array.isArray(e)&&X(e.id,1024)&&te(e.key,64)&&X(e.name,256),Pr=(e)=>Object(e)===e&&!Array.isArray(e)&&X(e.id,1024)&&te(e.key,64)&&X(e.name,256)&&(e.kind===void 0||yr(e.kind))&&(e.parent===void 0||e.parent===null||wr(e.parent)),st=(e)=>Object(e)===e&&!Array.isArray(e)&&X(e.provider,256)&&X(e.id,1024)&&X(e.identifier,128)&&Ge(e.title,4096)&&Mr(e.url)&&(e.state===null||Cr(e.state))&&(e.priority===void 0||e.priority===null||vr(e.priority))&&(e.labels===void 0||Array.isArray(e.labels)&&e.labels.length<=pe&&e.labels.every(Ur))&&(e.fields===void 0||Array.isArray(e.fields)&&e.fields.length<=kn&&e.fields.every(Lr))&&(e.assignee===void 0||e.assignee===null||yn(e.assignee))&&(e.container===void 0||e.container===null||Pr(e.container))&&(e.progress===void 0||e.progress===null||Nr(e.progress))&&te(e.updatedAt,64)&&(e.parent===void 0||e.parent===null||st(e.parent)),Gr=(e)=>Object(e)===e&&!Array.isArray(e)&&X(e.id,1024)&&Ge(e.body,65536)&&te(e.createdAt,64)&&(e.author===null||yn(e.author)),Dr=(e)=>st(e)&&te(e.description,262144)&&(e.comments===void 0||Array.isArray(e.comments)&&e.comments.length<=pe&&e.comments.every(Gr))&&(e.children===void 0||Array.isArray(e.children)&&e.children.length<=pe&&e.children.every(st))&&(e.childrenMore===void 0||e.childrenMore===!0||e.childrenMore===!1),$r=(e)=>{if(Object(e)!==e||Array.isArray(e))return!1;if(e.connected===!1)return!0;return e.connected===!0&&Array.isArray(e.items)&&e.items.length<=pe&&e.items.every(st)&&te(e.cursor,nt)&&(e.hasMore===!0||e.hasMore===!1)},Hr=(e)=>{if(Object(e)!==e||Array.isArray(e))return!1;if(e.connected===!1)return!0;return e.connected===!0&&(e.item===null||Dr(e.item))},Xr=(e)=>Object(e)===e&&!Array.isArray(e)&&X(e.name,256)&&Array.isArray(e.stateFilters)&&e.stateFilters.length<=we&&e.stateFilters.every((t)=>X(t,we))&&(e.people===!0||e.people===!1)&&(e.priority===!0||e.priority===!1),Mn=(e,t)=>{if(!e||!("op"in e)||!("result"in e)||t!==void 0&&e.op!==t)return!1;if(e.op==="list")return $r(e.result);if(e.op==="get")return Hr(e.result);if(e.op==="filters")return Xr(e.result);return!1},Zt=({envelope:e,nextId:t,send:o})=>{let s=async(i)=>{let a=await o({...e,type:"tracker",id:t(),payload:i});if(!Mn(a,i.op))throw new u("HOST_REJECTED","Host did not return tracker data.");return a};return{list:async(i={})=>{let a=await s({op:"list",options:kr(i)});if(a.op!=="list")throw new u("HOST_REJECTED","Host did not return tracker items.");return a.result},get:async(i)=>{let a=await s({op:"get",id:Qt(i,ot,"Item id")});if(a.op!=="get")throw new u("HOST_REJECTED","Host did not return the tracker item.");return a.result},filters:async()=>{let i=await s({op:"filters"});if(i.op!=="filters")throw new u("HOST_REJECTED","Host did not return tracker filters.");return i.result}}};var Cn=(e)=>"key"in e&&"metaKey"in e&&"ctrlKey"in e,Vr=(e)=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s",Un=()=>Promise.reject(new u("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),it=()=>Promise.reject(new u("BAD_PATH",`File path must be 1 to ${Qe} characters without NUL or backslash.`)),at=(e)=>{if(e===void 0)return;if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new u("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0},S=(e)=>(e.value+=1,`oc-${e.value}`),eo=(e={})=>{let t=e.target??("window"in globalThis?window:null);if(!t)throw new u("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let o=e.acceptSource??((n)=>n===t.parent),s=e.requestTimeoutMs??Lt,i=e.trackerTimeoutMs??Gt,a=new Set,l=new Set,d=new Set,O=new Set,m=new Set,g=new Set,y=new Set,q=new Set,Z=new Set,ie=new Set,ae=new Set,J=new Set,H=[],ve=null,ye=null,He=new Set,Xe=new Set,Me=null,Ce=null,Tt=!1,Ae=new Map,me=new Map,Re=new Map,Q=!1,T={value:0},_=null,ee=null,Ue=!1,Le=!1,Ao=null,mo=(n)=>{if(!n)return null;return{sessionId:n.id,phase:n.busy?"started":"completed"}},B=(n)=>{t.parent.postMessage(n,"*")},Ro=()=>{if(Q||t.parent===t||J.size===0||_?.features?.lateGenerateResults!==!0)return;B({channel:f,v:A,type:"generate-late-listen"})},k=(n,r)=>{for(let p of n)try{p(r)}catch(E){console.error(E)}},ho=(n)=>{if(!(n instanceof MessageEvent))return;if(!o(n.source))return;let r=zt(n.data);if(!r)return;if(r.type==="workspace"){let E=me.get(r.payload.subscriptionId);if(E)k([E],r.payload.snapshot);return}if(r.type==="shells"){let E=Re.get(r.payload.subscriptionId);if(E)k([E],r.payload.snapshot);return}if(r.type==="knowledge")return mt.push(r);if(r.type==="microphone-audio"||r.type==="microphone-ended"){ft.handleMessage(r);return}if(r.type==="ready"){if(_=r.payload,ee=mo(r.payload.session),k(a,r.payload),k(l,r.payload.directory),k(d,r.payload.session),ee)k(O,ee);if(k(m,r.payload.connection),k(g,r.payload.settings),k(y,r.payload.item),r.payload.block)k(q,r.payload.block);Ro();return}if(r.type==="service-event"){k(Z,r.payload);return}if(r.type==="generate-late"){if(J.size===0)H.push(r.payload);else k(J,r.payload);return}if(r.type==="directory"){if(_)_={..._,directory:r.payload.directory};k(l,r.payload.directory);return}if(r.type==="session"){if(_)_={..._,session:r.payload.session};if(!r.payload.session)ee=null;else if(ee?.sessionId!==r.payload.session.id)ee=mo(r.payload.session);k(d,r.payload.session);return}if(r.type==="session-lifecycle"){ee=r.payload,k(O,r.payload);return}if(r.type==="connection"){if(_)_={..._,connection:r.payload.connection};k(m,r.payload.connection);return}if(r.type==="settings"){if(_)_={..._,settings:r.payload.settings};k(g,r.payload.settings);return}if(r.type==="item"){if(_)_={..._,item:r.payload.item};k(y,r.payload.item);let E=n.ports[0];E?.postMessage(null),E?.close();return}if(r.type==="status-control-event"){k(ie,r.payload);return}if(r.type==="popover-closed"){k(ae,r.payload);return}if(r.type==="action"){let E=(I)=>{if(!Q)B({channel:f,v:A,type:"action-result",id:r.id,payload:I})},x=ye;if(!x){E({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>x(r.payload)).then(()=>E({ok:!0}),(I)=>{let w=(I instanceof Error?I.message:String(I)).trim();E({ok:!1,error:(w||"Action failed.").slice(0,Ne)})});return}if(r.type==="file-open"){let E=r.payload;if(Ce&&Vo(Ce,E))return;Ce=E,k(He,r.payload);return}if(r.type==="file-saved"){k(Xe,r.payload.version);return}if(r.type==="file-snapshot"){let E=(w)=>{if(!Q)B({channel:f,v:A,type:"file-snapshot-result",id:r.id,payload:w})},x=(w)=>E({error:(w.trim()||"Could not read the edited file.").slice(0,Ne)}),I=Me;if(!I){x("This extension does not edit files.");return}Promise.resolve().then(()=>I(r.payload.purpose)).then((w)=>{if(bt(w)>je){x(`The file is over ${je} ${"bytes"in w?"bytes":"characters"}.`);return}if(w.version.length>ze){x(`The snapshot version is over ${ze} characters.`);return}E({snapshot:"bytes"in w?{bytes:w.bytes,version:w.version}:{content:w.content,version:w.version}})},(w)=>x(w instanceof Error?w.message:String(w)));return}if(r.type==="resolve"){let E=(I)=>{B({channel:f,v:A,type:"resolve-result",id:r.id,payload:I})},x=ve;if(!x){E({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>x(r.payload)).then((I)=>E({item:I?ue(I):null}),(I)=>{let w=(I instanceof Error?I.message:String(I)).trim();E({error:(w||"Command failed.").slice(0,Ne)})});return}let p=Ae.get(r.id);if(!p)return;if(clearTimeout(p.timer),Ae.delete(r.id),r.ok){p.resolve(r.payload);return}p.reject(new u(r.code,r.error))},P=(n,r=s)=>{if(Q||t.parent===t)return Promise.reject(new u("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((p,E)=>{let x=setTimeout(()=>{Ae.delete(n.id),E(new u("HOST_TIMEOUT","Host did not answer in time."))},r);Ae.set(n.id,{resolve:p,reject:E,timer:x}),B(n)})},N=(n)=>P(n).then(()=>{return}),M={channel:f,v:A},St=(n)=>{if(!Q&&t.parent!==t)B(n)},Oo=()=>St({...M,type:"file-save"}),ft=No({isEnabled:()=>_?.features?.microphone===!0,envelope:M,nextId:()=>S(T),send:P,postClose:()=>{if(!Q&&t.parent!==t)B({...M,type:"microphone-close",id:S(T)})}}),go=(n)=>{if(!Cn(n)||!Vr(n))return;n.preventDefault(),Oo()},bo=(n)=>{if(!Cn(n)||n.key!=="Escape"||_?.surface!=="popover"||!_.popover)return;n.preventDefault(),vo(_.popover.id,"escape").catch(()=>{return})},Ve=()=>{let n=_?.surface==="popover"?_.popover:void 0;if(!n)return;let r=Ue||Le;if(Ao===r)return;Ao=r,yo(n.id,r).catch(()=>{return})},Be=()=>{if(_?.surface!=="popover"||Ue)return;Ue=!0,Ve()},Io=(n)=>{if(_?.surface!=="popover"||n.relatedTarget!==null||!Ue)return;Ue=!1,Ve()},ko=()=>{if(_?.surface!=="popover"||Le)return;Le=!0,Ve()},xo=()=>{if(_?.surface!=="popover"||!Le)return;Le=!1,Ve()},At=async(n,r)=>{if(n.kind!=="projects")G(n.projectId);let p=S(T);me.set(p,r);try{await N({...M,type:"workspace-subscribe",id:S(T),payload:{subscriptionId:p,query:n}})}catch(E){if(me.delete(p),!Q)B({...M,type:"workspace-unsubscribe",id:S(T),payload:{subscriptionId:p}});throw E}return()=>{if(!me.delete(p)||Q)return;B({...M,type:"workspace-unsubscribe",id:S(T),payload:{subscriptionId:p}})}},nr=async(n,r)=>{if(n.kind==="session")G(n.sessionId);if(n.kind==="project")G(n.projectId);let p=S(T);Re.set(p,r);try{await N({...M,type:"shells-subscribe",id:S(T),payload:{subscriptionId:p,scope:n}})}catch(E){if(Re.delete(p),!Q)B({...M,type:"shells-unsubscribe",id:S(T),payload:{subscriptionId:p}});throw E}return()=>{if(!Re.delete(p)||Q)return;B({...M,type:"shells-unsubscribe",id:S(T),payload:{subscriptionId:p}})}},Fe=async(n)=>{if("key"in n&&(n.key.length===0||n.key.length>ht))throw new u("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(n.op==="set"&&!he(n.value))throw new u("HOST_REJECTED","Storage values must be JSON.");if(n.op==="set"&&new TextEncoder().encode(JSON.stringify(n.value)).length>Ot)throw new u("HOST_REJECTED","Storage value exceeds 64 KiB.");if(n.scope==="device"&&_?.features?.deviceStorage!==!0)throw new u("UNSUPPORTED","This host does not support device storage.");let r=await P({...M,type:"storage",id:S(T),payload:n});if(!r||!("storage"in r)||r.op!==n.op)throw new u("HOST_REJECTED","Host did not return storage data.");return r},vo=(n,r)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===n)?Promise.reject(new u("UNSUPPORTED","This host does not support popovers.")):N({...M,type:"popover-close",id:S(T),payload:r?{id:n,reason:r}:{id:n}}),yo=(n,r)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===n)?Promise.reject(new u("UNSUPPORTED","This host does not support popovers.")):N({...M,type:"popover-anchor",id:S(T),payload:{id:n,active:r}}),mt=In({send:P,post:B,emit:k,nextId:()=>S(T),isDisposed:()=>Q});return t.addEventListener("message",ho),B({...M,type:"hello"}),t.addEventListener("keydown",bo,!0),t.addEventListener("pointerover",Be),t.addEventListener("pointermove",Be),t.addEventListener("pointerout",Io),t.addEventListener("focus",ko),t.addEventListener("blur",xo),{onAction:(n)=>(ye=n,()=>{if(ye===n)ye=null}),...gn(P,()=>S(T),G,(n)=>Promise.reject(new u("HOST_REJECTED",n))),onProjects:(n)=>At({kind:"projects"},(r)=>{if(r.kind==="projects")n(r)}),onWorktrees:(n,r)=>At({kind:"worktrees",projectId:n},(p)=>{if(p.kind==="worktrees")r(p)}),onSessions:(n,r)=>At({kind:"sessions",projectId:n},(p)=>{if(p.kind==="sessions")r(p)}),onRunningShells:(n,r)=>nr(n,r),...mt.calls,readShellOutput:async(n,r)=>{G(n,Ke);let p=r?.cursor;if(p!==void 0&&(!Number.isInteger(p)||p<0))throw new u("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let E=r?.tailBytes;if(E!==void 0&&(!Number.isInteger(E)||E<1||E>We))throw new u("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${We}.`);let I=await P({...M,type:"shell-output",id:S(T),payload:{shellId:n,cursor:p,tailBytes:E}});if(!I||typeof I.output!=="string"||!Number.isFinite(I.cursor))throw new u("HOST_REJECTED","Host did not return shell output.");return I},stopShell:async(n)=>{if(G(n,Ke),(await P({...M,type:"shell-stop",id:S(T),payload:{shellId:n}}))?.stopped!==!0)throw new u("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(n,r)=>{G(n),await N({...M,type:"open-session",id:S(T),payload:{sessionId:n,messageId:r?.messageId}})},storage:{get:async(n,r)=>{let p=at(r),E={op:"get",key:n};if(p)E.scope=p;let x=await Fe(E);return x.op==="get"&&x.found?x.value:void 0},set:async(n,r,p)=>{let E=at(p),x={op:"set",key:n,value:r};if(E)x.scope=E;await Fe(x)},delete:async(n,r)=>{let p=at(r),E={op:"delete",key:n};if(p)E.scope=p;await Fe(E)},keys:async(n)=>{let r=at(n),p={op:"keys"};if(r)p.scope=r;let E=await Fe(p);if(E.op!=="keys")throw new u("HOST_REJECTED","Expected storage keys.");return E.keys}},onReady:(n)=>{if(a.add(n),_)n(_);return()=>{a.delete(n)}},onDirectory:(n)=>{if(l.add(n),_)n(_.directory);return()=>{l.delete(n)}},onSession:(n)=>{if(d.add(n),_)n(_.session);return()=>{d.delete(n)}},onSessionLifecycle:(n)=>{if(O.add(n),ee)n(ee);return()=>{O.delete(n)}},onConnection:(n)=>{if(m.add(n),_)n(_.connection);return()=>{m.delete(n)}},onSettings:(n)=>{if(g.add(n),_)n(_.settings);return()=>{g.delete(n)}},onItem:(n)=>{if(y.add(n),_)n(_.item);return()=>{y.delete(n)}},onBlock:(n)=>{if(q.add(n),_?.block)n(_.block);return()=>{q.delete(n)}},onServiceEvent:(n)=>(Z.add(n),()=>{Z.delete(n)}),onStatusControl:(n)=>(ie.add(n),()=>{ie.delete(n)}),onPopoverClosed:(n)=>(ae.add(n),()=>{ae.delete(n)}),setStatusControls:(n)=>{if(_?.features?.statusControls!==!0)return Promise.reject(new u("UNSUPPORTED","This host does not support status controls."));if(!$o(n))return Promise.reject(new u("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return N({...M,type:"status-controls",id:S(T),payload:{controls:n}})},openPopover:(n)=>{if(_?.features?.popovers!==!0)return Promise.reject(new u("UNSUPPORTED","This host does not support popovers."));if(!xt(n))return Promise.reject(new u("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return N({...M,type:"popover-open",id:S(T),payload:n})},closePopover:vo,setPopoverAnchorActive:yo,onResolve:(n)=>(ve=n,()=>{if(ve===n)ve=null}),toast:(n)=>{let r=n.message.trim();if(!r||r.length>qe)return Promise.reject(new u("HOST_REJECTED",`Toast message must contain 1 to ${qe} characters.`));if(n.copy&&n.copy!==!0&&(!n.copy.text.length||n.copy.text.length>Je))return Promise.reject(new u("HOST_REJECTED",`Toast copy text must contain 1 to ${Je} characters.`));return N({channel:f,v:A,type:"toast",id:S(T),payload:{...n,message:r}})},openUrl:(n)=>N({channel:f,v:A,type:"open-url",id:S(T),payload:{url:n}}),...Zo(N,()=>S(T),(n)=>Promise.reject(new u("HOST_REJECTED",n))),answerBlock:(n)=>N({channel:f,v:A,type:"block-answer",id:S(T),payload:{text:n.trim().slice(0,Mt)}}),writeClipboard:(n)=>N({channel:f,v:A,type:"clipboard-write",id:S(T),payload:{text:n}}),compose:(n)=>N({channel:f,v:A,type:"compose",id:S(T),payload:n}),attach:(n)=>N({channel:f,v:A,type:"attach",id:S(T),payload:ue(n)}),startSession:async(n)=>{if(n.projectId!==void 0)G(n.projectId);let r=n.worktree;if(r&&r!==!0)if(r.kind==="existing")G(r.directory);else{if(r.name!==void 0)G(r.name,200);if(r.baseBranch!==void 0)G(r.baseBranch,200)}let p=await P({channel:f,v:A,type:"start-session",id:S(T),payload:Dt(n)},e.requestTimeoutMs??18e4);if(!Ct(p))throw new u("HOST_REJECTED","Host did not return a session.");return p},prompt:(n)=>P({channel:f,v:A,type:"prompt",id:S(T),payload:$t(n)}).then((r)=>{if(!Ut(r))throw new u("HOST_REJECTED","Host did not return a prompt result.");return r}),...An(N,()=>S(T),(n,r)=>Promise.reject(new u(n,r)),()=>_?.features?.sessionLinks===!0),...jo(P,()=>S(T),(n,r)=>Promise.reject(new u(n,r)),()=>_?.features?.modelPicker===!0),close:()=>N({channel:f,v:A,type:"close",id:S(T)}),oauthStart:()=>N({channel:f,v:A,type:"oauth-start",id:S(T)}),oauthDisconnect:()=>N({channel:f,v:A,type:"oauth-disconnect",id:S(T)}),request:(n)=>(Pe(n.path)?P({channel:f,v:A,type:"request",id:S(T),payload:n}):Un()).then((r)=>{if(!rt(r))throw new u("HOST_REJECTED","Host request result was empty.");return r}),serviceRequest:hn(P,()=>S(T),(n,r)=>Promise.reject(new u(n,r)),Un,()=>_?.features?.serviceBytes===!0),serviceStatus:()=>P({channel:f,v:A,type:"service-status",id:S(T)}).then((n)=>{if(!Vt(n))throw new u("HOST_REJECTED","Host did not return service status.");return n}),tracker:Zt({envelope:M,nextId:()=>S(T),send:(n)=>P(n,i)}),readFile:(n)=>(Oe(n)?P({channel:f,v:A,type:"file-read",id:S(T),payload:{path:n}}):it()).then((r)=>{if(!Bt(r))throw new u("HOST_REJECTED","Host did not return file content.");return r}),writeFile:(n,r)=>{if(!Oe(n))return it();if(r.length>Ze)return Promise.reject(new u("FILE_TOO_LARGE",`Content is over ${Ze} characters.`));return P({channel:f,v:A,type:"file-write",id:S(T),payload:{path:n,content:r}}).then((p)=>{if(!Ft(p))throw new u("HOST_REJECTED","Host did not confirm the write.");return p})},listDir:(n)=>(Oe(n)?P({channel:f,v:A,type:"file-list",id:S(T),payload:{path:n}}):it()).then((r)=>{if(!Kt(r))throw new u("HOST_REJECTED","Host did not return directory entries.");return r}),stat:(n)=>(Oe(n)?P({channel:f,v:A,type:"file-stat",id:S(T),payload:{path:n}}):it()).then((r)=>{if(!Wt(r))throw new u("HOST_REJECTED","Host did not return file status.");return r}),generate:(n)=>{let r=n.prompt.trim(),p=n.system?.trim();if(r.length===0||r.length>et)return Promise.reject(new u("HOST_REJECTED",`Prompt must be 1 to ${et} characters.`));if(p!==void 0&&(p.length===0||p.length>tt))return Promise.reject(new u("HOST_REJECTED",`System prompt must be 1 to ${tt} characters.`));let E=n.maxOutputTokens===void 0?void 0:Math.min(Nt,Math.max(1,Math.floor(n.maxOutputTokens)));if(E!==void 0&&!Number.isFinite(E))return Promise.reject(new u("HOST_REJECTED","maxOutputTokens must be a number."));let x={prompt:r};if(p!==void 0)x.system=p;if(E!==void 0)x.maxOutputTokens=E;return P({channel:f,v:A,type:"generate",id:S(T),payload:x},e.requestTimeoutMs??wt).then((I)=>{if(!jt(I))throw new u("HOST_REJECTED","Host did not return generated text.");return I})},onLateGenerateResult:(n)=>{J.add(n);for(let r of H.splice(0))k([n],r);return Ro(),()=>{J.delete(n)}},openMicrophone:ft.open,setBadge:(n)=>N({channel:f,v:A,type:"badge",id:S(T),payload:{count:Ht(n)}}),setHeight:(n)=>N({channel:f,v:A,type:"resize",id:S(T),payload:{height:Xt(n)}}),onFileOpen:(n)=>{if(He.add(n),!Tt)Tt=!0,t.addEventListener("keydown",go,!0);if(Ce)n(Ce);return()=>{He.delete(n)}},onFileSnapshot:(n)=>(Me=n,()=>{if(Me===n)Me=null}),onFileSaved:(n)=>(Xe.add(n),()=>{Xe.delete(n)}),reportFileChange:(n)=>St({...M,type:"file-change",payload:{dirty:n.dirty,edited:n.edited}}),requestFileSave:Oo,reportFileUnsupported:()=>St({...M,type:"file-unsupported"}),dispose:()=>{for(let n of me.keys())B({...M,type:"workspace-unsubscribe",id:S(T),payload:{subscriptionId:n}});me.clear();for(let n of Re.keys())B({...M,type:"shells-unsubscribe",id:S(T),payload:{subscriptionId:n}});if(Re.clear(),mt.dispose(),ft.release(),Q=!0,ve=null,ye=null,Me=null,He.clear(),Xe.clear(),Tt)t.removeEventListener("keydown",go,!0);t.removeEventListener("message",ho),t.removeEventListener("keydown",bo,!0),t.removeEventListener("pointerover",Be),t.removeEventListener("pointermove",Be),t.removeEventListener("pointerout",Io),t.removeEventListener("focus",ko),t.removeEventListener("blur",xo);for(let n of Ae.values())clearTimeout(n.timer),n.reject(new u("HOST_UNAVAILABLE","Host client was disposed."));Ae.clear(),a.clear(),l.clear(),d.clear(),O.clear(),m.clear(),g.clear(),y.clear(),q.clear(),Z.clear(),ie.clear(),ae.clear(),J.clear(),H.length=0}}};var Ln=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var Zi=new Set(Ln);var Nn=["none","agent","user"];var na=new Set(Nn);var Br=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],Fr=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],wn=(e,t)=>{t.style.colorScheme=e.mode;for(let[o,s]of Br)t.style.setProperty(o,e.tokens[s]);for(let[o,s,i]of Fr){let a=e.tokens[i]??"";t.style.setProperty(o,a),t.style.setProperty(s,a)}t.style.setProperty("font-family",e.tokens.font),t.style.setProperty("font-size",e.tokens.fontSize??"0.875rem"),t.style.setProperty("line-height","1.45"),t.style.setProperty("color",e.tokens.foreground)},to=(e,t)=>{if(wn(e.theme,t),t.dataset)t.dataset.ocSurface=e.surface,t.dataset.ocTheme=e.theme.mode};var Kr={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},v=(e,t)=>`var(--${e}, var(--oc-${Kr[e]}, ${t}))`,ne=v("surface-background","transparent"),dt=v("surface-elevated","transparent"),be=v("surface-elevated-foreground","inherit"),Y=v("surface-foreground","inherit"),U=v("surface-muted-foreground","gray"),Wr=v("surface-muted","transparent"),Ee=v("interactive-border","currentColor"),W=v("interactive-hover","transparent"),_e=v("interactive-active","transparent"),oo=v("interactive-selection","transparent"),no=v("interactive-selection-foreground","inherit"),oe=v("primary","currentColor"),ro=v("primary-text","inherit"),so=v("error-text","inherit"),jr=v("font-sans","inherit"),io=v("font-mono","monospace"),$n=v("radius","9px"),ao=`calc(${$n} - 2px)`,Pn=`calc(${$n} - 4px)`,L=(e,t,o="transparent")=>`color-mix(in srgb, ${e} ${t}%, ${o})`,Gn=`background-image: linear-gradient(${W}, ${W});`,co=(e,t="0.5px")=>`box-shadow: inset 0 0 0 ${t} ${e}, var(--oc-sdk-field-lift);`,lo="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",Dn="box-shadow: var(--oc-sdk-lit);",uo=`inset 0 0.5px 0 0 ${L(Y,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,zr=`
:root {
  --oc-sdk-edge: ${L(Y,16)};
  --oc-sdk-field-bg: ${dt};
  --oc-sdk-raised-bg: ${ne};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${L(Y,14)};
  --oc-sdk-field-bg: ${L(ne,50,dt)};
  --oc-sdk-raised-bg: ${dt};
  --oc-sdk-field-lift: ${uo};
  --oc-sdk-raised-lift: ${uo};
  --oc-sdk-lit: ${uo};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,ct=(e)=>{let t=v(`status-${e}`,"currentColor");return`
.oc-sdk[data-tone="${e}"], .oc-sdk [data-tone="${e}"] { --oc-sdk-tone: ${t}; --oc-sdk-tone-text: ${v(`${e}-text`,"inherit")}; }`},c=(e)=>`calc(${e}rem / 14)`,qr=`
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: ${c(8)}; height: ${c(32)}; padding: 0 ${c(12)}; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: ${c(6)}; height: ${c(28)}; padding: 0 ${c(10)}; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: ${c(4)}; height: ${c(24)}; padding: 0 ${c(8)}; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: ${c(14)}; height: ${c(14)}; }

.oc-sdk-field { display: flex; flex-direction: column; gap: ${c(4)}; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: ${c(32)}; padding: 0 ${c(10)}; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: ${c(8)} ${c(10)}; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: ${c(34)}; padding-right: ${c(34)}; }
.oc-sdk-search-icon { position: absolute; left: ${c(11)}; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: ${c(6)}; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: ${c(24)}; height: ${c(24)}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: ${c(4)}; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: ${c(6)}; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: ${c(28)}; padding: 0 ${c(10)}; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: ${c(2)}; min-width: ${c(160)}; max-width: calc(100vw - ${c(16)}); max-height: min(${c(320)}, calc(100vh - ${c(16)})); overflow: auto; padding: ${c(4)}; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: ${c(2)} ${c(2)} ${c(4)}; }
.oc-sdk-popup-search .oc-sdk-input { height: ${c(28)}; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: ${c(8)}; width: 100%; padding: ${c(6)} ${c(8)}; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: ${c(14)}; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: ${c(8)}; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: ${c(8)}; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: ${c(14)}; height: ${c(14)}; margin-top: ${c(3)}; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: ${c(36)}; height: ${c(20)}; --oc-sdk-thumb-travel: ${c(16)}; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: ${c(2)}; left: ${c(2)}; width: ${c(16)}; height: ${c(16)}; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: ${c(2)}; padding: ${c(2)}; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: ${c(6)}; height: ${c(28)}; padding: 0 ${c(10)}; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: ${c(1)} ${c(6)}; font-size: ${c(11)}; font-weight: 500; line-height: ${c(16)}; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: ${c(8)}; width: 100%; padding: ${c(6)} ${c(8)}; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: ${c(64)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: ${c(16)} ${c(8)}; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${c(4)}; padding: ${c(40)} ${c(16)}; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: ${c(12)}; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: ${c(8)}; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: ${c(16)}; height: ${c(16)}; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: ${c(12)}; height: ${c(12)}; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: ${c(12)}; padding: ${c(8)} ${c(12)}; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: ${c(2)}; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: ${c(8)}; width: 100%; margin: ${c(8)} 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: ${c(4)} 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: ${c(4)}; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: ${c(6)}; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }
.oc-sdk-progress-value { display: inline-flex; align-items: center; gap: ${c(2)}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { font-weight: 600; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: ${c(8)} 0; }

/* Under a finger the controls reach the app's touch sizes: rows and options 44px like its sheets, every other
   control at least 36px. Inputs keep 16px text, below which iOS zooms the page on focus. */
@media (pointer: coarse) {
  .oc-sdk-btn, .oc-sdk-input { height: ${c(40)}; }
  .oc-sdk-btn[data-size="sm"], .oc-sdk-btn[data-size="xs"], .oc-sdk-trigger, .oc-sdk-tab, .oc-sdk-popup-search .oc-sdk-input { height: ${c(36)}; }
  .oc-sdk-input, .oc-sdk-popup-search .oc-sdk-input { font-size: max(16px, 0.875rem); }
  .oc-sdk-search-clear { width: ${c(36)}; height: ${c(36)}; right: 0; }
  .oc-sdk-row, .oc-sdk-option { min-height: ${c(44)}; }
  .oc-sdk-check { min-height: ${c(36)}; padding: ${c(8)} 0; }
}
`,Hn=`${zr}
.oc-sdk { color: ${Y}; font-family: ${jr}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${Gn} }
.oc-sdk-mono { font-family: ${io}; }
.oc-sdk-muted { color: ${U}; }
${ct("success")}${ct("warning")}${ct("error")}${ct("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${oe}; --oc-sdk-tone-text: ${ro}; }

.oc-sdk-btn { border-radius: ${ao}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${Pn}; }
.oc-sdk-btn[data-variant="default"] { color: ${ro}; background: ${L(oe,10,ne)}; border-color: ${L(oe,12)}; ${Dn} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${L(oe,16,ne)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${L(oe,22,ne)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Wr}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${_e}, ${_e}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${be}; ${lo} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${_e}, ${_e}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${W}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${_e}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${v("status-error","red")}; color: ${so}; background: ${L("var(--oc-sdk-tone)",7,ne)}; border-color: ${L("var(--oc-sdk-tone)",12)}; ${Dn} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${L("var(--oc-sdk-tone)",9,ne)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${L("var(--oc-sdk-tone)",11,ne)}; box-shadow: none; }

.oc-sdk-field-note { color: ${U}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${so}; }
.oc-sdk-input { border-radius: ${ao}; background: var(--oc-sdk-field-bg); color: ${be}; ${co("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${U}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${co(L(Y,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${co(v("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${io}; }

.oc-sdk-search-icon { color: ${U}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${oe}; }
.oc-sdk-search-clear { border-radius: ${Pn}; color: ${U}; }
.oc-sdk-search-clear:hover { background: ${W}; color: ${Y}; }

.oc-sdk-trigger { border-radius: ${ao}; background: var(--oc-sdk-raised-bg); color: ${be}; ${lo} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${_e}, ${_e}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${U}; }
.oc-sdk-trigger-chevron { color: ${U}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${be}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${dt}; background-clip: padding-box; color: ${be}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${W}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${oo}; color: ${no}; }
.oc-sdk-option-check { color: ${Y}; }
.oc-sdk-option[data-destructive="true"] { color: ${so}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${L(v("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${U}; }
.oc-sdk-popup-empty { color: ${U}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${Ee}; border-radius: 4px; color: ${Y}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${L(Y,60,Ee)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${Ee}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${ne}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${oe}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${Gn} }
.oc-sdk-check-desc { color: ${U}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${L(Y,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${U}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${Y}; }
.oc-sdk-tab[aria-selected="true"] { color: ${no}; background: ${oo}; border-color: ${Ee}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${be}; background: var(--oc-sdk-raised-bg); ${lo} }
.oc-sdk-tab-count { color: ${U}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${L(Y,6)}; color: ${U}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${L("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${W}; }
.oc-sdk-row[aria-selected="true"] { background: ${oo}; color: ${no}; }
.oc-sdk-row-lead { font-family: ${io}; color: ${U}; }
.oc-sdk-row-sub { color: ${U}; }
.oc-sdk-row-meta { color: ${U}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${U}; }

.oc-sdk-empty-body { color: ${U}; }

.oc-sdk-spinner { color: ${U}; }
.oc-sdk-spinner-ring { border-color: ${Ee}; border-top-color: ${oe}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${L("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${U}; }

.oc-sdk-separator { color: ${U}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${L(Ee,40)}; }

.oc-sdk-progress-label { color: ${U}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${L(Y,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${oe}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${v("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${v("success-text","inherit")}; }

.oc-sdk-text a { color: ${ro}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${L(Ee,60)}; }
`,F=`
${Rt}
${qr}
${Hn}`;var es=[[" vigintillion",1e63],[" novemdecillion",1e60],[" octodecillion",1e57],[" septendecillion",1e54],[" sexdecillion",1e51],[" quindecillion",1e48],[" quattuordecillion",1e45],[" tredecillion",1e42],[" duodecillion",1e39],[" undecillion",1e36],[" decillion",1e33],[" nonillion",1e30],[" octillion",1e27],[" septillion",1e24],[" sextillion",1e21],[" quintillion",1e18],[" quadrillion",1e15],["T",1e12],["B",1e9],["M",1e6],["K",1e3]];function Xn(e,t){if(!Number.isFinite(e))return"—";let o=e<0?"-":"",s=Math.abs(e);if(s<1e3){let i=t?Math.round(s*10)/10:Math.floor(s);return`${o}${i}`}if(s>1e66)return`${o}${s.toExponential(2)}`;for(let[i,a]of es)if(s>=a){let l=s/a,d=l<10?2:l<100?1:0;return`${o}${l.toFixed(d)}${i}`}return`${o}${s}`}function R(e){if(!Number.isFinite(e))return"—";let t=e<0?"-":"",o=Math.abs(e);if(o<1e3)return`${t}${Math.floor(o)}`;return Xn(e,!1)}function Eo(e){return Xn(e,!0)}function de(e){return`${Math.round(e*100)}%`}function V(e){if(!Number.isFinite(e))return"—";let t=Math.max(0,Math.floor(e));if(t<60)return`${t}s`;if(t<3600){let i=Math.floor(t/60),a=t%60;return a>0?`${i}m ${a}s`:`${i}m`}if(t<86400){let i=Math.floor(t/3600),a=Math.floor(t%3600/60);return a>0?`${i}h ${a}m`:`${i}h`}let o=Math.floor(t/86400),s=Math.floor(t%86400/3600);return s>0?`${o}d ${s}h`:`${o}d`}var Fn=eo(),Kn=document.querySelector("#app");if(!Kn)throw Error("Cask & Crown panel root is missing.");var Vn=Kn,Bn=!1,K=null,Te="facilities",_t=!1,$e=null,Se=null,ke=!1,Wn=null;function h(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function C(e){return`×${Number(e.toFixed(2))}`}function So(e){return e&&typeof e==="object"&&!Array.isArray(e)?e:null}function jn(e){let t=So(e);return Boolean(t&&typeof t.gold==="number"&&typeof t.incomePerSec==="number"&&Array.isArray(t.facilities)&&Array.isArray(t.staff)&&Array.isArray(t.menu)&&Array.isArray(t.fame)&&Array.isArray(t.perks)&&typeof t.rank==="object"&&typeof t.keg==="object"&&typeof t.daily==="object"&&typeof t.prestige==="object")}function ts(e){if(typeof e!=="string")return e;try{return JSON.parse(e)}catch{return null}}function zn(e,t){let o=So(e);if(o)for(let s of["message","error"]){let i=o[s];if(typeof i==="string"&&i.length>0)return i}return t}function os(e){let t=typeof e?.code==="string"?e.code:"";if(t==="NO_SERVICE")return"Cask & Crown needs its local tavern service allowed. Open Settings → Extensions, allow the service, then reopen this panel.";if(t==="NOT_GRANTED")return"The tavern service permission was declined. Allow it in Settings → Extensions, then reopen this panel.";if(t==="HOST_UNAVAILABLE"||t==="HOST_TIMEOUT")return"The tavern ledger is waking up — retrying…";return t?`The tavern ledger could not be reached (${t}). Check Settings → Extensions and try again.`:"The tavern ledger could not be reached. Check Settings → Extensions and try again."}async function qn(e,t,o){try{let s=await Fn.serviceRequest({method:e,path:t,body:o===void 0?void 0:JSON.stringify(o)});return{status:s.status,data:ts(s.body)}}catch(s){return{status:0,data:{error:os(s)}}}}function b(e){let t=document.getElementById(e);if(!t)throw Error(`Cask & Crown element ${e} is missing.`);return t}function le(e,t,o){let s=b("flash");if(s.textContent=e,s.classList.remove("hidden"),s.classList.toggle("error",t),ke=!1,Se!==null)window.clearTimeout(Se);if(o&&o>0)Se=window.setTimeout(()=>Jn(),o);else if(Se=null,t)ke=!0}function Jn(){let e=b("flash");if(e.classList.add("hidden"),e.textContent="",e.classList.remove("error"),Se!==null)window.clearTimeout(Se);Se=null}var ns=`
<div class="titlebar pixel-frame">
  <img class="logo" src="./assets/logo.png" alt="Cask &amp; Crown crest">
  <div class="titlebar-copy">
    <h1>Cask &amp; Crown</h1>
    <div class="titlebar-sub">The Cask &amp; Crown Tavern</div>
  </div>
  <div class="titlebar-chip" id="rank-chip">Humble Alekeeper</div>
</div>
<div class="hud">
  <div class="hud-cell pixel-card">
    <span class="hud-label">Crowns</span>
    <span class="hud-value gold" id="gold-value">—</span>
    <span class="hud-sub" id="gold-sub">Tavern purse</span>
  </div>
  <div class="hud-cell pixel-card">
    <span class="hud-label">Pouring</span>
    <span class="hud-value rate" id="rate-value">—</span>
    <span class="hud-sub" id="rate-sub">per second</span>
  </div>
  <div class="hud-cell pixel-card career">
    <span class="hud-label">Rank</span>
    <span class="hud-value" id="rank-value">—</span>
    <span class="hud-sub" id="rank-sub">Career ledger</span>
    <div class="progress-track"><div class="progress-fill" id="rank-fill"></div></div>
  </div>
</div>
<div class="buffs" id="buffs"></div>
<div class="scene-shell pixel-frame">
  <div class="scene-stage" id="scene-stage">
    <img class="scene-bg" src="./assets/scene.png" alt="Pixel-art view of The Cask &amp; Crown fantasy tavern at dusk">
    <div class="scene-glow"></div>
    <div class="sp sp-wisp-a"></div>
    <div class="sp sp-wisp-b"></div>
    <div class="sp sp-patron-a"></div>
    <div class="sp sp-patron-b"></div>
    <div class="sp sp-patron-c"></div>
    <div class="sp sp-bartender"></div>
    <div class="sp sp-steam"></div>
    <div class="sp sp-crown"></div>
    <div class="sp sp-spark"></div>
    <div class="sp sp-seated-a"></div>
    <div class="sp sp-seated-b"></div>
    <div class="scene-caption"><strong>The Cask &amp; Crown</strong><span id="scene-status">Evening trade</span></div>
  </div>
</div>
<div class="quick">
  <div class="tap-card pixel-card">
    <div class="tap-top">
      <img class="pixel-icon" src="./assets/icons/tap.png" alt="Tankard">
      <div class="tap-copy">
        <div class="tap-title">Tap a fresh cask</div>
        <div class="tap-sub">Each pour pays 15 seconds of tavern trade.</div>
      </div>
    </div>
    <button class="tap-btn" id="tap-btn" data-action="tap">
      <span id="tap-label">Tap a round</span>
      <span class="tap-reward" id="tap-reward"></span>
    </button>
    <div class="keg-row">
      <span>Kegs</span><span class="pips" id="charge-pips"></span>
      <span class="buzz-wrap"><span class="buzz-label">Buzz</span><span class="pips" id="buzz-pips"></span></span>
      <span id="keg-timer"></span>
    </div>
    <div class="golden-note hidden" id="golden-note"></div>
  </div>
  <div class="card-strip">
    <div id="daily-slot"></div>
    <div id="event-slot"></div>
    <div id="welcome-slot"></div>
  </div>
  <div class="flash hidden" id="flash"></div>
</div>
<div class="tabbar" id="tabbar">
  <button class="tab-btn active" data-action="tab" data-tab="facilities">Rooms</button>
  <button class="tab-btn" data-action="tab" data-tab="staff">Staff</button>
  <button class="tab-btn" data-action="tab" data-tab="menu">Menu</button>
  <button class="tab-btn" data-action="tab" data-tab="fame">Fame</button>
  <button class="tab-btn" data-action="tab" data-tab="perks">Perks</button>
  <button class="tab-btn" data-action="tab" data-tab="ascend">Crown</button>
</div>
<div class="tab-head hidden" id="tab-head"></div>
<div class="cards" id="tab-panel"><div class="loading">Opening the tavern ledger…</div></div>
<details class="ledger">
  <summary>Tavern ledger</summary>
  <div class="ledger-body" id="ledger-body"></div>
</details>
<div class="footer-note"><span>Idle trade continues while you work.</span><span>Cask &amp; Crown 1.2.0</span></div>
<div id="modal" class="hidden"></div>
`;function rs(e){let t=b("daily-slot"),o='<img class="pixel-icon" src="./assets/icons/daily.png" alt="First pour">';if(e.daily.claimable){t.innerHTML=`
      <div class="daily-card pixel-card">
        <img class="pixel-icon" src="./assets/icons/daily.png" alt="First pour">
        <div class="daily-copy">
          <div class="daily-title">First Pour of the Day</div>
          <div class="daily-sub">Streak ${e.daily.nextStreak} · pours ${V(e.daily.rewardSec)} of trade · +${R(e.daily.rewardPreview)} crowns</div>
        </div>
        <button class="daily-btn" data-action="daily">Claim pour</button>
      </div>`;return}let s=e.daily.claimedToday?"Claimed today":"Come back tomorrow",i=e.daily.claimedToday?" · return tomorrow for the next pour":"";t.innerHTML=`
    <div class="daily-card pixel-card">
      <img class="pixel-icon" src="./assets/icons/daily.png" alt="First pour">
      <div class="daily-copy">
        <div class="daily-title">First Pour claimed</div>
        <div class="daily-sub">Streak ${e.daily.streak}${i}</div>
      </div>
      <button class="daily-btn" disabled>${h(s)}</button>
    </div>`}function ss(e){let t=b("event-slot"),o=e.event;if(!o){t.innerHTML="";return}let s=o.choices.map((i)=>{let a=[];if(i.cost>0)a.push(`Spend ${R(i.cost)} crowns`);if(i.reward>0)a.push(`Gain +${R(i.reward)} crowns`);if(i.loss>0)a.push(`Risk −${R(i.loss)} crowns`);if(i.buffMult!==null&&i.buffSec>0)a.push(`Boost ${C(i.buffMult)} for ${V(i.buffSec)}`);let l=i.canAfford?"Choose":"Not enough crowns";return`
      <div class="event-choice">
        <div class="event-choice-head">
          <span class="event-choice-label">${h(i.label)}</span>
          <button class="event-choice-btn" data-action="event" data-event-id="${h(o.id)}" data-choice-id="${h(i.id)}" ${i.canAfford?"":"disabled"}>${h(l)}</button>
        </div>
        <div class="event-choice-hint">${h(i.hint)}</div>
        <div class="event-choice-cost">${h(a.join(" · "))}</div>
      </div>`}).join("");t.innerHTML=`
    <div class="event-card pixel-card">
      <div class="event-head">
        <img class="pixel-icon" src="./assets/icons/event.png" alt="Traveller">
        <div class="event-title">${h(o.title)}</div>
        <span class="event-timer">${V(o.remainingSec)}</span>
      </div>
      <div class="event-flavor">${h(o.flavor)}</div>
      <div class="event-choices">${s}</div>
    </div>`}function Yn(e){let t=b("welcome-slot"),o=e.lastWelcome;if(!o||Wn===o.at){t.innerHTML="";return}let s=o.capped?`<div class="welcome-capped">Welcome capped at ${V(e.offlineCapSec)} — Patron Memory extends the wait.</div>`:"";t.innerHTML=`
    <div class="welcome-card pixel-card">
      <img class="pixel-icon" src="./assets/icons/rank.png" alt="Welcome back">
      <div class="welcome-copy">
        <strong>Welcome back, keeper.</strong> Patrons poured ${V(o.secondsAway)} while you were away: +${R(o.earned)} crowns.${s}
      </div>
      <button class="dismiss-btn" data-action="dismiss-welcome">Hide</button>
    </div>`}function is(e){let t=b("scene-stage"),o=document.createElement("div");o.className="coin-pop",o.style.left=`${58+Math.random()*18}%`,o.style.bottom=`${6+Math.random()*8}%`,t.appendChild(o);let s=document.createElement("div");s.className="reward-pop",s.textContent=`+${R(e)}`,s.style.left=`${52+Math.random()*16}%`,s.style.bottom=`${20+Math.random()*8}%`,t.appendChild(s),window.setTimeout(()=>o.remove(),800),window.setTimeout(()=>s.remove(),950)}function as(e){let t=b("buffs"),o=[];if(e.keg.goldenHourActive)o.push(`<span class="buff-chip golden">Golden Hour ${C(e.incomeBreakdown.goldenHourMult)} · ${V(e.keg.goldenHourRemainingSec)} left</span>`);if(e.activeBuff)o.push(`<span class="buff-chip">${h(e.activeBuff.label)} ${C(e.activeBuff.mult)} · ${V(e.activeBuff.remainingSec)} left</span>`);t.innerHTML=o.join("")}function cs(e){let t=b("tap-btn");t.disabled=e.keg.charges<=0,b("tap-label").textContent=e.keg.charges>0?"Tap a round":"No casks ready",b("tap-reward").textContent=e.keg.charges>0?`+${R(e.keg.tapReward)} crowns`:"";let o=Array.from({length:e.keg.maxCharges},(a,l)=>`<span class="pip${l<e.keg.charges?" on":""}"></span>`).join("");b("charge-pips").innerHTML=o;let s=Array.from({length:e.keg.buzzThreshold},(a,l)=>`<span class="pip${l<e.keg.buzz?" buzz-on":""}"></span>`).join("");b("buzz-pips").innerHTML=s,b("keg-timer").textContent=e.keg.charges>=e.keg.maxCharges?"Cellar full":`Next cask ${V(e.keg.nextChargeSec)}`;let i=b("golden-note");if(e.keg.goldenHourActive)i.textContent=`Golden Hour ${C(e.incomeBreakdown.goldenHourMult)} · ${V(e.keg.goldenHourRemainingSec)} left`,i.classList.remove("hidden");else i.classList.add("hidden"),i.textContent=""}function ds(e){b("rank-chip").textContent=e.rank.title,b("gold-value").textContent=R(e.gold),b("gold-sub").textContent=e.keg.goldenHourActive?`Golden Hour ${C(e.incomeBreakdown.goldenHourMult)} active`:"Tavern purse",b("rate-value").textContent=`+${Eo(e.incomePerSec)}/s`,b("rate-sub").textContent=e.activeBuff?`${e.activeBuff.label} ${C(e.activeBuff.mult)}`:"per second";let t=b("rank-value");t.textContent=e.rank.title,t.title=e.rank.final?"Greatest Tavernkeeper in All Existence — the saga is complete.":`Next rank: ${e.rank.nextTitle??"—"} at ${R(e.rank.nextThreshold??0)} career crowns`,b("rank-sub").textContent=e.rank.final?`Career ${R(e.totalLifetimeGold)} · greatest`:`Career ${R(e.totalLifetimeGold)} → ${R(e.rank.nextThreshold??0)}`;let o=b("rank-fill");o.style.width=`${Math.round(Math.max(0,Math.min(1,e.rank.progress))*100)}%`,b("scene-stage").classList.toggle("scene-golden",e.keg.goldenHourActive);let i="Evening trade";if(e.keg.goldenHourActive)i=`Golden Hour · ${C(e.incomeBreakdown.goldenHourMult)} pours`;else if(e.event)i="A traveller waits at the door";else if(e.activeBuff)i=`${e.activeBuff.label} ${C(e.activeBuff.mult)}`;b("scene-status").textContent=i}function D(e,t){return`<div class="ledger-row"><span>${h(e)}</span><span>${h(t)}</span></div>`}function ls(e){let t=e.incomeBreakdown,o=[D("Crowns on hand",R(e.gold)),D("Pouring now",`+${Eo(e.incomePerSec)}/s`),D("Room output",R(t.facilityOutput)),D("Staff multiplier",C(t.staffMult)),D("Menu multiplier",C(t.menuMult)),D("Renown multiplier",C(t.fameMult)),D("Ballad multiplier",C(t.balladMult)),D("Golden Hour",t.goldenHourMult>1?C(t.goldenHourMult):"—"),D("Festival boost",t.buffMult>1?C(t.buffMult):"—"),D("Career crowns",R(e.totalLifetimeGold)),D("Run crowns",R(e.runLifetimeGold)),D("Crowns passed",`${e.ascensions}`),D("Ballads",`${e.ballads} banked · ${e.balladsTotalEarned} earned`),D("Offline welcome cap",V(e.offlineCapSec)),D("Daily streak",`${e.daily.streak}`),D("Lifetime activity",`${e.totals.taps} taps · ${e.totals.goldenHours} golden hours · ${e.totals.dailyClaims} daily pours · ${e.totals.eventsAnswered} travellers answered`)];if(e.lastWelcome)o.push(D("Last welcome",`${V(e.lastWelcome.secondsAway)} away · +${R(e.lastWelcome.earned)} crowns${e.lastWelcome.capped?" (capped)":""}`));b("ledger-body").innerHTML=o.join("")+`
    <div class="ledger-actions">
      <button class="ghost-btn danger" data-action="reset-open">Reset saga</button>
    </div>`}function xe(e,t){return`<img class="pixel-icon" src="./assets/icons/${h(e)}.png" alt="${h(t)}">`}function us(e){return e.facilities.map((t)=>{let o=!t.unlocked,s=t.level>0,i=o?'<span class="up-badge locked">Locked</span>':`<span class="up-badge${s?" owned":""}">${s?`Level ${t.level}`:"Not built"}</span>`,a=o?"Awaiting career renown":s?`Built at level ${t.level}`:"Ready to build",l=o?`Unlocks at ${R(t.unlockAt)} career crowns.`:`Each level adds ${R(t.outputPerLevel)} to room output.`,d=`<span class="up-cost">${R(t.unlockAt)} career crowns to unlock</span>`;if(!o&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${R(t.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="facility" data-id="${h(t.id)}" ${t.canBuy?"":"disabled"}>${t.level===0?"Build":"Upgrade"}</button>`;return`
      <div class="up-card pixel-card${o?" locked":""}">
        <div class="up-top">
          ${xe(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${h(t.name)} ${i}</div>
            <div class="up-level">${h(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${h(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${h(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function ps(e){return e.staff.map((t)=>{let o=!t.unlocked,s=t.level>0,i=o?'<span class="up-badge locked">Locked</span>':`<span class="up-badge${s?" owned":""}">${s?`${t.level} hired`:"None"}</span>`,a=o?"Awaiting career renown":s?`${t.level} on the payroll`:"Hiring open",l=o?`Unlocks at ${R(t.unlockAt)} career crowns.`:`Each hire adds ${de(t.effect)} to staff speed.`,d=`<span class="up-cost">${R(t.unlockAt)} career crowns to unlock</span>`;if(!o&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${R(t.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="staff" data-id="${h(t.id)}" ${t.canBuy?"":"disabled"}>${s?"Hire more":"Hire"}</button>`;return`
      <div class="up-card pixel-card${o?" locked":""}">
        <div class="up-top">
          ${xe(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${h(t.name)} ${i}</div>
            <div class="up-level">${h(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${h(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${h(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function Es(e){return e.menu.map((t)=>{let o=t.unlocked,s=e.totalLifetimeGold>=t.unlockAt,i=!o&&!s,a=o?'<span class="up-badge owned">On menu</span>':i?'<span class="up-badge locked">Locked</span>':'<span class="up-badge">Ready</span>',l=o?"Served to every patron":i?"Awaiting career renown":"Ready for the menu",d=o||s?`Adds ${C(t.mult)} to menu value.`:`Unlocks at ${R(t.unlockAt)} career crowns.`,O=`<span class="up-cost">${R(t.unlockAt)} career crowns to unlock</span>`;if(o)O=`<span class="up-cost">On the menu · ${C(t.mult)}</span>`;else if(s)O=`<span class="up-cost${t.canBuy?" ready":""}">${R(t.cost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="menu" data-id="${h(t.id)}" ${t.canBuy?"":"disabled"}>Add to menu</button>`;return`
      <div class="up-card pixel-card${i?" locked":""}${o?" maxed":""}">
        <div class="up-top">
          ${xe(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${h(t.name)} ${a}</div>
            <div class="up-level">${h(l)}</div>
          </div>
        </div>
        <p class="up-blurb">${h(t.blurb)}</p>
        <div class="up-effect${i?" locked-note":""}">${h(d)}</div>
        <div class="up-footer">${O}</div>
      </div>`}).join("")}function _s(e){return e.fame.map((t)=>{let o=!t.unlocked,s=t.level>0,i=o?'<span class="up-badge locked">Locked</span>':`<span class="up-badge${s?" owned":""}">${s?`Level ${t.level}`:"Unbuilt"}</span>`,a=o?"Awaiting career renown":s?`Renown at level ${t.level}`:"Ready to establish",l=o?`Unlocks at ${R(t.unlockAt)} career crowns.`:`Each level adds ${de(t.effect)} to renown.`,d=`<span class="up-cost">${R(t.unlockAt)} career crowns to unlock</span>`;if(!o&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${R(t.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="fame" data-id="${h(t.id)}" ${t.canBuy?"":"disabled"}>${t.level===0?"Establish":"Upgrade"}</button>`;return`
      <div class="up-card pixel-card${o?" locked":""}">
        <div class="up-top">
          ${xe(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${h(t.name)} ${i}</div>
            <div class="up-level">${h(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${h(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${h(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function Ts(e,t,o){switch(e){case"eternalTaproom":return`Each level adds ${de(t)} more to the ballad bonus.`;case"patronMemory":return`Offline welcome cap +${Math.round(t)}h per level (now ${V(o.offlineCapSec)}).`;case"overflowingCasks":return`+${Math.round(t)} keg charge per level (now ${o.keg.maxCharges} maximum).`;case"longGoldenHour":return`Golden Hour lasts +${Math.round(t)}s per level (now ${o.keg.goldenHourDurationSec}s).`;case"royalRenown":return`+${de(t)} ballads earned per level.`;case"legendaryCellar":return`Menu multiplier +${de(t)} per level.`;case"goldenLegacy":return`Golden Hour pays ${de(t)} more per level (now ${C(o.keg.goldenHourMult)}).`;default:return`Each level adds ${de(t)}.`}}function Ss(e){return e.perks.map((t)=>{let o=!t.unlocked,s=t.level>=t.maxLevel,i=o?'<span class="up-badge locked">Locked</span>':s?'<span class="up-badge maxed">Maxed</span>':`<span class="up-badge${t.level>0?" owned":""}">Level ${t.level}/${t.maxLevel}</span>`,a=o?"Pass the crown to open the Legend Ledger":s?"Mastered for all your future runs":`Level ${t.level} of ${t.maxLevel}`,l=o?"Unlocks after your first crown passing.":Ts(t.id,t.effect,e),d='<span class="up-cost">Pass the crown once to open</span>';if(!o&&!s&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${t.nextCost} ballads</span>
        <button class="buy-btn" data-action="perk" data-id="${h(t.id)}" ${t.canBuy?"":"disabled"}>Learn</button>`;else if(!o&&s)d='<span class="up-cost">Mastered</span>';return`
      <div class="up-card pixel-card${o?" locked":""}${s?" maxed":""}">
        <div class="up-top">
          ${xe(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${h(t.name)} ${i}</div>
            <div class="up-level">${h(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${h(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${h(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function se(e,t,o=!1){return`<div class="prestige-row${o?" ready":""}"><span>${h(e)}</span><span>${h(t)}</span></div>`}function fs(e){let t=e.prestige,o=t.canAscend,s=[se("Run crowns earned",R(e.runLifetimeGold)),se("Run stake needed",R(t.neededRunGold),e.runLifetimeGold>=t.neededRunGold),se("Ballads ready",`${t.balladsEarned}`,t.balladsEarned>=1),se("First ballad at",R(t.balladThreshold)),se("Career crowns",R(e.totalLifetimeGold)),se("Ballads banked",`${e.ballads}`),se("Renown bonus",C(t.renownMult)),se("Crowns passed",`${e.ascensions}`)];if(e.rank.final)s.push(se("Saga status","Greatest Tavernkeeper in All Existence",!0));let i=o?"Each new run must add at least 10% of your career crowns. Ballads add a passive bonus to every pour and unlock Legend Ledger perks.":`Earn ${R(t.neededRunGold)} run crowns${t.balladsEarned<1?` (the first ballad arrives at ${R(t.balladThreshold)} run crowns)`:""} before passing the crown.`;return`
    <div class="prestige-card pixel-card">
      <div class="prestige-head">
        ${xe("prestige","Crown")}
        <div class="prestige-title">Pass the Crown</div>
      </div>
      <p class="prestige-copy">When the crown passes, your rooms, staff, menu and fame begin anew. Career rank, banked ballads and Legend Ledger perks stay with you.</p>
      ${s.join("")}
      <button class="prestige-btn" data-action="ascend-open" ${o?"":"disabled"}>${o?`Pass the Crown · +${t.balladsEarned} ballads`:"Not ready to pass the crown"}</button>
      <div class="prestige-notes">${h(i)}</div>
    </div>`}function Qn(e){let t=b("tab-head"),o=b("tab-panel");t.classList.remove("hidden");let s=e.incomeBreakdown,i="",a="";if(Te==="facilities")i=`<span>Taproom &amp; halls</span><strong>${R(s.facilityOutput)} room output · ${R(e.incomePerSec)}/s</strong>`,a=us(e);else if(Te==="staff")i=`<span>Staff behind the bar</span><strong>Staff ${C(s.staffMult)}</strong>`,a=ps(e);else if(Te==="menu")i=`<span>Menu &amp; recipes</span><strong>Menu ${C(s.menuMult)}</strong>`,a=Es(e);else if(Te==="fame")i=`<span>Renown &amp; reputation</span><strong>Renown ${C(s.fameMult)}</strong>`,a=_s(e);else if(Te==="perks"){let l=e.ascensions>0||e.balladsTotalEarned>0;i=`<span>Legend Ledger · ${e.ballads} ballads</span><strong>${l?`Ballad ${C(s.balladMult)}`:"Pass the crown to open"}</strong>`,a=Ss(e)}else i=`<span>Passing the crown</span><strong>${e.ascensions} passed · ${e.ballads} ballads</strong>`,a=fs(e);t.innerHTML=i,o.innerHTML=a}function Zn(){document.querySelectorAll(".tab-btn").forEach((e)=>{e.classList.toggle("active",e.dataset.tab===Te)})}function er(){let e=K;if(!e)return;ds(e),as(e),cs(e),rs(e),ss(e),Yn(e),Zn(),Qn(e),ls(e)}function As(e){if(!jn(e))return!1;return K=e,er(),!0}async function fe(e,t,o){if(_t)return null;_t=!0;let s=await qn("POST",e,t);_t=!1;let i=So(s.data);if(i)As(i.snapshot);if(s.status===200&&i)return i;let a=zn(s.data,o);return le(a,!0,s.status===0?void 0:5e3),null}function tr(e){let t=b("modal");t.innerHTML=`<div class="modal-backdrop"><div class="modal-card">${e}</div></div>`,t.classList.remove("hidden")}function fo(){let e=b("modal");e.classList.add("hidden"),e.innerHTML=""}function ms(){let e=K;if(!e||!e.prestige.canAscend)return;let t=e.prestige;tr(`
    <div class="modal-title">Pass the Crown?</div>
    <p class="modal-body">The crown passes and earns <strong>${t.balladsEarned} ballads</strong>. Rooms, staff, menu and renown reset to the humble taproom. Career rank ${R(e.totalLifetimeGold)} crowns, ${e.ballads} banked ballads and Legend Ledger perks remain.</p>
    <div class="modal-actions">
      <button class="modal-btn cancel" data-action="modal-cancel">Not yet</button>
      <button class="modal-btn confirm" data-action="ascend-confirm">Pass the Crown</button>
    </div>`)}function Rs(){tr(`
    <div class="modal-title">Reset the whole saga?</div>
    <p class="modal-body">This clears every crown, career rank, ballad, perk, daily streak and room. The tavern returns to a brand-new saga. This cannot be undone.</p>
    <div class="modal-actions">
      <button class="modal-btn cancel" data-action="modal-cancel">Keep my tavern</button>
      <button class="modal-btn confirm danger" data-action="reset-confirm">Reset everything</button>
    </div>`)}async function hs(){let e=await fe("/tap",{},"No casks are ready for a pour.");if(!e)return;let t=typeof e.reward==="number"?e.reward:null;if(t!==null)is(t);if(e.triggeredGoldenHour===!0)le(`Golden Hour begins — every pour is doubled for ${V(K?.keg.goldenHourRemainingSec??0)}.`,!1,3500);else if(typeof e.goldenHourExtendedSec==="number"&&e.goldenHourExtendedSec>0)le(`Golden Hour extended by ${V(e.goldenHourExtendedSec)}.`,!1,3e3)}async function Os(){let e=await fe("/claim-daily",{},"Could not claim the first pour.");if(!e)return;let t=typeof e.reward==="number"?e.reward:0,o=typeof e.streak==="number"?e.streak:K?.daily.streak??0;le(`First pour claimed: +${R(t)} crowns${o>0?` · streak ${o}`:""}.`,!1,3500)}async function gs(e,t){let o=await fe("/event",{eventId:e,choiceId:t},"That traveller could not be served.");if(!o)return;let s=[];if(typeof o.goldDelta==="number"&&o.goldDelta!==0)s.push(`${o.goldDelta>0?"+":"−"}${R(Math.abs(o.goldDelta))} crowns`);if(typeof o.buffMult==="number"&&typeof o.buffSec==="number"&&o.buffSec>0)s.push(`${C(o.buffMult)} for ${V(o.buffSec)}`);le(s.length>0?`Hospitality answered — ${s.join(" · ")}.`:"Hospitality answered.",!1,3500)}async function bs(e,t){await fe("/buy",{kind:e,id:t},"That upgrade could not be bought.")}async function Is(e){await fe("/perk",{id:e},"That perk could not be learned.")}async function ks(){let e=await fe("/ascend",{},"The crown could not be passed.");if(fo(),!e)return;let t=typeof e.earned==="number"?e.earned:0,o=typeof e.ascensions==="number"?e.ascensions:K?.ascensions??0;le(`The crown passes! +${t} ballads · ${o} crown${o===1?"":"s"} passed.`,!1,4e3)}async function xs(){let e=await fe("/reset",{confirm:"reset"},"The saga could not be reset.");if(fo(),e)le("A fresh saga begins at The Cask & Crown.",!1,3500)}function vs(e){return e==="facilities"||e==="staff"||e==="menu"||e==="fame"||e==="perks"||e==="ascend"}function ys(e){return e==="facility"||e==="staff"||e==="menu"||e==="fame"}function Ms(e){let t=e.target?.closest("[data-action]");if(!t)return;let o=t.dataset.action;if(!o)return;if(o==="tab"){let s=t.dataset.tab;if(vs(s)){if(Te=s,Zn(),K)Qn(K)}return}if(o==="modal-cancel"){fo();return}if(o==="dismiss-welcome"){if(Wn=K?.lastWelcome?.at??null,K)Yn(K);return}if(_t)return;if(o==="tap")hs();else if(o==="daily")Os();else if(o==="event"){let s=t.dataset.eventId??"",i=t.dataset.choiceId??"";if(s&&i)gs(s,i)}else if(o==="buy"){let s=t.dataset.kind,i=t.dataset.id??"";if(ys(s)&&i)bs(s,i)}else if(o==="perk"){let s=t.dataset.id??"";if(s)Is(s)}else if(o==="ascend-open")ms();else if(o==="reset-open")Rs();else if(o==="ascend-confirm")ks();else if(o==="reset-confirm")xs()}async function _o(e){let t=await qn("GET","/state");if(t.status===200&&jn(t.data)){if(K=t.data,er(),ke)ke=!1,Jn();return}let o=zn(t.data,"The tavern ledger could not be read yet."),s=t.status===0||!K;if(le(o,!0,s?void 0:5e3),s)ke=!0;if(!e&&!K)b("tab-panel").innerHTML='<div class="loading">The tavern ledger is waking up…</div>'}function or(){if($e!==null)window.clearTimeout($e),$e=null}function Cs(){if(ke)return 5e3;return K?1e3:1500}function To(e){if(or(),document.hidden)return;let t=e??Cs();$e=window.setTimeout(()=>{$e=null,_o(!0).finally(()=>To())},t)}function Us(){Vn.innerHTML=ns,Vn.addEventListener("click",Ms),document.addEventListener("visibilitychange",()=>{if(document.hidden)or();else _o(!0).finally(()=>To())}),_o(!1).finally(()=>To())}Fn.onReady((e)=>{if(to(e,document.documentElement),Bn)return;Bn=!0,Us()});})();

(()=>{var A="openchamber.sdk",m=1;var ht=`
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
`;function Mo(e){let t=e.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let o=new WeakMap;e.addEventListener("scroll",(r)=>{let i=r.target===e?t:r.target;if(!(i instanceof Element))return;if(!i.hasAttribute("data-oc-scrolling"))i.setAttribute("data-oc-scrolling","");let a=o.get(i);if(a!==void 0)clearTimeout(a);o.set(i,setTimeout(()=>{o.delete(i),i.removeAttribute("data-oc-scrolling")},1e3))},{capture:!0,passive:!0})}var rr=`(${Mo.toString()})(document);`;var Rt=128,Ot=65536;var pe=1024;var Ke=128;var We=65536;class u extends Error{code;constructor(e,t){super(t),this.name="HostRequestError",this.code=e}}var D=(e,t=1024)=>{if(!e.trim()||e.length>t)throw new u("HOST_REJECTED",`Identity must contain 1 to ${t} characters.`)};var Co=8e3,Uo=192e3,wo=12e4;var sr=(e)=>{let t=[],o=0,r=0;return{push:(i)=>{t.push(i),r+=i.length;while(r-o>e&&t.length>1){let a=t.shift();r-=a?.length??0,o=0}},pull:(i)=>{let a=0;while(a<i.length&&t.length>0){let l=t[0],d=Math.min(i.length-a,l.length-o);if(i.set(l.subarray(o,o+d),a),a+=d,o+=d,o>=l.length)t.shift(),r-=l.length,o=0}i.fill(0,a)},clear:()=>{t.length=0,o=0,r=0},get size(){return r-o}}},Lo=({isEnabled:e,envelope:t,nextId:o,send:r,postClose:i})=>{let a=null;return{open:async()=>{if(a)throw new u("HOST_REJECTED","The microphone is already open in this frame.");if(!e())throw new u("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let R=globalThis.AudioContext;if(!(R instanceof Function))throw new u("UNSUPPORTED","This frame has no Web Audio.");let g=new R;if(g.sampleRate<Co||g.sampleRate>Uo)throw g.close().catch(()=>{return}),new u("UNSUPPORTED",`Audio at ${g.sampleRate} Hz is not supported.`);let M=g.state==="suspended"?g.resume().catch(()=>{return}):void 0,q=sr(Math.round(g.sampleRate/4)),te=g.createScriptProcessor(1024,1,1);te.onaudioprocess=(X)=>q.pull(X.outputBuffer.getChannelData(0));let le=g.createMediaStreamDestination();te.connect(le);let ue=new Set,J={queue:q,endedListeners:ue,release:()=>{te.onaudioprocess=null,te.disconnect(),q.clear();for(let X of le.stream.getTracks())X.stop();g.close().catch(()=>{return})}};a=J;try{let X=await r({...t,type:"microphone-open",id:o(),payload:{sampleRate:g.sampleRate}},wo);if(!X||!("opened"in X)||X.opened!==!0)throw new u("HOST_REJECTED","Host did not open the microphone.");if(await M,a!==J)throw new u("DISCONNECTED","The microphone closed while it was opening.")}catch(X){if(a===J)a=null;throw J.release(),i(),X}return{stream:le.stream,close:()=>{if(a!==J)return;a=null,J.release(),i()},onEnded:(X)=>(ue.add(X),()=>{ue.delete(X)})}},handleMessage:(R)=>{if(R.type==="microphone-audio"){a?.queue.push(R.payload.samples);return}let g=a;if(!g)return;a=null,g.release();for(let M of g.endedListeners)try{M(R.payload.reason)}catch(q){console.error(q)}},release:()=>{if(!a)return;i(),a.release(),a=null}}};var $o=/^[a-z][a-z0-9-]{0,39}$/;var No=(e)=>Object(e)===e&&!Array.isArray(e),gt=(e,t)=>Object.keys(e).every((o)=>t.includes(o)),Po=(e)=>String(e)===e&&e.length>=1&&e.length<=60,Go=(e)=>String(e)===e&&e.length>=1&&e.length<=80,Do=(e)=>{if(!Array.isArray(e)||e.length>4)return!1;let t=new Set;for(let o of e){if(!No(o)||!$o.test(o.id)||!Po(o.label))return!1;if(o.disabled!==void 0&&o.disabled!==!0&&o.disabled!==!1)return!1;if(t.has(o.id))return!1;if(t.add(o.id),o.kind==="button"){if(!gt(o,["kind","id","label","disabled"]))return!1;continue}if(o.kind!=="select"||!gt(o,["kind","id","label","value","options","disabled"]))return!1;if(!Go(o.value)||!Array.isArray(o.options)||o.options.length<1||o.options.length>16)return!1;let r=new Set;for(let i of o.options){if(!No(i)||!gt(i,["value","label"])||!Go(i.value)||!Po(i.label)||r.has(i.value))return!1;r.add(i.value)}if(!r.has(o.value))return!1}return!0};var Ho=["{id}","{segment}","{segments+}"];var Ys=new Set(Ho);var Xo=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var ni=new Set(Xo);var je=2e7,ze=256;var bt=(e)=>"bytes"in e?e.bytes.byteLength:e.content.length,Vo=(e,t)=>{if(e.path!==t.path||e.readOnly!==t.readOnly)return!1;if(e.encoding==="text"||t.encoding==="text")return e.encoding==="text"&&t.encoding==="text"&&e.content===t.content;if(e.bytes.byteLength!==t.bytes.byteLength)return!1;for(let o=0;o<e.bytes.byteLength;o+=1)if(e.bytes[o]!==t.bytes[o])return!1;return!0};var Fo=128,Ko=256,Wo=864e5,Bo=(e,t)=>String(e)===e&&e.length>0&&e.length<=t,It=(e)=>e!==null&&e!==void 0&&Object(e)===e&&Bo(e.providerID,Fo)&&Bo(e.modelID,Ko),fr=(e)=>Boolean(e&&"model"in e&&(e.model===null||It(e.model))),jo=(e,t,o,r)=>({pickModel:async(i={})=>{if(!r())return o("UNSUPPORTED","This OpenChamber cannot show its model picker to extensions.");let a=i.current;if(a!==void 0&&!It(a))return o("HOST_REJECTED","current needs a providerID and a modelID.");let l=await e({channel:A,v:m,type:"pick-model",id:t(),payload:a?{current:{providerID:a.providerID,modelID:a.modelID}}:{}},Wo);if(!fr(l))return o("HOST_REJECTED","Host did not return a model choice.");return l.model}});var zo=/^[A-Za-z0-9_-]{1,80}$/;var qo=["left","right","top","bottom"];var Jo=(e,t=0,o={remaining:16e3})=>{if(--o.remaining<0||t>=32)return!1;if(e===null)return!0;let r=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let i of r)if(!Jo(i,t+1,o))return!1;return!0},kt=(e)=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every((t)=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<e.length)&&e.every(kt);if(Object(e)===e){let t=Object.getPrototypeOf(e);return(t===null||t===Object.prototype)&&Object.values(e).every(kt)}return String(e)===e||Number.isFinite(e)},vt=(e)=>{try{if(String(e.id)!==e.id||!zo.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!qo.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!Jo(e.data)||!kt(e.data))return!1;return JSON.stringify(e.data).length<=16e3}catch{return!1}};var Yo=/^[0-9a-f]{7,64}$/i,Qo=(e)=>Yo.test(e),xt=255,Zo=(e,t,o)=>({openSurface:(r,i)=>e({channel:A,v:m,type:"open-surface",id:t(),payload:i===void 0?{surfaceId:r}:{surfaceId:r,options:i}}),openCommit:(r)=>Qo(r)?e({channel:A,v:m,type:"open-commit",id:t(),payload:{sha:r}}):o("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:r})=>{let i=r.trim();if(!i||i.length>xt)return o(`Base must contain 1 to ${xt} characters.`);return e({channel:A,v:m,type:"open-walkthrough",id:t(),payload:{base:i}})}});var Mt=2e3;var tn=["file","directory","other","missing"],Ct=(e)=>Boolean(e&&"sessionId"in e),Ut=(e)=>Boolean(e&&"sent"in e&&!("sessionId"in e));var qe=500,Je=32e3,on=16e3,nn=128,rn=200,Ye=2e3,sn=16e3,an=80,cn=200,dn=16e3;var ln=2e3;var wt=2e4,Qe=1024,Ze=2e6;var et=64e3,tt=8e3,Lt=4e3;var Nt=96e4;var un=999,pn=1e4,Le=500,ot=1024,Pt=512,nt=2048,Ne=32,Gt=12e4,En=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],_n=["stopped","starting","ready","failed"],Ar=new Set(En),Tn=(e)=>Ar.has(e),Sn=(e)=>e&&Tn(e)?e:"HOST_REJECTED",Re=(e)=>{if(e===void 0)return!1;if(e===null||e===!0||e===!1)return!0;if(String(e)===e)return!0;if(Number(e)===e)return Number.isFinite(e);if(Array.isArray(e))return e.every(Re);if(Object(e)===e)return Object.values(e).every(Re);return!1},fn=(e)=>Re(e)&&JSON.stringify(e).length<=dn,en=(e)=>e?.trim().slice(0,cn)??"",Ee=(e)=>{let t=e.id.trim().slice(0,nn),o=e.title.trim().slice(0,rn),r=e.url.trim().slice(0,Ye),i=e.text?.trim().slice(0,sn),a=e.author?.trim().slice(0,an),l=e.kind==="pull"?"pull":"issue",d={providerId:e.providerId.trim(),id:t,title:o||t,url:r,kind:l};if(i)d.text=i;if(a)d.author=a;if(l==="pull"){let O=en(e.branches?.head),R=en(e.branches?.base);if(O&&R)d.branches={head:O,base:R}}if(fn(e.data))d.data=e.data;return d},$t=(e)=>{let t=Ee(e);if(e.projectId)t.projectId=e.projectId;if(e.navigation)t.navigation=e.navigation;if(e.worktree)t.worktree=e.worktree;return t},Dt=(e)=>{let t={text:e.text.trim().slice(0,on)};if(e.send)t.send=!0;return t},Ht=(e)=>{if(e===null||!Number.isFinite(e))return null;return Math.min(un,Math.max(0,Math.round(e)))},Xt=(e)=>{if(!Number.isFinite(e))return 0;return Math.min(pn,Math.max(0,Math.ceil(e)))};var Oe=(e)=>e.length>0&&e.length<=Qe&&!e.includes("\x00")&&!e.includes("\\");var Pe=(e)=>{if(!e.startsWith("/")||e.includes("\x00")||e.includes("\\")||e.includes("://"))return!1;if(e.length>ln)return!1;return!e.split("/").some((o)=>o==="."||o==="..")},mr=new Set(_n),Vt=(e)=>Boolean(e&&"status"in e&&mr.has(String(e.status))&&!("body"in e)),Bt=(e)=>Boolean(e&&"content"in e&&String(e.content)===e.content),Ft=(e)=>Boolean(e&&"written"in e&&e.written===!0),Kt=(e)=>Boolean(e&&"entries"in e&&Array.isArray(e.entries)),hr=new Set(tn),Wt=(e)=>Boolean(e&&"kind"in e&&"size"in e&&hr.has(String(e.kind))&&Number.isFinite(e.size)),jt=(e)=>Boolean(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),Rr=new Set(["workspace","shells","knowledge","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),Or=(e)=>Object(e)===e?e:null,yt=(e)=>String(e)===e&&e.length>0,gr=(e)=>{if(!yt(e.id))return null;if(e.ok===!0){let t={channel:A,v:m,type:"result",id:e.id,ok:!0};if(Object(e.payload)===e.payload)t.payload=e.payload;return t}if(e.ok===!1&&yt(e.error))return{channel:A,v:m,type:"result",id:e.id,ok:!1,error:e.error,code:Sn(yt(e.code)?e.code:void 0)};return null},zt=(e)=>{let t=Or(e);if(!t||t.channel!==A||t.v!==m)return null;if(t.type==="result")return gr(t);if(!Rr.has(String(t.type))||Object(t.payload)!==t.payload)return null;return t};var An=(e,t,o,r)=>{let i={channel:A,v:m},a=(d)=>d!==void 0&&(!d.trim()||d.length>1024),l=()=>o("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(d)=>{if(a(d.sessionId))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(d.sessionId!==void 0&&!r())return l();return e({...i,type:"session-link",id:t(),payload:{...Ee(d),sessionId:d.sessionId}})},sessionUnlink:({url:d,sessionId:O})=>{if(a(O))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!r())return l();let R=d.trim().slice(0,Ye);if(!R)return o("BAD_PATH","A link URL is required.");return e({...i,type:"session-unlink",id:t(),payload:{url:R,sessionId:O}})}}};var qt=67108864,mn=3e5,rt=(e)=>Boolean(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),hn=(e)=>Boolean(e&&"status"in e&&"bytes"in e&&Number.isInteger(e.status)&&e.bytes instanceof Uint8Array),Rn=(e,t,o,r,i)=>{async function a(l){if(!Pe(l.path))return r();let d=l.responseType==="bytes",O=l.bytes!==void 0||d;if(O&&!i())return o("UNSUPPORTED","This OpenChamber cannot move bytes between a panel and its service.");if(l.bytes!==void 0){if(!(l.bytes instanceof Uint8Array)||l.body!==void 0||l.method==="GET")return o("HOST_REJECTED","Send bytes as a Uint8Array, without a body, on a method other than GET.");if(l.bytes.byteLength>qt)return o("FILE_TOO_LARGE",`Bytes are over ${qt}.`)}let R={channel:A,v:m,type:"service-request",id:t(),payload:l},g=await(O?e(R,mn):e(R));if(d){if(hn(g))return g}else if(rt(g))return g;return o("HOST_REJECTED","Host service request result was empty.")}return a};var On=(e)=>{if(!e||Object(e)!==e)return!1;let t=e;if(t.kind==="image"){let o=String(t.mime),r=String(t.dataUrl),i=t.background===null?null:String(t.background);return o===t.mime&&o.length>0&&r===t.dataUrl&&r.startsWith("data:")&&(i===null||i===t.background)}if(t.kind==="symbol"){let o=String(t.symbol),r=t.color===null?null:String(t.color);return o===t.symbol&&o.length>0&&(r===null||r===t.color)}return!1};var gn=(e,t,o,r)=>{let i={channel:A,v:m},a=async(l)=>{if(l.kind!=="projects")o(l.projectId);let d=await e({...i,type:"workspace-read",id:t(),payload:l});if(!d||!("kind"in d)||!("state"in d)||d.kind!==l.kind)return r("Host did not return workspace data.");return d};return{listProjects:async()=>{let l=await a({kind:"projects"});if(l.kind!=="projects")return r("Expected projects.");return l},getProjectIcon:async(l)=>{o(l);let d=await e({...i,type:"project-icon",id:t(),payload:{projectId:l}});if(!On(d))return r("Host did not return a project icon.");return d},listWorktrees:async(l)=>{let d=await a({kind:"worktrees",projectId:l});if(d.kind!=="worktrees")return r("Expected worktrees.");return d},listSessions:async(l)=>{let d=await a({kind:"sessions",projectId:l});if(d.kind!=="sessions")return r("Expected sessions.");return d}}};var ge={channel:A,v:m},Jt=(e)=>Number.isSafeInteger(e)&&e>=0,bn=(e)=>Array.isArray(e.plans)&&Array.isArray(e.todos)&&Jt(e.plansTotal)&&Jt(e.todosTotal)&&(e.complete===!0||e.complete===!1)&&["ready","loading","error"].includes(e.state),In=({send:e,post:t,nextId:o,isDisposed:r,emit:i})=>{let a=new Map;return{calls:{listKnowledge:async(d,O)=>{D(d,pe);let{plansOffset:R,todosOffset:g}=O??{};if([R,g].some((q)=>q!==void 0&&!Jt(q)))throw new u("HOST_REJECTED","Knowledge offsets must be non-negative safe integers.");let M=await e({...ge,type:"knowledge-list",id:o(),payload:{projectId:d,plansOffset:R,todosOffset:g}});if(!M||!("kind"in M)||M.kind!=="knowledge"||M.projectId!==d||!bn(M))throw new u("HOST_REJECTED","Host did not return project knowledge.");return M},onKnowledge:async(d,O)=>{D(d,pe);let R=o(),g=()=>{if(!a.delete(R)||r())return;t({...ge,type:"knowledge-unsubscribe",id:o(),payload:{subscriptionId:R}})};a.set(R,(M)=>{if(M?.kind==="knowledge"&&M.projectId===d&&bn(M))O(M)});try{await e({...ge,type:"knowledge-subscribe",id:o(),payload:{subscriptionId:R,projectId:d}})}catch(M){throw g(),M}return g},readKnowledgePlan:async(d,O)=>{D(d,pe),D(O,pe);let R=await e({...ge,type:"knowledge-read-plan",id:o(),payload:{projectId:d,planId:O}});if(!R||!("id"in R)||R.id!==O||!("title"in R)||String(R.title)!==R.title||!("body"in R)||String(R.body)!==R.body)throw new u("HOST_REJECTED","Host did not return a project plan.");return{id:R.id,title:R.title,body:R.body}},openKnowledgePlan:async(d,O)=>{D(d,pe),D(O,pe),await e({...ge,type:"knowledge-open-plan",id:o(),payload:{projectId:d,planId:O}})}},push:({payload:d})=>{let O=a.get(d.subscriptionId);if(O)i([O],d.snapshot)},dispose:()=>{for(let d of a.keys())t({...ge,type:"knowledge-unsubscribe",id:o(),payload:{subscriptionId:d}});a.clear()}}};var _e=100,kn=20,vn=128,xn=1024;var br=(e)=>e==="any"||e==="me"||e==="created",Ir=(e)=>e==="all"||e==="none"||e==="urgent"||e==="high"||e==="medium"||e==="low",Qt=(e,t,o)=>{let r=e.trim();if(!r||r.length>t)throw new u("HOST_REJECTED",`${o} must contain 1 to ${t} characters.`);return r},Yt=(e,t,o)=>e===void 0?void 0:Qt(e,t,o),kr=(e)=>{let t={},o=Yt(e.query,Pt,"Query");if(o!==void 0)t.query=o;let r=Yt(e.cursor,nt,"Cursor");if(r!==void 0)t.cursor=r;let i=Yt(e.state,Ne,"State filter");if(i!==void 0)t.state=i;if(e.people!==void 0){if(!br(e.people))throw new u("HOST_REJECTED",`Unknown people filter: ${String(e.people)}`);t.people=e.people}if(e.priority!==void 0){if(!Ir(e.priority))throw new u("HOST_REJECTED",`Unknown priority filter: ${String(e.priority)}`);t.priority=e.priority}if(e.containerId===null)t.containerId=null;else if(e.containerId!==void 0)t.containerId=Qt(e.containerId,ot,"Container id");return t},vr=(e)=>e==="triage"||e==="backlog"||e==="todo"||e==="in-progress"||e==="done"||e==="canceled",xr=(e)=>e==="none"||e==="urgent"||e==="high"||e==="medium"||e==="low",yr=(e)=>e==="project"||e==="board"||e==="sprint",V=(e,t)=>String(e)===e&&e.length>=1&&e.length<=t,Ge=(e,t)=>String(e)===e&&e.length<=t,ne=(e,t)=>e===null||e===void 0||Ge(e,t),Mr=(e)=>V(e,2048)&&/^https?:\/\//i.test(e)&&URL.canParse(e),yn=(e)=>Object(e)===e&&!Array.isArray(e)&&ne(e.name,256)&&ne(e.avatarUrl,2048),Cr=(e)=>Object(e)===e&&!Array.isArray(e)&&(e.id===null||V(e.id,1024))&&Ge(e.name,256)&&(e.category===null||vr(e.category)),Ur=(e)=>Object(e)===e&&!Array.isArray(e)&&V(e.id,1024)&&V(e.name,256)&&ne(e.color,32),wr=(e)=>Object(e)===e&&!Array.isArray(e)&&V(e.id,1024)&&V(e.label,vn)&&Ge(e.value,xn),Lr=(e)=>Object(e)===e&&!Array.isArray(e)&&Number.isInteger(e.total)&&e.total>=0&&Number.isInteger(e.done)&&e.done>=0&&(e.more===!0||e.more===!1),Nr=(e)=>Object(e)===e&&!Array.isArray(e)&&V(e.id,1024)&&ne(e.key,64)&&V(e.name,256),Pr=(e)=>Object(e)===e&&!Array.isArray(e)&&V(e.id,1024)&&ne(e.key,64)&&V(e.name,256)&&(e.kind===void 0||yr(e.kind))&&(e.parent===void 0||e.parent===null||Nr(e.parent)),st=(e)=>Object(e)===e&&!Array.isArray(e)&&V(e.provider,256)&&V(e.id,1024)&&V(e.identifier,128)&&Ge(e.title,4096)&&Mr(e.url)&&(e.state===null||Cr(e.state))&&(e.priority===void 0||e.priority===null||xr(e.priority))&&(e.labels===void 0||Array.isArray(e.labels)&&e.labels.length<=_e&&e.labels.every(Ur))&&(e.fields===void 0||Array.isArray(e.fields)&&e.fields.length<=kn&&e.fields.every(wr))&&(e.assignee===void 0||e.assignee===null||yn(e.assignee))&&(e.container===void 0||e.container===null||Pr(e.container))&&(e.progress===void 0||e.progress===null||Lr(e.progress))&&ne(e.updatedAt,64)&&(e.parent===void 0||e.parent===null||st(e.parent)),Gr=(e)=>Object(e)===e&&!Array.isArray(e)&&V(e.id,1024)&&Ge(e.body,65536)&&ne(e.createdAt,64)&&(e.author===null||yn(e.author)),$r=(e)=>st(e)&&ne(e.description,262144)&&(e.comments===void 0||Array.isArray(e.comments)&&e.comments.length<=_e&&e.comments.every(Gr))&&(e.children===void 0||Array.isArray(e.children)&&e.children.length<=_e&&e.children.every(st))&&(e.childrenMore===void 0||e.childrenMore===!0||e.childrenMore===!1),Dr=(e)=>{if(Object(e)!==e||Array.isArray(e))return!1;if(e.connected===!1)return!0;return e.connected===!0&&Array.isArray(e.items)&&e.items.length<=_e&&e.items.every(st)&&ne(e.cursor,nt)&&(e.hasMore===!0||e.hasMore===!1)},Hr=(e)=>{if(Object(e)!==e||Array.isArray(e))return!1;if(e.connected===!1)return!0;return e.connected===!0&&(e.item===null||$r(e.item))},Xr=(e)=>Object(e)===e&&!Array.isArray(e)&&V(e.name,256)&&Array.isArray(e.stateFilters)&&e.stateFilters.length<=Ne&&e.stateFilters.every((t)=>V(t,Ne))&&(e.people===!0||e.people===!1)&&(e.priority===!0||e.priority===!1),Mn=(e,t)=>{if(!e||!("op"in e)||!("result"in e)||t!==void 0&&e.op!==t)return!1;if(e.op==="list")return Dr(e.result);if(e.op==="get")return Hr(e.result);if(e.op==="filters")return Xr(e.result);return!1},Zt=({envelope:e,nextId:t,send:o})=>{let r=async(i)=>{let a=await o({...e,type:"tracker",id:t(),payload:i});if(!Mn(a,i.op))throw new u("HOST_REJECTED","Host did not return tracker data.");return a};return{list:async(i={})=>{let a=await r({op:"list",options:kr(i)});if(a.op!=="list")throw new u("HOST_REJECTED","Host did not return tracker items.");return a.result},get:async(i)=>{let a=await r({op:"get",id:Qt(i,ot,"Item id")});if(a.op!=="get")throw new u("HOST_REJECTED","Host did not return the tracker item.");return a.result},filters:async()=>{let i=await r({op:"filters"});if(i.op!=="filters")throw new u("HOST_REJECTED","Host did not return tracker filters.");return i.result}}};var Cn=(e)=>"key"in e&&"metaKey"in e&&"ctrlKey"in e,Vr=(e)=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s",Un=()=>Promise.reject(new u("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),it=()=>Promise.reject(new u("BAD_PATH",`File path must be 1 to ${Qe} characters without NUL or backslash.`)),at=(e)=>{if(e===void 0)return;if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new u("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0},f=(e)=>(e.value+=1,`oc-${e.value}`),eo=(e={})=>{let t=e.target??("window"in globalThis?window:null);if(!t)throw new u("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let o=e.acceptSource??((n)=>n===t.parent),r=e.requestTimeoutMs??wt,i=e.trackerTimeoutMs??Gt,a=new Set,l=new Set,d=new Set,O=new Set,R=new Set,g=new Set,M=new Set,q=new Set,te=new Set,le=new Set,ue=new Set,J=new Set,X=[],xe=null,ye=null,He=new Set,Xe=new Set,Me=null,Ce=null,Tt=!1,Ae=new Map,me=new Map,he=new Map,Q=!1,S={value:0},_=null,oe=null,Ue=!1,we=!1,Ao=null,mo=(n)=>{if(!n)return null;return{sessionId:n.id,phase:n.busy?"started":"completed"}},F=(n)=>{t.parent.postMessage(n,"*")},ho=()=>{if(Q||t.parent===t||J.size===0||_?.features?.lateGenerateResults!==!0)return;F({channel:A,v:m,type:"generate-late-listen"})},v=(n,s)=>{for(let p of n)try{p(s)}catch(E){console.error(E)}},Ro=(n)=>{if(!(n instanceof MessageEvent))return;if(!o(n.source))return;let s=zt(n.data);if(!s)return;if(s.type==="workspace"){let E=me.get(s.payload.subscriptionId);if(E)v([E],s.payload.snapshot);return}if(s.type==="shells"){let E=he.get(s.payload.subscriptionId);if(E)v([E],s.payload.snapshot);return}if(s.type==="knowledge")return mt.push(s);if(s.type==="microphone-audio"||s.type==="microphone-ended"){ft.handleMessage(s);return}if(s.type==="ready"){if(_=s.payload,oe=mo(s.payload.session),v(a,s.payload),v(l,s.payload.directory),v(d,s.payload.session),oe)v(O,oe);if(v(R,s.payload.connection),v(g,s.payload.settings),v(M,s.payload.item),s.payload.block)v(q,s.payload.block);ho();return}if(s.type==="service-event"){v(te,s.payload);return}if(s.type==="generate-late"){if(J.size===0)X.push(s.payload);else v(J,s.payload);return}if(s.type==="directory"){if(_)_={..._,directory:s.payload.directory};v(l,s.payload.directory);return}if(s.type==="session"){if(_)_={..._,session:s.payload.session};if(!s.payload.session)oe=null;else if(oe?.sessionId!==s.payload.session.id)oe=mo(s.payload.session);v(d,s.payload.session);return}if(s.type==="session-lifecycle"){oe=s.payload,v(O,s.payload);return}if(s.type==="connection"){if(_)_={..._,connection:s.payload.connection};v(R,s.payload.connection);return}if(s.type==="settings"){if(_)_={..._,settings:s.payload.settings};v(g,s.payload.settings);return}if(s.type==="item"){if(_)_={..._,item:s.payload.item};v(M,s.payload.item);let E=n.ports[0];E?.postMessage(null),E?.close();return}if(s.type==="status-control-event"){v(le,s.payload);return}if(s.type==="popover-closed"){v(ue,s.payload);return}if(s.type==="action"){let E=(I)=>{if(!Q)F({channel:A,v:m,type:"action-result",id:s.id,payload:I})},x=ye;if(!x){E({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>x(s.payload)).then(()=>E({ok:!0}),(I)=>{let N=(I instanceof Error?I.message:String(I)).trim();E({ok:!1,error:(N||"Action failed.").slice(0,Le)})});return}if(s.type==="file-open"){let E=s.payload;if(Ce&&Vo(Ce,E))return;Ce=E,v(He,s.payload);return}if(s.type==="file-saved"){v(Xe,s.payload.version);return}if(s.type==="file-snapshot"){let E=(N)=>{if(!Q)F({channel:A,v:m,type:"file-snapshot-result",id:s.id,payload:N})},x=(N)=>E({error:(N.trim()||"Could not read the edited file.").slice(0,Le)}),I=Me;if(!I){x("This extension does not edit files.");return}Promise.resolve().then(()=>I(s.payload.purpose)).then((N)=>{if(bt(N)>je){x(`The file is over ${je} ${"bytes"in N?"bytes":"characters"}.`);return}if(N.version.length>ze){x(`The snapshot version is over ${ze} characters.`);return}E({snapshot:"bytes"in N?{bytes:N.bytes,version:N.version}:{content:N.content,version:N.version}})},(N)=>x(N instanceof Error?N.message:String(N)));return}if(s.type==="resolve"){let E=(I)=>{F({channel:A,v:m,type:"resolve-result",id:s.id,payload:I})},x=xe;if(!x){E({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>x(s.payload)).then((I)=>E({item:I?Ee(I):null}),(I)=>{let N=(I instanceof Error?I.message:String(I)).trim();E({error:(N||"Command failed.").slice(0,Le)})});return}let p=Ae.get(s.id);if(!p)return;if(clearTimeout(p.timer),Ae.delete(s.id),s.ok){p.resolve(s.payload);return}p.reject(new u(s.code,s.error))},G=(n,s=r)=>{if(Q||t.parent===t)return Promise.reject(new u("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((p,E)=>{let x=setTimeout(()=>{Ae.delete(n.id),E(new u("HOST_TIMEOUT","Host did not answer in time."))},s);Ae.set(n.id,{resolve:p,reject:E,timer:x}),F(n)})},L=(n)=>G(n).then(()=>{return}),C={channel:A,v:m},St=(n)=>{if(!Q&&t.parent!==t)F(n)},Oo=()=>St({...C,type:"file-save"}),ft=Lo({isEnabled:()=>_?.features?.microphone===!0,envelope:C,nextId:()=>f(S),send:G,postClose:()=>{if(!Q&&t.parent!==t)F({...C,type:"microphone-close",id:f(S)})}}),go=(n)=>{if(!Cn(n)||!Vr(n))return;n.preventDefault(),Oo()},bo=(n)=>{if(!Cn(n)||n.key!=="Escape"||_?.surface!=="popover"||!_.popover)return;n.preventDefault(),xo(_.popover.id,"escape").catch(()=>{return})},Ve=()=>{let n=_?.surface==="popover"?_.popover:void 0;if(!n)return;let s=Ue||we;if(Ao===s)return;Ao=s,yo(n.id,s).catch(()=>{return})},Be=()=>{if(_?.surface!=="popover"||Ue)return;Ue=!0,Ve()},Io=(n)=>{if(_?.surface!=="popover"||n.relatedTarget!==null||!Ue)return;Ue=!1,Ve()},ko=()=>{if(_?.surface!=="popover"||we)return;we=!0,Ve()},vo=()=>{if(_?.surface!=="popover"||!we)return;we=!1,Ve()},At=async(n,s)=>{if(n.kind!=="projects")D(n.projectId);let p=f(S);me.set(p,s);try{await L({...C,type:"workspace-subscribe",id:f(S),payload:{subscriptionId:p,query:n}})}catch(E){if(me.delete(p),!Q)F({...C,type:"workspace-unsubscribe",id:f(S),payload:{subscriptionId:p}});throw E}return()=>{if(!me.delete(p)||Q)return;F({...C,type:"workspace-unsubscribe",id:f(S),payload:{subscriptionId:p}})}},nr=async(n,s)=>{if(n.kind==="session")D(n.sessionId);if(n.kind==="project")D(n.projectId);let p=f(S);he.set(p,s);try{await L({...C,type:"shells-subscribe",id:f(S),payload:{subscriptionId:p,scope:n}})}catch(E){if(he.delete(p),!Q)F({...C,type:"shells-unsubscribe",id:f(S),payload:{subscriptionId:p}});throw E}return()=>{if(!he.delete(p)||Q)return;F({...C,type:"shells-unsubscribe",id:f(S),payload:{subscriptionId:p}})}},Fe=async(n)=>{if("key"in n&&(n.key.length===0||n.key.length>Rt))throw new u("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(n.op==="set"&&!Re(n.value))throw new u("HOST_REJECTED","Storage values must be JSON.");if(n.op==="set"&&new TextEncoder().encode(JSON.stringify(n.value)).length>Ot)throw new u("HOST_REJECTED","Storage value exceeds 64 KiB.");if(n.scope==="device"&&_?.features?.deviceStorage!==!0)throw new u("UNSUPPORTED","This host does not support device storage.");let s=await G({...C,type:"storage",id:f(S),payload:n});if(!s||!("storage"in s)||s.op!==n.op)throw new u("HOST_REJECTED","Host did not return storage data.");return s},xo=(n,s)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===n)?Promise.reject(new u("UNSUPPORTED","This host does not support popovers.")):L({...C,type:"popover-close",id:f(S),payload:s?{id:n,reason:s}:{id:n}}),yo=(n,s)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===n)?Promise.reject(new u("UNSUPPORTED","This host does not support popovers.")):L({...C,type:"popover-anchor",id:f(S),payload:{id:n,active:s}}),mt=In({send:G,post:F,emit:v,nextId:()=>f(S),isDisposed:()=>Q});return t.addEventListener("message",Ro),F({...C,type:"hello"}),t.addEventListener("keydown",bo,!0),t.addEventListener("pointerover",Be),t.addEventListener("pointermove",Be),t.addEventListener("pointerout",Io),t.addEventListener("focus",ko),t.addEventListener("blur",vo),{onAction:(n)=>(ye=n,()=>{if(ye===n)ye=null}),...gn(G,()=>f(S),D,(n)=>Promise.reject(new u("HOST_REJECTED",n))),onProjects:(n)=>At({kind:"projects"},(s)=>{if(s.kind==="projects")n(s)}),onWorktrees:(n,s)=>At({kind:"worktrees",projectId:n},(p)=>{if(p.kind==="worktrees")s(p)}),onSessions:(n,s)=>At({kind:"sessions",projectId:n},(p)=>{if(p.kind==="sessions")s(p)}),onRunningShells:(n,s)=>nr(n,s),...mt.calls,readShellOutput:async(n,s)=>{D(n,Ke);let p=s?.cursor;if(p!==void 0&&(!Number.isInteger(p)||p<0))throw new u("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let E=s?.tailBytes;if(E!==void 0&&(!Number.isInteger(E)||E<1||E>We))throw new u("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${We}.`);let I=await G({...C,type:"shell-output",id:f(S),payload:{shellId:n,cursor:p,tailBytes:E}});if(!I||typeof I.output!=="string"||!Number.isFinite(I.cursor))throw new u("HOST_REJECTED","Host did not return shell output.");return I},stopShell:async(n)=>{if(D(n,Ke),(await G({...C,type:"shell-stop",id:f(S),payload:{shellId:n}}))?.stopped!==!0)throw new u("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(n,s)=>{D(n),await L({...C,type:"open-session",id:f(S),payload:{sessionId:n,messageId:s?.messageId}})},storage:{get:async(n,s)=>{let p=at(s),E={op:"get",key:n};if(p)E.scope=p;let x=await Fe(E);return x.op==="get"&&x.found?x.value:void 0},set:async(n,s,p)=>{let E=at(p),x={op:"set",key:n,value:s};if(E)x.scope=E;await Fe(x)},delete:async(n,s)=>{let p=at(s),E={op:"delete",key:n};if(p)E.scope=p;await Fe(E)},keys:async(n)=>{let s=at(n),p={op:"keys"};if(s)p.scope=s;let E=await Fe(p);if(E.op!=="keys")throw new u("HOST_REJECTED","Expected storage keys.");return E.keys}},onReady:(n)=>{if(a.add(n),_)n(_);return()=>{a.delete(n)}},onDirectory:(n)=>{if(l.add(n),_)n(_.directory);return()=>{l.delete(n)}},onSession:(n)=>{if(d.add(n),_)n(_.session);return()=>{d.delete(n)}},onSessionLifecycle:(n)=>{if(O.add(n),oe)n(oe);return()=>{O.delete(n)}},onConnection:(n)=>{if(R.add(n),_)n(_.connection);return()=>{R.delete(n)}},onSettings:(n)=>{if(g.add(n),_)n(_.settings);return()=>{g.delete(n)}},onItem:(n)=>{if(M.add(n),_)n(_.item);return()=>{M.delete(n)}},onBlock:(n)=>{if(q.add(n),_?.block)n(_.block);return()=>{q.delete(n)}},onServiceEvent:(n)=>(te.add(n),()=>{te.delete(n)}),onStatusControl:(n)=>(le.add(n),()=>{le.delete(n)}),onPopoverClosed:(n)=>(ue.add(n),()=>{ue.delete(n)}),setStatusControls:(n)=>{if(_?.features?.statusControls!==!0)return Promise.reject(new u("UNSUPPORTED","This host does not support status controls."));if(!Do(n))return Promise.reject(new u("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return L({...C,type:"status-controls",id:f(S),payload:{controls:n}})},openPopover:(n)=>{if(_?.features?.popovers!==!0)return Promise.reject(new u("UNSUPPORTED","This host does not support popovers."));if(!vt(n))return Promise.reject(new u("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return L({...C,type:"popover-open",id:f(S),payload:n})},closePopover:xo,setPopoverAnchorActive:yo,onResolve:(n)=>(xe=n,()=>{if(xe===n)xe=null}),toast:(n)=>{let s=n.message.trim();if(!s||s.length>qe)return Promise.reject(new u("HOST_REJECTED",`Toast message must contain 1 to ${qe} characters.`));if(n.copy&&n.copy!==!0&&(!n.copy.text.length||n.copy.text.length>Je))return Promise.reject(new u("HOST_REJECTED",`Toast copy text must contain 1 to ${Je} characters.`));return L({channel:A,v:m,type:"toast",id:f(S),payload:{...n,message:s}})},openUrl:(n)=>L({channel:A,v:m,type:"open-url",id:f(S),payload:{url:n}}),...Zo(L,()=>f(S),(n)=>Promise.reject(new u("HOST_REJECTED",n))),answerBlock:(n)=>L({channel:A,v:m,type:"block-answer",id:f(S),payload:{text:n.trim().slice(0,Mt)}}),writeClipboard:(n)=>L({channel:A,v:m,type:"clipboard-write",id:f(S),payload:{text:n}}),compose:(n)=>L({channel:A,v:m,type:"compose",id:f(S),payload:n}),attach:(n)=>L({channel:A,v:m,type:"attach",id:f(S),payload:Ee(n)}),startSession:async(n)=>{if(n.projectId!==void 0)D(n.projectId);let s=n.worktree;if(s&&s!==!0)if(s.kind==="existing")D(s.directory);else{if(s.name!==void 0)D(s.name,200);if(s.baseBranch!==void 0)D(s.baseBranch,200)}let p=await G({channel:A,v:m,type:"start-session",id:f(S),payload:$t(n)},e.requestTimeoutMs??18e4);if(!Ct(p))throw new u("HOST_REJECTED","Host did not return a session.");return p},prompt:(n)=>G({channel:A,v:m,type:"prompt",id:f(S),payload:Dt(n)}).then((s)=>{if(!Ut(s))throw new u("HOST_REJECTED","Host did not return a prompt result.");return s}),...An(L,()=>f(S),(n,s)=>Promise.reject(new u(n,s)),()=>_?.features?.sessionLinks===!0),...jo(G,()=>f(S),(n,s)=>Promise.reject(new u(n,s)),()=>_?.features?.modelPicker===!0),close:()=>L({channel:A,v:m,type:"close",id:f(S)}),oauthStart:()=>L({channel:A,v:m,type:"oauth-start",id:f(S)}),oauthDisconnect:()=>L({channel:A,v:m,type:"oauth-disconnect",id:f(S)}),request:(n)=>(Pe(n.path)?G({channel:A,v:m,type:"request",id:f(S),payload:n}):Un()).then((s)=>{if(!rt(s))throw new u("HOST_REJECTED","Host request result was empty.");return s}),serviceRequest:Rn(G,()=>f(S),(n,s)=>Promise.reject(new u(n,s)),Un,()=>_?.features?.serviceBytes===!0),serviceStatus:()=>G({channel:A,v:m,type:"service-status",id:f(S)}).then((n)=>{if(!Vt(n))throw new u("HOST_REJECTED","Host did not return service status.");return n}),tracker:Zt({envelope:C,nextId:()=>f(S),send:(n)=>G(n,i)}),readFile:(n)=>(Oe(n)?G({channel:A,v:m,type:"file-read",id:f(S),payload:{path:n}}):it()).then((s)=>{if(!Bt(s))throw new u("HOST_REJECTED","Host did not return file content.");return s}),writeFile:(n,s)=>{if(!Oe(n))return it();if(s.length>Ze)return Promise.reject(new u("FILE_TOO_LARGE",`Content is over ${Ze} characters.`));return G({channel:A,v:m,type:"file-write",id:f(S),payload:{path:n,content:s}}).then((p)=>{if(!Ft(p))throw new u("HOST_REJECTED","Host did not confirm the write.");return p})},listDir:(n)=>(Oe(n)?G({channel:A,v:m,type:"file-list",id:f(S),payload:{path:n}}):it()).then((s)=>{if(!Kt(s))throw new u("HOST_REJECTED","Host did not return directory entries.");return s}),stat:(n)=>(Oe(n)?G({channel:A,v:m,type:"file-stat",id:f(S),payload:{path:n}}):it()).then((s)=>{if(!Wt(s))throw new u("HOST_REJECTED","Host did not return file status.");return s}),generate:(n)=>{let s=n.prompt.trim(),p=n.system?.trim();if(s.length===0||s.length>et)return Promise.reject(new u("HOST_REJECTED",`Prompt must be 1 to ${et} characters.`));if(p!==void 0&&(p.length===0||p.length>tt))return Promise.reject(new u("HOST_REJECTED",`System prompt must be 1 to ${tt} characters.`));let E=n.maxOutputTokens===void 0?void 0:Math.min(Lt,Math.max(1,Math.floor(n.maxOutputTokens)));if(E!==void 0&&!Number.isFinite(E))return Promise.reject(new u("HOST_REJECTED","maxOutputTokens must be a number."));let x={prompt:s};if(p!==void 0)x.system=p;if(E!==void 0)x.maxOutputTokens=E;return G({channel:A,v:m,type:"generate",id:f(S),payload:x},e.requestTimeoutMs??Nt).then((I)=>{if(!jt(I))throw new u("HOST_REJECTED","Host did not return generated text.");return I})},onLateGenerateResult:(n)=>{J.add(n);for(let s of X.splice(0))v([n],s);return ho(),()=>{J.delete(n)}},openMicrophone:ft.open,setBadge:(n)=>L({channel:A,v:m,type:"badge",id:f(S),payload:{count:Ht(n)}}),setHeight:(n)=>L({channel:A,v:m,type:"resize",id:f(S),payload:{height:Xt(n)}}),onFileOpen:(n)=>{if(He.add(n),!Tt)Tt=!0,t.addEventListener("keydown",go,!0);if(Ce)n(Ce);return()=>{He.delete(n)}},onFileSnapshot:(n)=>(Me=n,()=>{if(Me===n)Me=null}),onFileSaved:(n)=>(Xe.add(n),()=>{Xe.delete(n)}),reportFileChange:(n)=>St({...C,type:"file-change",payload:{dirty:n.dirty,edited:n.edited}}),requestFileSave:Oo,reportFileUnsupported:()=>St({...C,type:"file-unsupported"}),dispose:()=>{for(let n of me.keys())F({...C,type:"workspace-unsubscribe",id:f(S),payload:{subscriptionId:n}});me.clear();for(let n of he.keys())F({...C,type:"shells-unsubscribe",id:f(S),payload:{subscriptionId:n}});if(he.clear(),mt.dispose(),ft.release(),Q=!0,xe=null,ye=null,Me=null,He.clear(),Xe.clear(),Tt)t.removeEventListener("keydown",go,!0);t.removeEventListener("message",Ro),t.removeEventListener("keydown",bo,!0),t.removeEventListener("pointerover",Be),t.removeEventListener("pointermove",Be),t.removeEventListener("pointerout",Io),t.removeEventListener("focus",ko),t.removeEventListener("blur",vo);for(let n of Ae.values())clearTimeout(n.timer),n.reject(new u("HOST_UNAVAILABLE","Host client was disposed."));Ae.clear(),a.clear(),l.clear(),d.clear(),O.clear(),R.clear(),g.clear(),M.clear(),q.clear(),te.clear(),le.clear(),ue.clear(),J.clear(),X.length=0}}};var wn=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var oa=new Set(wn);var Ln=["none","agent","user"];var ia=new Set(Ln);var Br=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],Fr=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],Nn=(e,t)=>{t.style.colorScheme=e.mode;for(let[o,r]of Br)t.style.setProperty(o,e.tokens[r]);for(let[o,r,i]of Fr){let a=e.tokens[i]??"";t.style.setProperty(o,a),t.style.setProperty(r,a)}t.style.setProperty("font-family",e.tokens.font),t.style.setProperty("font-size",e.tokens.fontSize??"0.875rem"),t.style.setProperty("line-height","1.45"),t.style.setProperty("color",e.tokens.foreground)},to=(e,t)=>{if(Nn(e.theme,t),t.dataset)t.dataset.ocSurface=e.surface,t.dataset.ocTheme=e.theme.mode};var Kr={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},y=(e,t)=>`var(--${e}, var(--oc-${Kr[e]}, ${t}))`,se=y("surface-background","transparent"),dt=y("surface-elevated","transparent"),be=y("surface-elevated-foreground","inherit"),Y=y("surface-foreground","inherit"),U=y("surface-muted-foreground","gray"),Wr=y("surface-muted","transparent"),Te=y("interactive-border","currentColor"),W=y("interactive-hover","transparent"),Se=y("interactive-active","transparent"),oo=y("interactive-selection","transparent"),no=y("interactive-selection-foreground","inherit"),re=y("primary","currentColor"),ro=y("primary-text","inherit"),so=y("error-text","inherit"),jr=y("font-sans","inherit"),io=y("font-mono","monospace"),Dn=y("radius","9px"),ao=`calc(${Dn} - 2px)`,Pn=`calc(${Dn} - 4px)`,w=(e,t,o="transparent")=>`color-mix(in srgb, ${e} ${t}%, ${o})`,Gn=`background-image: linear-gradient(${W}, ${W});`,co=(e,t="0.5px")=>`box-shadow: inset 0 0 0 ${t} ${e}, var(--oc-sdk-field-lift);`,lo="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",$n="box-shadow: var(--oc-sdk-lit);",uo=`inset 0 0.5px 0 0 ${w(Y,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,zr=`
:root {
  --oc-sdk-edge: ${w(Y,16)};
  --oc-sdk-field-bg: ${dt};
  --oc-sdk-raised-bg: ${se};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${w(Y,14)};
  --oc-sdk-field-bg: ${w(se,50,dt)};
  --oc-sdk-raised-bg: ${dt};
  --oc-sdk-field-lift: ${uo};
  --oc-sdk-raised-lift: ${uo};
  --oc-sdk-lit: ${uo};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,ct=(e)=>{let t=y(`status-${e}`,"currentColor");return`
.oc-sdk[data-tone="${e}"], .oc-sdk [data-tone="${e}"] { --oc-sdk-tone: ${t}; --oc-sdk-tone-text: ${y(`${e}-text`,"inherit")}; }`},c=(e)=>`calc(${e}rem / 14)`,qr=`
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
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${re}; --oc-sdk-tone-text: ${ro}; }

.oc-sdk-btn { border-radius: ${ao}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${Pn}; }
.oc-sdk-btn[data-variant="default"] { color: ${ro}; background: ${w(re,10,se)}; border-color: ${w(re,12)}; ${$n} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${w(re,16,se)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${w(re,22,se)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Wr}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${Se}, ${Se}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${be}; ${lo} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${Se}, ${Se}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${W}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${Se}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${y("status-error","red")}; color: ${so}; background: ${w("var(--oc-sdk-tone)",7,se)}; border-color: ${w("var(--oc-sdk-tone)",12)}; ${$n} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${w("var(--oc-sdk-tone)",9,se)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${w("var(--oc-sdk-tone)",11,se)}; box-shadow: none; }

.oc-sdk-field-note { color: ${U}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${so}; }
.oc-sdk-input { border-radius: ${ao}; background: var(--oc-sdk-field-bg); color: ${be}; ${co("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${U}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${co(w(Y,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${co(y("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${io}; }

.oc-sdk-search-icon { color: ${U}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${re}; }
.oc-sdk-search-clear { border-radius: ${Pn}; color: ${U}; }
.oc-sdk-search-clear:hover { background: ${W}; color: ${Y}; }

.oc-sdk-trigger { border-radius: ${ao}; background: var(--oc-sdk-raised-bg); color: ${be}; ${lo} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${W}, ${W}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${Se}, ${Se}); }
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
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${w(y("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${U}; }
.oc-sdk-popup-empty { color: ${U}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${Te}; border-radius: 4px; color: ${Y}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${w(Y,60,Te)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${Te}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${se}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${re}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${Gn} }
.oc-sdk-check-desc { color: ${U}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${w(Y,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${U}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${Y}; }
.oc-sdk-tab[aria-selected="true"] { color: ${no}; background: ${oo}; border-color: ${Te}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${be}; background: var(--oc-sdk-raised-bg); ${lo} }
.oc-sdk-tab-count { color: ${U}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${w(Y,6)}; color: ${U}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${w("var(--oc-sdk-tone)",15)}; }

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
.oc-sdk-spinner-ring { border-color: ${Te}; border-top-color: ${re}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${w("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${U}; }

.oc-sdk-separator { color: ${U}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${w(Te,40)}; }

.oc-sdk-progress-label { color: ${U}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${w(Y,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${re}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${y("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${y("success-text","inherit")}; }

.oc-sdk-text a { color: ${ro}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${w(Te,60)}; }
`,K=`
${ht}
${qr}
${Hn}`;var es=[[" vigintillion",1e63],[" novemdecillion",1e60],[" octodecillion",1e57],[" septendecillion",1e54],[" sexdecillion",1e51],[" quindecillion",1e48],[" quattuordecillion",1e45],[" tredecillion",1e42],[" duodecillion",1e39],[" undecillion",1e36],[" decillion",1e33],[" nonillion",1e30],[" octillion",1e27],[" septillion",1e24],[" sextillion",1e21],[" quintillion",1e18],[" quadrillion",1e15],["T",1e12],["B",1e9],["M",1e6],["K",1e3]];function Xn(e,t){if(!Number.isFinite(e))return"—";let o=e<0?"-":"",r=Math.abs(e);if(r<1e3){let i=t?Math.round(r*10)/10:Math.floor(r);return`${o}${i}`}if(r>1e66)return`${o}${r.toExponential(2)}`;for(let[i,a]of es)if(r>=a){let l=r/a,d=l<10?2:l<100?1:0;return`${o}${l.toFixed(d)}${i}`}return`${o}${r}`}function h(e){if(!Number.isFinite(e))return"—";let t=e<0?"-":"",o=Math.abs(e);if(o<1e3)return`${t}${Math.floor(o)}`;return Xn(e,!1)}function Eo(e){return Xn(e,!0)}function Z(e){return`${Math.round(e*100)}%`}function B(e){if(!Number.isFinite(e))return"—";let t=Math.max(0,Math.floor(e));if(t<60)return`${t}s`;if(t<3600){let i=Math.floor(t/60),a=t%60;return a>0?`${i}m ${a}s`:`${i}m`}if(t<86400){let i=Math.floor(t/3600),a=Math.floor(t%3600/60);return a>0?`${i}h ${a}m`:`${i}h`}let o=Math.floor(t/86400),r=Math.floor(t%86400/3600);return r>0?`${o}d ${r}h`:`${o}d`}var Fn=eo(),Kn=document.querySelector("#app");if(!Kn)throw Error("Cask & Crown panel root is missing.");var Vn=Kn,Bn=!1,H=null,ce="facilities",_t=!1,De=null,fe=null,ke=!1,Wn=null;function T(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function k(e){return`×${Number(e.toFixed(2))}`}function So(e){return e&&typeof e==="object"&&!Array.isArray(e)?e:null}function jn(e){let t=So(e);return Boolean(t&&typeof t.gold==="number"&&typeof t.incomePerSec==="number"&&Array.isArray(t.facilities)&&Array.isArray(t.staff)&&Array.isArray(t.menu)&&Array.isArray(t.fame)&&Array.isArray(t.perks)&&Array.isArray(t.taverns)&&typeof t.game==="object"&&typeof t.rank==="object"&&typeof t.keg==="object"&&typeof t.daily==="object"&&typeof t.prestige==="object")}function ts(e){if(typeof e!=="string")return e;try{return JSON.parse(e)}catch{return null}}function zn(e,t){let o=So(e);if(o)for(let r of["message","error"]){let i=o[r];if(typeof i==="string"&&i.length>0)return i}return t}function os(e){let t=typeof e?.code==="string"?e.code:"";if(t==="NO_SERVICE")return"Cask & Crown needs its local tavern service allowed. Open Settings → Extensions, allow the service, then reopen this panel.";if(t==="NOT_GRANTED")return"The tavern service permission was declined. Allow it in Settings → Extensions, then reopen this panel.";if(t==="HOST_UNAVAILABLE"||t==="HOST_TIMEOUT")return"The tavern ledger is waking up — retrying…";return t?`The tavern ledger could not be reached (${t}). Check Settings → Extensions and try again.`:"The tavern ledger could not be reached. Check Settings → Extensions and try again."}async function qn(e,t,o){try{let r=await Fn.serviceRequest({method:e,path:t,body:o===void 0?void 0:JSON.stringify(o)});return{status:r.status,data:ts(r.body)}}catch(r){return{status:0,data:{error:os(r)}}}}function b(e){let t=document.getElementById(e);if(!t)throw Error(`Cask & Crown element ${e} is missing.`);return t}function ee(e,t,o){let r=b("flash");if(r.textContent=e,r.classList.remove("hidden"),r.classList.toggle("error",t),ke=!1,fe!==null)window.clearTimeout(fe);if(o&&o>0)fe=window.setTimeout(()=>Jn(),o);else if(fe=null,t)ke=!0}function Jn(){let e=b("flash");if(e.classList.add("hidden"),e.textContent="",e.classList.remove("error"),fe!==null)window.clearTimeout(fe);fe=null}var ns=`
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
    <img class="scene-bg" id="scene-bg" src="./assets/tavern-a.png" alt="Pixel-art view of the Storybook Gabled Cottage tavern at dusk">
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
    <div class="scene-caption"><strong id="scene-title">Storybook Gabled Cottage</strong><span id="scene-status">Evening trade</span></div>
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
  <button class="tab-btn" data-action="tab" data-tab="taverns">Taverns</button>
  <button class="tab-btn" data-action="tab" data-tab="perks">Perks</button>
  <button class="tab-btn" data-action="tab" data-tab="ascend">Crown</button>
</div>
<div class="tab-head hidden" id="tab-head"></div>
<div class="cards" id="tab-panel"><div class="loading">Opening the tavern ledger…</div></div>
<details class="ledger">
  <summary>Tavern ledger</summary>
  <div class="ledger-body" id="ledger-body"></div>
</details>
<div class="footer-note"><span>Idle trade continues while you work.</span><span>Cask &amp; Crown 1.3.1</span></div>
<div id="modal" class="hidden"></div>
`;function rs(e){let t=b("daily-slot"),o='<img class="pixel-icon" src="./assets/icons/daily.png" alt="First pour">';if(e.daily.claimable){t.innerHTML=`
      <div class="daily-card pixel-card">
        <img class="pixel-icon" src="./assets/icons/daily.png" alt="First pour">
        <div class="daily-copy">
          <div class="daily-title">First Pour of the Day</div>
          <div class="daily-sub">Streak ${e.daily.nextStreak} · pours ${B(e.daily.rewardSec)} of trade · +${h(e.daily.rewardPreview)} crowns</div>
        </div>
        <button class="daily-btn" data-action="daily">Claim pour</button>
      </div>`;return}let r=e.daily.claimedToday?"Claimed today":"Come back tomorrow",i=e.daily.claimedToday?" · return tomorrow for the next pour":"";t.innerHTML=`
    <div class="daily-card pixel-card">
      <img class="pixel-icon" src="./assets/icons/daily.png" alt="First pour">
      <div class="daily-copy">
        <div class="daily-title">First Pour claimed</div>
        <div class="daily-sub">Streak ${e.daily.streak}${i}</div>
      </div>
      <button class="daily-btn" disabled>${T(r)}</button>
    </div>`}function ss(e){let t=b("event-slot"),o=e.event;if(!o){t.innerHTML="";return}let r=o.choices.map((i)=>{let a=[];if(i.cost>0)a.push(`Spend ${h(i.cost)} crowns`);if(i.reward>0)a.push(`Gain +${h(i.reward)} crowns`);if(i.loss>0)a.push(`Risk −${h(i.loss)} crowns`);if(i.buffMult!==null&&i.buffSec>0)a.push(`Boost ${k(i.buffMult)} for ${B(i.buffSec)}`);let l=i.canAfford?"Choose":"Not enough crowns";return`
      <div class="event-choice">
        <div class="event-choice-head">
          <span class="event-choice-label">${T(i.label)}</span>
          <button class="event-choice-btn" data-action="event" data-event-id="${T(o.id)}" data-choice-id="${T(i.id)}" ${i.canAfford?"":"disabled"}>${T(l)}</button>
        </div>
        <div class="event-choice-hint">${T(i.hint)}</div>
        <div class="event-choice-cost">${T(a.join(" · "))}</div>
      </div>`}).join("");t.innerHTML=`
    <div class="event-card pixel-card">
      <div class="event-head">
        <img class="pixel-icon" src="./assets/icons/event.png" alt="Traveller">
        <div class="event-title">${T(o.title)}</div>
        <span class="event-timer">${B(o.remainingSec)}</span>
      </div>
      <div class="event-flavor">${T(o.flavor)}</div>
      <div class="event-choices">${r}</div>
    </div>`}function Yn(e){let t=b("welcome-slot"),o=e.lastWelcome;if(!o||Wn===o.at){t.innerHTML="";return}let r=o.capped?`<div class="welcome-capped">Welcome capped at ${B(e.offlineCapSec)} — Patron Memory extends the wait.</div>`:"";t.innerHTML=`
    <div class="welcome-card pixel-card">
      <img class="pixel-icon" src="./assets/icons/rank.png" alt="Welcome back">
      <div class="welcome-copy">
        <strong>Welcome back, keeper.</strong> Patrons poured ${B(o.secondsAway)} while you were away: +${h(o.earned)} crowns.${r}
      </div>
      <button class="dismiss-btn" data-action="dismiss-welcome">Hide</button>
    </div>`}function is(e){let t=b("scene-stage"),r={cottage:46,keep:45,treehouse:45,mill:38,observatory:43}[t.dataset.tavern??"cottage"]??44,i=document.createElement("div");i.className="coin-pop",i.style.left=`${r+Math.random()*10}%`,i.style.bottom=`${6+Math.random()*8}%`,t.appendChild(i);let a=document.createElement("div");a.className="reward-pop",a.textContent=`+${h(e)}`,a.style.left=`${r+Math.random()*8}%`,a.style.bottom=`${20+Math.random()*8}%`,t.appendChild(a),window.setTimeout(()=>i.remove(),800),window.setTimeout(()=>a.remove(),950)}function as(e){let t=b("buffs"),o=[];if(e.keg.goldenHourActive)o.push(`<span class="buff-chip golden">Golden Hour ${k(e.incomeBreakdown.goldenHourMult)} · ${B(e.keg.goldenHourRemainingSec)} left</span>`);if(e.activeBuff)o.push(`<span class="buff-chip">${T(e.activeBuff.label)} ${k(e.activeBuff.mult)} · ${B(e.activeBuff.remainingSec)} left</span>`);t.innerHTML=o.join("")}function cs(e){let t=b("tap-btn");t.disabled=e.keg.charges<=0,b("tap-label").textContent=e.keg.charges>0?"Tap a round":"No casks ready",b("tap-reward").textContent=e.keg.charges>0?`+${h(e.keg.tapReward)} crowns`:"";let o=Array.from({length:e.keg.maxCharges},(a,l)=>`<span class="pip${l<e.keg.charges?" on":""}"></span>`).join("");b("charge-pips").innerHTML=o;let r=Array.from({length:e.keg.buzzThreshold},(a,l)=>`<span class="pip${l<e.keg.buzz?" buzz-on":""}"></span>`).join("");b("buzz-pips").innerHTML=r,b("keg-timer").textContent=e.keg.charges>=e.keg.maxCharges?"Cellar full":`Next cask ${B(e.keg.nextChargeSec)}`;let i=b("golden-note");if(e.keg.goldenHourActive)i.textContent=`Golden Hour ${k(e.incomeBreakdown.goldenHourMult)} · ${B(e.keg.goldenHourRemainingSec)} left`,i.classList.remove("hidden");else i.classList.add("hidden"),i.textContent=""}function ds(e){b("rank-chip").textContent=e.rank.title,b("gold-value").textContent=h(e.gold),b("gold-sub").textContent=e.keg.goldenHourActive?`Golden Hour ${k(e.incomeBreakdown.goldenHourMult)} active`:"Tavern purse",b("rate-value").textContent=`+${Eo(e.incomePerSec)}/s`,b("rate-sub").textContent=e.activeBuff?`${e.activeBuff.label} ${k(e.activeBuff.mult)}`:"per second";let t=b("rank-value");t.textContent=e.rank.title,t.title=e.rank.final?"Greatest Tavernkeeper in All Existence — the saga is complete.":`Next rank: ${e.rank.nextTitle??"—"} at ${h(e.rank.nextThreshold??0)} career crowns`,b("rank-sub").textContent=e.rank.final?`Career ${h(e.totalLifetimeGold)} · greatest`:`Career ${h(e.totalLifetimeGold)} → ${h(e.rank.nextThreshold??0)}`;let o=b("rank-fill");o.style.width=`${Math.round(Math.max(0,Math.min(1,e.rank.progress))*100)}%`;let r=b("scene-stage"),i=e.taverns.find((l)=>l.active)??e.taverns[0];if(i){let l=b("scene-bg"),d=`./assets/${i.scene}.png`;if(l.getAttribute("src")!==d)l.setAttribute("src",d);l.alt=`Pixel-art view of ${i.name} at dusk`,b("scene-title").textContent=i.name,r.dataset.tavern=i.id}r.classList.toggle("scene-golden",e.keg.goldenHourActive);let a="Evening trade";if(e.keg.goldenHourActive)a=`Golden Hour · ${k(e.incomeBreakdown.goldenHourMult)} pours`;else if(e.event)a="A traveller waits at the door";else if(e.activeBuff)a=`${e.activeBuff.label} ${k(e.activeBuff.mult)}`;b("scene-status").textContent=a}function P(e,t){return`<div class="ledger-row"><span>${T(e)}</span><span>${T(t)}</span></div>`}function ls(e){let t=e.incomeBreakdown,o=[P("Crowns on hand",h(e.gold)),P("Pouring now",`+${Eo(e.incomePerSec)}/s`),P("Room output",h(t.facilityOutput)),P("Staff multiplier",k(t.staffMult)),P("Menu multiplier",k(t.menuMult)),P("Renown multiplier",k(t.fameMult)),P("Ballad multiplier",k(t.balladMult)),P("Tavern multiplier",k(t.tavernMult)),P("Active tavern",e.game.activeTavernName),P("Venues owned",`${e.taverns.filter((r)=>r.owned).length} of ${e.taverns.length}`),P("Golden Hour",t.goldenHourMult>1?k(t.goldenHourMult):"—"),P("Festival boost",t.buffMult>1?k(t.buffMult):"—"),P("Career crowns",h(e.totalLifetimeGold)),P("Run crowns",h(e.runLifetimeGold)),P("Crowns passed",`${e.ascensions}`),P("Ballads",`${e.ballads} banked · ${e.balladsTotalEarned} earned`),P("Offline welcome cap",B(e.offlineCapSec)),P("Daily streak",`${e.daily.streak}`),P("Lifetime activity",`${e.totals.taps} taps · ${e.totals.goldenHours} golden hours · ${e.totals.dailyClaims} daily pours · ${e.totals.eventsAnswered} travellers answered`)];if(e.lastWelcome)o.push(P("Last welcome",`${B(e.lastWelcome.secondsAway)} away · +${h(e.lastWelcome.earned)} crowns${e.lastWelcome.capped?" (capped)":""}`));b("ledger-body").innerHTML=o.join("")+`
    <div class="ledger-actions">
      <button class="ghost-btn danger" data-action="reset-open">Reset saga</button>
    </div>`}function ve(e,t){return`<img class="pixel-icon" src="./assets/icons/${T(e)}.png" alt="${T(t)}">`}function us(e){return e.facilities.map((t)=>{let o=!t.unlocked,r=t.level>0,i=o?'<span class="up-badge locked">Locked</span>':`<span class="up-badge${r?" owned":""}">${r?`Level ${t.level}`:"Not built"}</span>`,a=o?"Awaiting career renown":r?`Built at level ${t.level}`:"Ready to build",l=o?`Unlocks at ${h(t.unlockAt)} career crowns.`:`Each level adds ${h(t.outputPerLevel)} to room output.`,d=`<span class="up-cost">${h(t.unlockAt)} career crowns to unlock</span>`;if(!o&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${h(t.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="facility" data-id="${T(t.id)}" ${t.canBuy?"":"disabled"}>${t.level===0?"Build":"Upgrade"}</button>`;return`
      <div class="up-card pixel-card${o?" locked":""}">
        <div class="up-top">
          ${ve(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${T(t.name)} ${i}</div>
            <div class="up-level">${T(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${T(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${T(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function ps(e){return e.staff.map((t)=>{let o=!t.unlocked,r=t.level>0,i=o?'<span class="up-badge locked">Locked</span>':`<span class="up-badge${r?" owned":""}">${r?`${t.level} hired`:"None"}</span>`,a=o?"Awaiting career renown":r?`${t.level} on the payroll`:"Hiring open",l=o?`Unlocks at ${h(t.unlockAt)} career crowns.`:`Each hire adds ${Z(t.effect)} to staff speed.`,d=`<span class="up-cost">${h(t.unlockAt)} career crowns to unlock</span>`;if(!o&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${h(t.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="staff" data-id="${T(t.id)}" ${t.canBuy?"":"disabled"}>${r?"Hire more":"Hire"}</button>`;return`
      <div class="up-card pixel-card${o?" locked":""}">
        <div class="up-top">
          ${ve(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${T(t.name)} ${i}</div>
            <div class="up-level">${T(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${T(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${T(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function Es(e){return e.menu.map((t)=>{let o=t.unlocked,r=e.totalLifetimeGold>=t.unlockAt,i=!o&&!r,a=o?'<span class="up-badge owned">On menu</span>':i?'<span class="up-badge locked">Locked</span>':'<span class="up-badge">Ready</span>',l=o?"Served to every patron":i?"Awaiting career renown":"Ready for the menu",d=o||r?`Adds ${k(t.mult)} to menu value.`:`Unlocks at ${h(t.unlockAt)} career crowns.`,O=`<span class="up-cost">${h(t.unlockAt)} career crowns to unlock</span>`;if(o)O=`<span class="up-cost">On the menu · ${k(t.mult)}</span>`;else if(r)O=`<span class="up-cost${t.canBuy?" ready":""}">${h(t.cost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="menu" data-id="${T(t.id)}" ${t.canBuy?"":"disabled"}>Add to menu</button>`;return`
      <div class="up-card pixel-card${i?" locked":""}${o?" maxed":""}">
        <div class="up-top">
          ${ve(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${T(t.name)} ${a}</div>
            <div class="up-level">${T(l)}</div>
          </div>
        </div>
        <p class="up-blurb">${T(t.blurb)}</p>
        <div class="up-effect${i?" locked-note":""}">${T(d)}</div>
        <div class="up-footer">${O}</div>
      </div>`}).join("")}function _s(e){return e.fame.map((t)=>{let o=!t.unlocked,r=t.level>0,i=o?'<span class="up-badge locked">Locked</span>':`<span class="up-badge${r?" owned":""}">${r?`Level ${t.level}`:"Unbuilt"}</span>`,a=o?"Awaiting career renown":r?`Renown at level ${t.level}`:"Ready to establish",l=o?`Unlocks at ${h(t.unlockAt)} career crowns.`:`Each level adds ${Z(t.effect)} to renown.`,d=`<span class="up-cost">${h(t.unlockAt)} career crowns to unlock</span>`;if(!o&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${h(t.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="fame" data-id="${T(t.id)}" ${t.canBuy?"":"disabled"}>${t.level===0?"Establish":"Upgrade"}</button>`;return`
      <div class="up-card pixel-card${o?" locked":""}">
        <div class="up-top">
          ${ve(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${T(t.name)} ${i}</div>
            <div class="up-level">${T(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${T(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${T(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function Ts(e){return e.taverns.map((t)=>{let o=!t.unlocked&&!t.owned,r=t.owned?t.active?'<span class="up-badge owned active-badge">On display</span>':'<span class="up-badge owned">Owned</span>':o?'<span class="up-badge locked">Locked</span>':'<span class="up-badge">Ready</span>',i=t.bonus>0?`Adds ${Z(t.bonus)} to every pour`:"The beginner tavern — every saga starts here",a=t.owned?t.bonus>0?`${i}${t.active?" · now showing in the scene":" · bonus applies even while visiting another tavern"}.`:`${i}.`:o?`Unlocks at ${h(t.unlockAt)} career crowns.`:`Buying adds ${Z(t.bonus)} to every pour permanently.`,l="";if(t.owned){let d=t.bonus>0?`${Z(t.bonus)} bonus`:"Beginner tavern";l=t.active?`<span class="up-cost ready">${d}</span><button class="buy-btn" disabled>Current tavern</button>`:`<span class="up-cost">${d}</span><button class="buy-btn visit-btn" data-action="tavern-select" data-id="${T(t.id)}">Visit tavern</button>`}else if(o)l=`<span class="up-cost">${h(t.unlockAt)} career crowns to unlock</span>`;else l=`<span class="up-cost${t.canBuy?" ready":""}">${h(t.cost)} crowns${t.canBuy?"":" · not enough crowns"}</span>
        <button class="buy-btn" data-action="tavern-buy" data-id="${T(t.id)}" ${t.canBuy?"":"disabled"}>Buy tavern</button>`;return`
      <div class="tavern-card pixel-card${o?" locked":""}${t.active?" active-tavern":""}${t.owned?" owned":""}">
        <div class="tavern-head">
          <span class="tavern-name">${T(t.name)}</span>
          ${r}
        </div>
        <img class="tavern-img" src="./assets/${T(t.scene)}.png" alt="${T(t.name)} pixel-art tavern scene">
        <p class="tavern-blurb">${T(t.blurb)}</p>
        <div class="tavern-effect${o?" locked-note":""}">${T(a)}</div>
        <div class="tavern-footer">${l}</div>
      </div>`}).join("")}function Ss(e,t,o){switch(e){case"eternalTaproom":return`Each level adds ${Z(t)} more to the ballad bonus.`;case"patronMemory":return`Offline welcome cap +${Math.round(t)}h per level (now ${B(o.offlineCapSec)}).`;case"overflowingCasks":return`+${Math.round(t)} keg charge per level (now ${o.keg.maxCharges} maximum).`;case"longGoldenHour":return`Golden Hour lasts +${Math.round(t)}s per level (now ${o.keg.goldenHourDurationSec}s).`;case"royalRenown":return`+${Z(t)} ballads earned per level.`;case"legendaryCellar":return`Menu multiplier +${Z(t)} per level.`;case"goldenLegacy":return`Golden Hour pays ${Z(t)} more per level (now ${k(o.keg.goldenHourMult)}).`;default:return`Each level adds ${Z(t)}.`}}function fs(e){return e.perks.map((t)=>{let o=!t.unlocked,r=t.level>=t.maxLevel,i=o?'<span class="up-badge locked">Locked</span>':r?'<span class="up-badge maxed">Maxed</span>':`<span class="up-badge${t.level>0?" owned":""}">Level ${t.level}/${t.maxLevel}</span>`,a=o?"Pass the crown to open the Legend Ledger":r?"Mastered for all your future runs":`Level ${t.level} of ${t.maxLevel}`,l=o?"Unlocks after your first crown passing.":Ss(t.id,t.effect,e),d='<span class="up-cost">Pass the crown once to open</span>';if(!o&&!r&&t.nextCost!==null)d=`<span class="up-cost${t.canBuy?" ready":""}">${t.nextCost} ballads</span>
        <button class="buy-btn" data-action="perk" data-id="${T(t.id)}" ${t.canBuy?"":"disabled"}>Learn</button>`;else if(!o&&r)d='<span class="up-cost">Mastered</span>';return`
      <div class="up-card pixel-card${o?" locked":""}${r?" maxed":""}">
        <div class="up-top">
          ${ve(t.icon,t.name)}
          <div class="up-copy">
            <div class="up-name">${T(t.name)} ${i}</div>
            <div class="up-level">${T(a)}</div>
          </div>
        </div>
        <p class="up-blurb">${T(t.blurb)}</p>
        <div class="up-effect${o?" locked-note":""}">${T(l)}</div>
        <div class="up-footer">${d}</div>
      </div>`}).join("")}function ae(e,t,o=!1){return`<div class="prestige-row${o?" ready":""}"><span>${T(e)}</span><span>${T(t)}</span></div>`}function As(e){let t=e.prestige,o=t.canAscend,r=[ae("Run crowns earned",h(e.runLifetimeGold)),ae("Run stake needed",h(t.neededRunGold),e.runLifetimeGold>=t.neededRunGold),ae("Ballads ready",`${t.balladsEarned}`,t.balladsEarned>=1),ae("First ballad at",h(t.balladThreshold)),ae("Career crowns",h(e.totalLifetimeGold)),ae("Ballads banked",`${e.ballads}`),ae("Renown bonus",k(t.renownMult)),ae("Crowns passed",`${e.ascensions}`)];if(e.rank.final)r.push(ae("Saga status","Greatest Tavernkeeper in All Existence",!0));let i=o?"Each new run must add at least 10% of your career crowns. Ballads add a passive bonus to every pour and unlock Legend Ledger perks.":`Earn ${h(t.neededRunGold)} run crowns${t.balladsEarned<1?` (the first ballad arrives at ${h(t.balladThreshold)} run crowns)`:""} before passing the crown.`;return`
    <div class="prestige-card pixel-card">
      <div class="prestige-head">
        ${ve("prestige","Crown")}
        <div class="prestige-title">Pass the Crown</div>
      </div>
      <p class="prestige-copy">When the crown passes, your rooms, staff, menu and fame begin anew. Career rank, banked ballads, Legend Ledger perks and the tavern venues you own stay with you.</p>
      ${r.join("")}
      <button class="prestige-btn" data-action="ascend-open" ${o?"":"disabled"}>${o?`Pass the Crown · +${t.balladsEarned} ballads`:"Not ready to pass the crown"}</button>
      <div class="prestige-notes">${T(i)}</div>
    </div>`}function Qn(e){let t=b("tab-head"),o=b("tab-panel");t.classList.remove("hidden"),o.classList.toggle("taverns-grid",ce==="taverns");let r=e.incomeBreakdown,i="",a="";if(ce==="facilities")i=`<span>Taproom &amp; halls</span><strong>${h(r.facilityOutput)} room output · ${h(e.incomePerSec)}/s</strong>`,a=us(e);else if(ce==="staff")i=`<span>Staff behind the bar</span><strong>Staff ${k(r.staffMult)}</strong>`,a=ps(e);else if(ce==="menu")i=`<span>Menu &amp; recipes</span><strong>Menu ${k(r.menuMult)}</strong>`,a=Es(e);else if(ce==="fame")i=`<span>Renown &amp; reputation</span><strong>Renown ${k(r.fameMult)}</strong>`,a=_s(e);else if(ce==="taverns")i=`<span>Venues &amp; scenes · ${e.taverns.filter((d)=>d.owned).length}/${e.taverns.length} owned · ${T(e.game.activeTavernName)}</span><strong>Tavern ${k(r.tavernMult)}</strong>`,a=Ts(e);else if(ce==="perks"){let l=e.ascensions>0||e.balladsTotalEarned>0;i=`<span>Legend Ledger · ${e.ballads} ballads</span><strong>${l?`Ballad ${k(r.balladMult)}`:"Pass the crown to open"}</strong>`,a=fs(e)}else i=`<span>Passing the crown</span><strong>${e.ascensions} passed · ${e.ballads} ballads</strong>`,a=As(e);t.innerHTML=i,o.innerHTML=a}function Zn(){document.querySelectorAll(".tab-btn").forEach((e)=>{e.classList.toggle("active",e.dataset.tab===ce)})}function er(){let e=H;if(!e)return;ds(e),as(e),cs(e),rs(e),ss(e),Yn(e),Zn(),Qn(e),ls(e)}function ms(e){if(!jn(e))return!1;return H=e,er(),!0}async function de(e,t,o){if(_t)return null;_t=!0;let r=await qn("POST",e,t);_t=!1;let i=So(r.data);if(i)ms(i.snapshot);if(r.status===200&&i)return i;let a=zn(r.data,o);return ee(a,!0,r.status===0?void 0:5e3),null}function tr(e){let t=b("modal");t.innerHTML=`<div class="modal-backdrop"><div class="modal-card">${e}</div></div>`,t.classList.remove("hidden")}function fo(){let e=b("modal");e.classList.add("hidden"),e.innerHTML=""}function hs(){let e=H;if(!e||!e.prestige.canAscend)return;let t=e.prestige;tr(`
    <div class="modal-title">Pass the Crown?</div>
    <p class="modal-body">The crown passes and earns <strong>${t.balladsEarned} ballads</strong>. Rooms, staff, menu and renown reset to the humble taproom. Career rank ${h(e.totalLifetimeGold)} crowns, ${e.ballads} banked ballads, Legend Ledger perks and your tavern venues remain.</p>
    <div class="modal-actions">
      <button class="modal-btn cancel" data-action="modal-cancel">Not yet</button>
      <button class="modal-btn confirm" data-action="ascend-confirm">Pass the Crown</button>
    </div>`)}function Rs(){tr(`
    <div class="modal-title">Reset the whole saga?</div>
    <p class="modal-body">This clears every crown, career rank, ballad, perk, tavern venue, daily streak and room. The tavern returns to the Storybook Gabled Cottage in a brand-new saga. This cannot be undone.</p>
    <div class="modal-actions">
      <button class="modal-btn cancel" data-action="modal-cancel">Keep my tavern</button>
      <button class="modal-btn confirm danger" data-action="reset-confirm">Reset everything</button>
    </div>`)}async function Os(){let e=await de("/tap",{},"No casks are ready for a pour.");if(!e)return;let t=typeof e.reward==="number"?e.reward:null;if(t!==null)is(t);if(e.triggeredGoldenHour===!0)ee(`Golden Hour begins — every pour is doubled for ${B(H?.keg.goldenHourRemainingSec??0)}.`,!1,3500);else if(typeof e.goldenHourExtendedSec==="number"&&e.goldenHourExtendedSec>0)ee(`Golden Hour extended by ${B(e.goldenHourExtendedSec)}.`,!1,3e3)}async function gs(){let e=await de("/claim-daily",{},"Could not claim the first pour.");if(!e)return;let t=typeof e.reward==="number"?e.reward:0,o=typeof e.streak==="number"?e.streak:H?.daily.streak??0;ee(`First pour claimed: +${h(t)} crowns${o>0?` · streak ${o}`:""}.`,!1,3500)}async function bs(e,t){let o=await de("/event",{eventId:e,choiceId:t},"That traveller could not be served.");if(!o)return;let r=[];if(typeof o.goldDelta==="number"&&o.goldDelta!==0)r.push(`${o.goldDelta>0?"+":"−"}${h(Math.abs(o.goldDelta))} crowns`);if(typeof o.buffMult==="number"&&typeof o.buffSec==="number"&&o.buffSec>0)r.push(`${k(o.buffMult)} for ${B(o.buffSec)}`);ee(r.length>0?`Hospitality answered — ${r.join(" · ")}.`:"Hospitality answered.",!1,3500)}async function Is(e,t){await de("/buy",{kind:e,id:t},"That upgrade could not be bought.")}async function ks(e){await de("/perk",{id:e},"That perk could not be learned.")}async function vs(e){if(!await de("/tavern/buy",{id:e},"That tavern could not be bought."))return;let o=H?.taverns.find((r)=>r.id===e);ee(`${o?.name??"Tavern"} is yours — now on display.`,!1,3500)}async function xs(e){if(!await de("/tavern/select",{id:e},"That tavern could not be visited."))return;let o=H?.taverns.find((r)=>r.id===e);ee(`Now visiting ${o?.name??"that tavern"}.`,!1,3e3)}async function ys(){let e=await de("/ascend",{},"The crown could not be passed.");if(fo(),!e)return;let t=typeof e.earned==="number"?e.earned:0,o=typeof e.ascensions==="number"?e.ascensions:H?.ascensions??0;ee(`The crown passes! +${t} ballads · ${o} crown${o===1?"":"s"} passed.`,!1,4e3)}async function Ms(){let e=await de("/reset",{confirm:"reset"},"The saga could not be reset.");if(fo(),e)ee("A fresh saga begins at the Storybook Gabled Cottage.",!1,3500)}function Cs(e){return e==="facilities"||e==="staff"||e==="menu"||e==="fame"||e==="taverns"||e==="perks"||e==="ascend"}function Us(e){return e==="facility"||e==="staff"||e==="menu"||e==="fame"}function ws(e){let t=e.target?.closest("[data-action]");if(!t)return;let o=t.dataset.action;if(!o)return;if(o==="tab"){let r=t.dataset.tab;if(Cs(r)){if(ce=r,Zn(),H)Qn(H)}return}if(o==="modal-cancel"){fo();return}if(o==="dismiss-welcome"){if(Wn=H?.lastWelcome?.at??null,H)Yn(H);return}if(_t)return;if(o==="tap")Os();else if(o==="daily")gs();else if(o==="event"){let r=t.dataset.eventId??"",i=t.dataset.choiceId??"";if(r&&i)bs(r,i)}else if(o==="buy"){let r=t.dataset.kind,i=t.dataset.id??"";if(Us(r)&&i)Is(r,i)}else if(o==="perk"){let r=t.dataset.id??"";if(r)ks(r)}else if(o==="tavern-buy"){let r=t.dataset.id??"";if(r)vs(r)}else if(o==="tavern-select"){let r=t.dataset.id??"";if(r)xs(r)}else if(o==="ascend-open")hs();else if(o==="reset-open")Rs();else if(o==="ascend-confirm")ys();else if(o==="reset-confirm")Ms()}async function _o(e){let t=await qn("GET","/state");if(t.status===200&&jn(t.data)){if(H=t.data,er(),ke)ke=!1,Jn();return}let o=zn(t.data,"The tavern ledger could not be read yet."),r=t.status===0||!H;if(ee(o,!0,r?void 0:5e3),r)ke=!0;if(!e&&!H)b("tab-panel").innerHTML='<div class="loading">The tavern ledger is waking up…</div>'}function or(){if(De!==null)window.clearTimeout(De),De=null}function Ls(){if(ke)return 5e3;return H?1e3:1500}function To(e){if(or(),document.hidden)return;let t=e??Ls();De=window.setTimeout(()=>{De=null,_o(!0).finally(()=>To())},t)}function Ns(){Vn.innerHTML=ns,Vn.addEventListener("click",ws),document.addEventListener("visibilitychange",()=>{if(document.hidden)or();else _o(!0).finally(()=>To())}),_o(!1).finally(()=>To())}Fn.onReady((e)=>{if(to(e,document.documentElement),Bn)return;Bn=!0,Ns()});})();

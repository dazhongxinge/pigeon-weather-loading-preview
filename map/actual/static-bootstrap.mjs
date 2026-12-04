// Early non-default static weather bootstrap (only runs when ?staticWeather= or ?staticBase= is set).
// Starts latest.json -> manifest.json -> initial overview core chunks in parallel with ES module graph loading using credentials: 'omit'.
// Every request is protected by its own AbortController and bounded 20s timeout, and exposes abort() for StaticWeatherProvider timeout/cancel integration.
(()=>{
const params=new URLSearchParams(location.search);
const raw=params.get('staticWeather')||params.get('staticBase')||(typeof globalThis.__PIGEON_STATIC_WEATHER_BASE__==='string'?globalThis.__PIGEON_STATIC_WEATHER_BASE__:'');
if(!raw||!raw.trim())return;
const trimmed=raw.trim().replace(/\/+$/,'');
let ok=false;
if(trimmed.startsWith('/'))ok=true;
else{try{const u=new URL(trimmed);ok=u.protocol==='http:'||u.protocol==='https:';}catch{ok=false;}}
if(!ok)return;

const BOOTSTRAP_TIMEOUT_MS=20000;
function startFetch(url,init,parseBody){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),BOOTSTRAP_TIMEOUT_MS);
 const t0=performance.now();
 const promise=fetch(url,{...init,signal:controller.signal})
  .then(async res=>{
   if(!res.ok)return {ok:false,status:res.status,body:null,ms:performance.now()-t0};
   const body=await parseBody(res);
   return {ok:true,status:res.status,body,ms:performance.now()-t0};
  })
  .catch(()=>null)
  .finally(()=>clearTimeout(timer));
 return {promise,abort:()=>controller.abort(),controller};
}

const chunks=new Map();
const latestEntry=startFetch(
 `${trimmed}/weather/v1/latest.json`,
 {method:'GET',credentials:'omit',cache:'no-cache',priority:'high'},
 res=>res.json()
);

let activeManifestAbort=null;
const manifestPromise=latestEntry.promise.then(async latestRes=>{
 const mp=latestRes?.ok&&typeof latestRes.body?.manifestPath==='string'?latestRes.body.manifestPath:null;
 if(!mp||!mp.startsWith('/weather/v1/runs/')||!mp.endsWith('/manifest.json'))return null;
 const entry=startFetch(`${trimmed}${mp}`,{method:'GET',credentials:'omit',priority:'high'},res=>res.json());
 activeManifestAbort=entry.abort;
 const mRes=await entry.promise;
 if(!mRes)return null;
 if(!mRes.ok)return {path:mp,ok:false,status:mRes.status,body:null,ms:mRes.ms};
 const body=mRes.body;
 // Pre-warm initial overview core chunks for standalone default view [110, 35] zoom 4 while ES modules finish loading
 if(window.parent===window&&Array.isArray(body?.validTimes)&&body.validTimes.length>=2&&Array.isArray(body?.coverage)&&Array.isArray(body?.chunks)){
  const ov=body.coverage.find(r=>r.kind==='overview');
  if(ov){
   const now=Date.now();
   const times=body.validTimes.map(v=>Date.parse(v));
   if(times.every(Number.isFinite)&&now>=times[0]&&now<=times[times.length-1]){
    let lo=times.findLastIndex(v=>v<=now),hi=times.findIndex(v=>v>=now);
    if(lo===hi){if(lo>0)lo--;else hi=1;}
    const wantedTimes=new Set([body.validTimes[lo],body.validTimes[hi]]);
    const vw=window.innerWidth||800,vh=window.innerHeight||600,world=256*16;
    const bottomInset=vw<700?180:110;
    const halfLon=(vw/2)/world*360+1,west=Math.max(-180,110-halfLon),east=Math.min(180,110+halfLon);
    const latRad=35*Math.PI/180,cy=(1-Math.asinh(Math.tan(latRad))/Math.PI)/2*world;
    const unlat=py=>Math.max(-85,Math.min(85,Math.atan(Math.sinh(Math.PI*(1-2*py/world)))*180/Math.PI));
    const south=Math.max(-85,unlat(cy+vh/2-bottomInset)-1),north=Math.min(85,unlat(cy-vh/2+50)+1);
    const distCenter=c=>{const mx=(c.bounds[0]+c.bounds[2])/2,my=(c.bounds[1]+c.bounds[3])/2;return Math.hypot(mx-110,my-35);};
    const candidates=body.chunks.filter(c=>
     c.regionId===ov.regionId&&c.fieldGroup==='core'&&wantedTimes.has(c.validTime)&&
     Array.isArray(c.bounds)&&c.bounds[2]>=west&&c.bounds[0]<=east&&c.bounds[3]>=south&&c.bounds[1]<=north
    ).sort((a,b)=>distCenter(a)-distCenter(b)).slice(0,4);
    for(const c of candidates){
     if(typeof c.path!=='string'||!c.path.startsWith('/weather/v1/runs/'))continue;
     chunks.set(c.path,startFetch(`${trimmed}${c.path}`,{method:'GET',credentials:'omit',priority:'high'},r=>r.arrayBuffer()));
    }
   }
  }
 }
 return {path:mp,ok:true,status:mRes.status,body,ms:mRes.ms};
});
const manifestEntry={
 promise:manifestPromise,
 abort:()=>{latestEntry.abort();activeManifestAbort?.();}
};

globalThis.__earlyStaticBootstrap={
 baseUrl:trimmed,
 latest:latestEntry,
 manifest:manifestEntry,
 latestPromise:latestEntry.promise,
 manifestPromise:manifestEntry.promise,
 chunks,
 abortAll:()=>{latestEntry.abort();activeManifestAbort?.();for(const entry of chunks.values())entry.abort?.();}
};
})();

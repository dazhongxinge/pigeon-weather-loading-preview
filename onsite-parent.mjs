const $=id=>document.getElementById(id);
const places={beijing:['北京',116.397,39.907,8],qingdao:['青岛',120.38,36.06,8],shanghai:['上海',121.47,31.23,9],shenyang:['沈阳',123.43,41.8,8],harbin:['哈尔滨',126.63,45.76,8],taiyuan:['太原',112.55,37.87,8],seoul:['首尔',126.98,37.57,8]};
const info=await(await fetch('./build-info.json',{cache:'no-store'})).json();$('version').textContent=info.sourceCommit.slice(0,8);$('data-note').textContent=`固定线上批次 ${info.runId}，有效至 ${info.usableUntil}。若到期或线上换批，页面会明确报错，不修改时钟或伪造新天气。`;
let generation=0,timers=[],report={};
function stop(){generation++;for(const t of timers)clearInterval(t);timers=[];for(const key of ['a','b']){$('stage-'+key).replaceChildren();$('metric-'+key).textContent='尚未开始';$('metric-'+key).className='metric';}$('start').disabled=false;}
function tab(key){for(const k of ['a','b'])$('pane-'+k).dataset.inactive=String(k!==key);}
for(const button of document.querySelectorAll('[data-pane]'))button.onclick=()=>tab(button.dataset.pane);
$('stop').onclick=()=>{stop();$('notice').textContent='已停止。可以选择新地点重新开始。';};
$('place').onchange=()=>{stop();$('notice').textContent=`已选 ${places[$('place').value][0]}，点击「开始冷加载」后才读取天气。`;};
$('start').onclick=async()=>{
 stop();const token=generation;$('start').disabled=true;
 const place=places[$('place').value],time=Math.floor(Date.now()/60000)*60000,order=$('order').value,cdn=$('cdn').value;
 report={build:info.sourceCommit,started:new Date().toISOString(),place:place[0],point:place.slice(1,3),time,order,cdn,arms:{}};
 $('notice').textContent=`${place[0]} · ${new Date(time).toISOString()} · 正在执行 ${order.toUpperCase()}，每个新页面从空缓存开始。`;
 for(const key of ['a','b']){$('metric-'+key).textContent='等待开始';$('pane-'+key).hidden=!order.includes(key)&&order!=='both';}
 $('panes').classList.toggle('single',order==='a'||order==='b');
 const launch=key=>new Promise(resolve=>{
  if(token!==generation)return resolve();tab(key);
  const started=performance.now(),frame=document.createElement('iframe');frame.title=key==='a'?'原方案实际天气页面':'实验方案实际天气页面';
  const url=new URL(`./actual/${key}.html`,location.href);for(const [name,value]of Object.entries({lon:place[1],lat:place[2],zoom:place[3],epoch:time,cdn,trial:Date.now()}))url.searchParams.set(name,value);
  frame.src=url.href;$('stage-'+key).replaceChildren(frame);
  if(key==='b'){const channelTimer=setInterval(()=>{if(token!==generation){clearInterval(channelTimer);return;}$('channel-b').textContent=frame.contentWindow?.__onsiteFallback||'16 × 16 × 1';},500);timers.push(channelTimer);}
  const timer=setInterval(()=>{
   if(token!==generation){clearInterval(timer);return resolve();}
   const elapsed=performance.now()-started,doc=frame.contentDocument,win=frame.contentWindow,map=doc?.querySelector('#map');
   const status=doc?.querySelector('#status')?.textContent||'加载程序与最新清单…';
   const error=doc?.querySelector('.load-row[data-state="error"]')?.textContent;
   const ready=!!map?.dataset.rasterTime&&Number(map.dataset.weatherCoverage)>0;
   const p=win?.__weatherPerf||{},fetches=win?.__onsiteWeatherRequests||0,fallback=win?.__onsiteFallback||'';
   $('metric-'+key).textContent=`${ready?'天气已绘制':error?'读取失败':'正在读取'} · ${(elapsed/1000).toFixed(2)} 秒 · 天气 ${fetches} 请求 / 分块 ${(Number(p.bytesDownloaded||0)/1024).toFixed(1)} KiB · ${fallback||status}`;
   $('metric-'+key).className='metric '+(ready?'pass':error?'error':'waiting');
   if(ready||error||elapsed>60000){clearInterval(timer);report.arms[key]={elapsedMs:elapsed,ready,error:error||null,fetches,coreChunkBytes:p.bytesDownloaded||0,coverage:map?.dataset.weatherCoverage,time:map?.dataset.rasterTime,layer:map?.dataset.rasterLayer,fallback};resolve();}
  },100);timers.push(timer);
 });
 if(order==='both')await Promise.all([launch('a'),launch('b')]);else for(const key of order)await launch(key);
 if(token!==generation)return;
 if(report.arms.a?.ready&&report.arms.b?.ready){const frames=['a','b'].map(key=>$('stage-'+key).querySelector('iframe').contentDocument),canvases=frames.map(doc=>doc.querySelector('.map-heat'));
  if(canvases[0].width===canvases[1].width&&canvases[0].height===canvases[1].height){const [a,b]=canvases.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data);let different=0;
   for(let i=0;i<a.length;i+=4){if(a[i+3]===0&&b[i+3]===0)continue;if([0,1,2,3].some(j=>a[i+j]!==b[i+j]))different++;}
   report.pixelParity={width:canvases[0].width,height:canvases[0].height,different};
  }
 }
 report.finished=new Date().toISOString();$('notice').textContent='本轮完成。'+(report.pixelParity?`实际天气色层 ${report.pixelParity.width}×${report.pixelParity.height}，差异 ${report.pixelParity.different} 像素。`:'')+'可切换地点重新开始，或进入任一实际页面继续搜索、切层和播放。';$('start').disabled=false;
};
$('save').onclick=()=>{const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='weather-onsite-test.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};

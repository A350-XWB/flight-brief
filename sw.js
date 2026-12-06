// 네트워크 우선: 온라인이면 항상 최신 파일, 오프라인이면 저장해 둔 파일
const C='flight-brief-v4.92';
const FILES=['./','index.html', 'help.html','app.js','extract.js','parser.js','analyze.js','ko.js','manifest.webmanifest','lib/pdf.min.js','lib/pdf.worker.min.js','lib/leaflet.js','lib/leaflet.css','lib/fflate.js','abbr.js','mel/melapp.html','mel/ocr/tesseract.min.js','mel/ocr/worker.min.js','mel/ocr/core.js','mel/ocr/eng.traineddata.gz','data/airports.json','data/rwy.json','data/hot.json','data/cta.json','data/world.json','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&!k.startsWith('fb-amm')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});


const root=new URL(self.registration.scope), prefix="draft-iq:"+root.pathname+":";
const shellPrefix=prefix+"shell-v2:", key=shellPrefix+"61c7a22ece21b7c6";
const assets=["assets/index-CMUd4E9o.js","assets/OnlineRoom-By5DBkk6.js","assets/barlow-condensed-latin-600-normal-BFJEwTuo.woff","assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2","assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","assets/barlow-condensed-latin-800-italic-B5BpsPSY.woff","assets/barlow-condensed-latin-800-italic-Cnej2eWp.woff2","assets/barlow-latin-400-normal-fsAxiSwU.woff","assets/barlow-latin-400-normal-qiz4-Cze.woff2","assets/barlow-latin-500-normal-BPAOfeC8.woff2","assets/barlow-latin-500-normal-C1h8hMer.woff","assets/barlow-latin-600-normal-CNwfPWQD.woff","assets/barlow-latin-600-normal-DILqtrty.woff2","assets/courtside-DCD7XB_-.jpg","assets/index-Rm2anO97.css","index.html","mark.svg","third-party-notices.txt","archive-sources.txt","recent-sources.txt","rating-method.txt","nba-history-credits.txt","icon-192.png","icon-512.png","app.webmanifest"].map(p=>new URL(p,root).href);
const legacyPaths=new Set(["","index.html","play","play/","play/index.html"]);
const shellPaths=new Set([...legacyPaths,"play/draft","play/draft/","play/draft/index.html"]);
function isShell(url,paths=shellPaths){
  return url.origin===root.origin && url.pathname.startsWith(root.pathname) && paths.has(url.pathname.slice(root.pathname.length));
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(key);
  await cache.addAll(assets.map(url=>new Request(url,{cache:"reload"})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  const obsolete=(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==key);
  const migrating=obsolete.some(name=>!name.startsWith(shellPrefix));
  await Promise.all(obsolete.map(name=>caches.delete(name)));
  await self.clients.claim();
  if(migrating){
    // The first offline client had no update listener. Reopen its saved route
    // once after takeover. Navigation fetches run when activation finishes.
    const windows=await self.clients.matchAll({type:"window"});
    for(const win of windows) if(isShell(new URL(win.url),legacyPaths)) void win.navigate(win.url).catch(()=>{});
  }
})()));
self.addEventListener("fetch",event=>{const req=event.request,u=new URL(req.url);if(req.method!=="GET"||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
if(req.mode==="navigate"&&isShell(u)){
  event.respondWith((async()=>{
    let response;
    try {
      response=await fetch(req,{cache:"no-cache"});
      if(response.ok) return response;
    }catch{}
    const cache=await caches.open(key);
    return (await cache.match(new URL("index.html",root).href)) || response || Response.error();
  })());
  return;
}
if(assets.includes(u.href))event.respondWith(caches.open(key).then(async c=>(await c.match(req,{ignoreVary:true}))||fetch(req)));
});
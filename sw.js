/* iliketurtles offline shell. Only same-site, explicitly listed public files. */
'use strict';
const PREFIX='iliketurtles-offline-';
const CACHE=PREFIX+'1.9';
const SCOPE=self.registration.scope;
const FILES=['index.html','ocean-playground.html','colour-mix.html','favicon.svg'];
const ASSETS=FILES.map(name=>new URL(name,SCOPE).href);
const HOME=ASSETS[0];
const KNOWN=new Set(ASSETS);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // An incomplete installation must not replace the previous working cache.
  await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(name=>name.startsWith(PREFIX)&&name!==CACHE).map(name=>caches.delete(name)));
  await self.clients.claim();
 })());
});
function keyFor(request){
 const url=new URL(request.url);
 if(url.origin!==new URL(SCOPE).origin||!url.pathname.startsWith(new URL(SCOPE).pathname))return null;
 url.search='';url.hash='';
 const key=url.href===SCOPE?HOME:url.href;
 return KNOWN.has(key)?key:null;
}
async function load(request,key){
 const cache=await caches.open(CACHE);
 try{
  const response=await fetch(request);
  if(response.ok&&!response.redirected){
   try{await cache.put(key,response.clone());}catch(err){/* A full quota must not break online play. */}
  }
  if(response.ok||response.status<500)return response;
  const saved=await cache.match(key);
  return saved||response;
 }catch(err){
  const saved=await cache.match(key);
  if(saved)return saved;
  return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title><body style="font:16px system-ui;background:#142c24;color:white;padding:24px"><h1>You are offline</h1><p>Connect once to save this game for offline play.</p><a style="color:#b8df9f" href="'+SCOPE+'">Back to iliketurtles</a></body>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
 }
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const key=keyFor(event.request);
 if(!key)return; // Render, GitHub links and arbitrary requests are never cached.
 event.respondWith(load(event.request,key));
});

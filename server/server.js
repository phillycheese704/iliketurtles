'use strict';
const http=require('node:http'), crypto=require('node:crypto'), fs=require('node:fs'), path=require('node:path');
const {WebSocketServer}=require('ws');
const createLobbyService=require('./lobbies');
const service=createLobbyService({randomInt:n=>crypto.randomInt(n),randomId:()=>crypto.randomUUID()});
const diagnostic=fs.readFileSync(path.join(__dirname,'test.html'));
const game=fs.readFileSync(path.join(__dirname,'multiplayer.html'));
const engine=fs.readFileSync(path.join(__dirname,'engine.html'));
const tick=setInterval(()=>service.tick(),50);tick.unref();
const server=http.createServer((req,res)=>{
 const route=(req.url||'').split('?')[0];
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='GET'&&route==='/health'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({status:'ok',protocol:1}));}
 if(req.method==='GET'&&(route==='/'||route==='/test'||route==='/engine')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' wss: ws:; frame-ancestors 'self'"});return res.end(route==='/test'?diagnostic:route==='/engine'?engine:game);}
 res.writeHead(404);res.end('Not found');
});
const wss=new WebSocketServer({noServer:true,maxPayload:65536,perMessageDeflate:false});
server.on('upgrade',(req,socket,head)=>{
 const origin=req.headers.origin, host=req.headers.host;
 const same=origin==='https://'+host||origin==='http://'+host;
 if(req.url!=='/ws'||!(origin==='https://phillycheese704.github.io'||same)){socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return socket.destroy();}
 wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));
});
wss.on('connection',ws=>{
 const c=service.connect(ws);ws.alive=true;ws.on('pong',()=>ws.alive=true);
 ws.on('message',(data,binary)=>{if(binary)return ws.close(1003,'JSON only');service.receive(c,data);});
 ws.on('error',()=>ws.terminate());ws.on('close',()=>service.disconnect(c));
});
const timer=setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue;}ws.alive=false;ws.ping();}},30000);timer.unref();
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Ocean Playground lobby service listening'));

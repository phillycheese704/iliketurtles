'use strict';
module.exports = function createLobbyService({randomInt,randomId,now=Date.now}){
 const {makeSimulation,defs}=require('./simulation');
 const rooms=new Map(),clients=new Set(),maps=['Open sea','Bermuda','Antarctica','Cape Horn','Shallows','Deep ocean','Night'];
 const maxRooms=20,maxClients=100,maxQueue=512*1024;
 function send(c,msg){if(c.socket.readyState!==1)return; if(c.socket.bufferedAmount>maxQueue){c.socket.close(1013,'Connection too slow');return;}try{c.socket.send(JSON.stringify(msg));}catch{c.socket.close(1011,'Send failed');}}
 function fail(c,code,message){send(c,{type:'error',code,message});}
 function broadcast(r,msg,except){for(const c of r.players.values())if(c!==except)send(c,msg);}
 function publicRoom(r){return {code:r.code,host:r.host,settings:r.settings,started:!!r.game,players:[...r.players.values()].map(c=>({id:c.id,name:c.name}))};}
 function roster(r){broadcast(r,{type:'room',room:publicRoom(r)});}
 function config(s){s=s&&typeof s==='object'?s:{};const num=(v,d,l,h)=>typeof v==='number'&&Number.isFinite(v)?Math.max(l,Math.min(h,v)):d;return {map:maps.includes(s.map)?s.map:maps[0],maxPlayers:Math.round(num(s.maxPlayers,4,2,4)),waves:num(s.waves,3,0,45),wind:num(s.wind,0,-20,20),depth:num(s.depth,650,100,1600),playerDamage:s.playerDamage===true,collisions:s.collisions!==false,events:s.events!==false,tools:s.tools!==false,allowTow:s.allowTow!==false};}
 function nameOf(v){if(typeof v!=='string')return null;const n=v.trim().replace(/\s+/g,' ');return n.length>=1&&n.length<=24&&!/[\u0000-\u001f\u007f-\u009f]/.test(n)?n:null;}
 function newCode(){for(let i=0;i<100;i++){const code=String(randomInt(1000000)).padStart(6,'0')+String.fromCharCode(65+randomInt(26));if(!rooms.has(code))return code;}return null;}
 function leave(c){const r=c.room;if(!r)return;c.room=null;r.players.delete(c.id);if(r.host===c.id){rooms.delete(r.code);for(const p of r.players.values()){p.room=null;send(p,{type:'roomClosed',reason:'Host left the lobby'});}r.players.clear();}else {if(r.game)r.game.sync([...r.players.values()]);roster(r);}}
 function connect(socket){if(clients.size>=maxClients){socket.close(1013,'Server busy');return null;}const c={socket,id:randomId(),name:'',room:null,tokens:75,last:now(),lastJoin:-Infinity};clients.add(c);send(c,{type:'hello',protocol:1,id:c.id});return c;}
 function disconnect(c){if(!c)return;leave(c);clients.delete(c);}
 function receive(c,raw){
  if(!c||!clients.has(c))return;
  let clock=now();c.tokens=Math.min(75,c.tokens+Math.max(0,clock-c.last)*0.04);c.last=clock;if(c.tokens<1){fail(c,'RATE_LIMIT','Too many messages');c.socket.close(1008,'Rate limit');return;}c.tokens--;
  let m;try{m=JSON.parse(String(raw));}catch{return fail(c,'BAD_JSON','Invalid message');}
  if(!m||typeof m!=='object'||Array.isArray(m))return fail(c,'BAD_MESSAGE','Invalid message');
  if(m.type==='ping')return send(c,{type:'pong',sent:m.sent,serverTime:clock});
  if(m.type==='leave')return leave(c);
  if(m.type==='host'||m.type==='join'){
   if(c.room)return fail(c,'ALREADY_JOINED','Leave your existing lobby first');
   if(clock-c.lastJoin<500)return fail(c,'SLOW_DOWN','Wait before trying again');c.lastJoin=clock;
   const n=nameOf(m.name);if(!n)return fail(c,'BAD_NAME','Choose a name of 1–24 characters');
   let r;if(m.type==='host'){
    if(rooms.size>=maxRooms)return fail(c,'SERVER_BUSY','All lobby slots are occupied');
    const code=newCode();if(!code)return fail(c,'SERVER_BUSY','Could not allocate a code');
    r={code,host:c.id,settings:config(m.settings),players:new Map(),sequence:0};rooms.set(code,r);
   }else{
    const code=typeof m.code==='string'?m.code.trim().toUpperCase():'';
    if(!/^\d{6}[A-Z]$/.test(code))return fail(c,'BAD_CODE','Use six numbers and one letter');
    r=rooms.get(code);if(!r)return fail(c,'NOT_FOUND','Lobby not found');
    if(r.players.size>=r.settings.maxPlayers)return fail(c,'FULL','Lobby is full');
   }
   c.name=n;c.room=r;r.players.set(c.id,c);if(r.game)r.game.sync([...r.players.values()]);send(c,{type:'joined',you:c.id,room:publicRoom(r)});roster(r);return;
  }
  const r=c.room;if(!r)return fail(c,'NOT_JOINED','Join a lobby first');
  if(m.type==='start'){if(r.host!==c.id)return fail(c,'HOST_ONLY','Only the host can start');if(!r.game){r.game=makeSimulation(defs,r.settings,[...r.players.values()]);r.lastFrame=clock;roster(r);broadcast(r,{type:'gameState',state:r.game.snapshot()});}return;}
  if(m.type==='action'){if(!r.game)return fail(c,'NOT_STARTED','Start the lobby first');r.game.action(c.id,m.payload);return;}
  if(m.type==='settings'){if(r.game)return fail(c,'STARTED','Settings are locked while sailing');if(r.host!==c.id)return fail(c,'HOST_ONLY','Only the host can change settings');const s=config({...r.settings,...m.settings});if(s.maxPlayers<r.players.size)return fail(c,'TOO_FEW_SLOTS','Players are already in the lobby');r.settings=s;roster(r);return;}
  if(m.type==='kick'){if(r.host!==c.id)return fail(c,'HOST_ONLY','Only the host can kick');const p=r.players.get(m.player);if(!p||p===c)return fail(c,'BAD_PLAYER','Invalid player');leave(p);send(p,{type:'roomClosed',reason:'Removed by the host'});return;}
  if(!m.payload||typeof m.payload!=='object'||Array.isArray(m.payload))return fail(c,'BAD_PAYLOAD','Expected an object payload');
  const size=JSON.stringify(m.payload).length;
  if(m.type==='input'){
   if(size>2048)return fail(c,'TOO_LARGE','Input too large');const h=r.players.get(r.host);if(h&&h!==c)send(h,{type:'input',from:c.id,payload:m.payload});return;
  }
  if(m.type==='snapshot'||m.type==='event'){
   if(c.id!==r.host)return fail(c,'HOST_ONLY','Only the host can publish world state');
   if(size>(m.type==='snapshot'?60000:12000))return fail(c,'TOO_LARGE','Update too large');
   broadcast(r,{type:m.type,sequence:++r.sequence,payload:m.payload},c);return;
  }
  return fail(c,'UNKNOWN_TYPE','Unknown message type');
 }
 function tick(){for(const r of rooms.values()){if(!r.game)continue;r.game.tick(.05);const time=now();if(r.game.dirty||time-r.lastFrame>=125){r.lastFrame=time;broadcast(r,{type:'gameState',state:r.game.snapshot()});}}}
 return {connect,disconnect,receive,tick,stats:()=>({rooms:rooms.size,clients:clients.size})};
};
